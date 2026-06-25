import { Injectable, signal } from '@angular/core';

type WindowWithSpeechRecognition = Window & {
  SpeechRecognition?: new () => any;
  webkitSpeechRecognition?: new () => any;
};

@Injectable({ providedIn: 'root' })
export class SpeechRecognitionService {
  readonly estaEscuchando = signal(false);

  iniciarReconocimiento(): Promise<string> {
    return new Promise((resolve, reject) => {
      const browserWindow = window as WindowWithSpeechRecognition;
      const Recognition =
        browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;

      if (!Recognition) {
        reject('La búsqueda por voz no es compatible con este navegador.');
        return;
      }

      const recognition = new Recognition();
      recognition.lang = 'es-ES';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        this.estaEscuchando.set(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        this.estaEscuchando.set(false);
        resolve(transcript);
      };

      recognition.onerror = () => {
        this.estaEscuchando.set(false);
        reject('Ocurrió un error al escuchar la búsqueda por voz.');
      };

      recognition.onend = () => {
        this.estaEscuchando.set(false);
      };

      recognition.start();
    });
  }
}
