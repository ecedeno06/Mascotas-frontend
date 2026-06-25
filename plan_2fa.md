# Plan de Implementación: Autenticación de Doble Factor (2FA) con Google Authenticator (TOTP)

Este plan describe los cambios arquitectónicos y técnicos necesarios para integrar la autenticación de doble factor (2FA) basada en contraseñas de un solo uso por tiempo (TOTP) compatibles con aplicaciones como Google Authenticator o Authy en la plataforma VetNet.

---

## 1. Concepto y Flujo de Trabajo

La autenticación TOTP funciona compartiendo una **clave secreta compartida** (Secret Key) generada por el servidor y guardada en el dispositivo móvil del usuario mediante el escaneo de un código QR. Cada 30 segundos, el móvil y el servidor generan independientemente un código numérico de 6 dígitos utilizando esta clave secreta y la hora del sistema. Si coinciden, el acceso es autorizado.

### Flujo de Activación (Setup)
```mermaid
sequenceDiagram
    autonumber
    actor Usuario
    participant Frontend
    participant Backend
    participant DB
    
    Usuario->>Frontend: Solicita activar 2FA
    Frontend->>Backend: GET /auth/2fa/setup (Token JWT)
    Note over Backend: Genera Secret Key (ej: KVKV...)<br/>Genera URI: otpauth://totp/...
    Backend->>Backend: Genera QR Code en Base64
    Backend-->>Frontend: Retorna Secret Key y QR Code Base64
    Frontend->>Usuario: Muestra QR y solicita el primer código de verificación
    Usuario->>Frontend: Escanea QR e ingresa código de 6 dígitos (ej: 123456)
    Frontend->>Backend: POST /auth/2fa/enable (Código + Secret Key provisional)
    Note over Backend: Valida el código con el Secret Key
    Backend->>DB: Encripta y guarda Secret Key, activa two_factor_enabled = true
    Backend-->>Frontend: Retorna códigos de respaldo (Backup Codes)
    Frontend->>Usuario: Muestra códigos de respaldo y confirma activación
```

### Flujo de Inicio de Sesión (Login Challenge)
```mermaid
sequenceDiagram
    autonumber
    actor Usuario
    participant Frontend
    participant Backend
    participant DB
    
    Usuario->>Frontend: Ingresa correo y contraseña
    Frontend->>Backend: POST /auth/login
    Backend->>DB: Consulta usuario
    Note over Backend: Valida contraseña correcta
    Backend->>Backend: Revisa si tiene 2FA habilitado
    alt 2FA está Habilitado
        Backend-->>Frontend: Retorna { requires2FA: true, tempToken: "JWT_TEMPORAL" }
        Frontend->>Usuario: Muestra pantalla para código de 6 dígitos
        Usuario->>Frontend: Ingresa código del autenticador
        Frontend->>Backend: POST /auth/2fa/verify-login (Código + tempToken)
        Note over Backend: Valida tempToken y el código TOTP
        Backend-->>Frontend: Retorna JWT final de sesión
    else 2FA Deshabilitado
        Backend-->>Frontend: Retorna JWT final de sesión inmediatamente
    end
    Frontend->>Usuario: Redirige al Dashboard
```

---

## 2. Modificaciones en la Base de Datos (PostgreSQL)

Se deben añadir las siguientes columnas a la tabla de usuarios (`public.usuarios` o equivalente):

```sql
ALTER TABLE public.usuarios 
  ADD COLUMN two_factor_secret TEXT DEFAULT NULL,       -- Almacena la clave secreta (Encriptada)
  ADD COLUMN two_factor_enabled BOOLEAN DEFAULT FALSE,   -- Estado de activación del 2FA
  ADD COLUMN two_factor_backup_codes TEXT[] DEFAULT '{}'; -- Códigos hash de recuperación de un solo uso
```

> [!WARNING]
> **Seguridad Crítica:** La columna `two_factor_secret` nunca debe almacenarse en texto plano. Si la base de datos se ve comprometida, los hackers podrían generar códigos de todos los usuarios. Debe encriptarse utilizando cifrado simétrico reversible (como AES-256-GCM) en el Backend.

---

## 3. Cambios en el Backend (Node.js/Express)

### Dependencias Nuevas
Se recomienda instalar la librería `otplib` (estándar de la industria y muy segura para TOTP):
```bash
npm install otplib
```
*(Nota: la librería `qrcode` ya está instalada en el proyecto backend para generar imágenes QR).*

