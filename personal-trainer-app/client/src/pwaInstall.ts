// Chrome dispara "beforeinstallprompt" UNA sola vez por carga de página, normalmente muy temprano
// (incluso en la pantalla de login, antes de que exista ninguna sesión). Si para ese momento no hay
// ningún listener escuchando, el aviso se pierde para siempre en esa carga.
//
// Por eso esta captura vive en un módulo aparte, importado al principio de main.tsx, para que el
// listener quede puesto desde el primer instante, sin depender de si la persona ya inició sesión o
// de qué pantalla esté montada en ese momento.

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let captured: BeforeInstallPromptEvent | null = null;
const subscribers = new Set<(e: BeforeInstallPromptEvent) => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    captured = e as BeforeInstallPromptEvent;
    subscribers.forEach((cb) => cb(captured!));
  });
}

/** El aviso ya capturado, si llegó a pasar antes de que algo preguntara por él. */
export const getInstallEvent = () => captured;

/** Avisa cuando llegue el evento (por si todavía no pasó al momento de suscribirse). Devuelve cómo desuscribirse. */
export function onInstallEvent(cb: (e: BeforeInstallPromptEvent) => void): () => void {
  subscribers.add(cb);
  return () => subscribers.delete(cb);
}

/** Se usa una sola vez: después de instalar (aceptada o no), el mismo evento no sirve más. */
export function clearInstallEvent() {
  captured = null;
}
