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

export const getInstallEvent = () => captured;
export function onInstallEvent(cb: (e: BeforeInstallPromptEvent) => void): () => void {
  subscribers.add(cb);
  return () => subscribers.delete(cb);
}
export function clearInstallEvent() {
  captured = null;
}