### Encriptación del Secret Key (`src/utils/crypto.js`)
Para encriptar/desencriptar la clave secreta antes de guardarla/leerla de la base de datos:
```javascript
import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY = process.env.CRYPTO_SECRET_KEY; // Clave de 32 bytes en .env
const IV_LENGTH = 16;

export function encrypt(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

export function decrypt(text) {
  const textParts = text.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encryptedText = Buffer.from(textParts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}
```

### Endpoints Nuevos a Programar

#### 1. **GET `/api/auth/2fa/setup` (Protegida con JWT)**
*   Genera un nuevo Secret Key único y provisional.
*   Genera un URI en formato `otpauth://totp/VetNet:usuario@email.com?secret=SECRET&issuer=VetNet`.
*   Genera una imagen QR en Base64 utilizando `qrcode`.
*   *Respuesta*: `{ qrCode: "data:image/png;base64,...", secret: "KVKV..." }`.

#### 2. **POST `/api/auth/2fa/enable` (Protegida con JWT)**
*   Recibe: `{ code: "123456", secret: "KVKV..." }`.
*   Valida si el código de 6 dígitos es correcto para el secret enviado usando `otplib.authenticator.check(code, secret)`.
*   Si es válido:
    *   Encripta el `secret` y lo guarda en el campo `two_factor_secret` del usuario.
    *   Genera 8 códigos de respaldo aleatorios (ej: hashes bcrypt de palabras de 8 dígitos).
    *   Cambia `two_factor_enabled = true`.
*   *Respuesta*: `{ success: true, backupCodes: ["1234-5678", ...] }`.

#### 3. **POST `/api/auth/2fa/verify-login` (Pública)**
*   Recibe: `{ code: "123456", tempToken: "..." }`.
*   Desencripta el `tempToken` para verificar la identidad del usuario e identificar su ID.
*   Consulta el usuario en base de datos, desencripta su `two_factor_secret`.
*   Valida el código TOTP (o alternativamente si es un código de respaldo válido en `two_factor_backup_codes`).
*   Si es válido:
    *   Genera el **Token JWT definitivo de sesión**.
    *   *Respuesta*: `{ token: "JWT_DEFINITIVO", user: { ... } }`.

---

## 4. Cambios en el Frontend (Angular)

### Componente de Configuración (Mi Perfil)
1.  **Botón "Activar Autenticación de Doble Factor"**: Abre un modal que consume `/api/auth/2fa/setup`.
2.  **Visualización**: Muestra el código QR obtenido y un campo numérico de 6 dígitos.
3.  **Confirmación**: Al ingresar el primer código generado por el celular del usuario, hace POST a `/api/auth/2fa/enable`. Si es correcto, muestra en pantalla los códigos de respaldo (solicitando que el usuario los copie) y finaliza la activación.

### Flujo de Login
1.  El formulario de inicio de sesión hace la llamada normal a `/api/auth/login`.
2.  Si la respuesta es `{ requires2FA: true, tempToken: "..." }`:
    *   El frontend intercepta este estado y redirige al usuario a una nueva pantalla o modal de "Desafío 2FA".
    *   Esta pantalla solicita únicamente el código de 6 dígitos del autenticador.
    *   Al enviarlo, hace POST a `/api/auth/2fa/verify-login` enviando el código e incluyendo el `tempToken`.
    *   Si es correcto, guarda el token definitivo retornado e inicia sesión normalmente.

---

## 5. Medidas de Seguridad Clave

1.  **Protección contra Fuerza Bruta (Rate Limiting)**: Implementar límites de intentos (ej: máximo 3 intentos fallidos cada 5 minutos) en el endpoint `/api/auth/2fa/verify-login` para evitar ataques de diccionario sobre los 6 dígitos.
2.  **Uso de Códigos de Respaldo**: Al iniciar sesión con un código de respaldo, este debe ser eliminado de forma inmediata del array en la base de datos (`two_factor_backup_codes`) para evitar que pueda reutilizarse.
3.  **Sincronización de Tiempos (Clock Drift)**: Configurar un margen de tolerancia de +/- 1 ciclo de tiempo (30 segundos) al verificar los códigos en el servidor, ya que la hora del celular del usuario y la del servidor de Supabase pueden diferir ligeramente.
