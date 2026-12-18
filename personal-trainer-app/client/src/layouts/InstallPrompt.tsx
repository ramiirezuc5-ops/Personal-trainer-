import { Download, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getInstallEvent, onInstallEvent, clearInstallEvent, type BeforeInstallPromptEvent } from '../pwaInstall';
import s from './layout.module.css';

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  // iOS Safari expone navigator.standalone; el resto sigue el estándar display-mode.
  return window.matchMedia?.('(display-mode: standalone)').matches || (window.navigator as { standalone?: boolean }).standalone === true;
}

function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/**
 * Sugiere instalar la app como PWA. Es permanente a propósito: solo se oculta si la app ya está
 * instalada (se detecta el modo standalone). Cerrarlo con la X lo saca de esta sesión nada más;
 * en la próxima visita, si todavía no se instaló, vuelve a aparecer.
 */
export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(() => getInstallEvent());
  const [hiddenThisVisit, setHiddenThisVisit] = useState(false);
  const [installed, setInstalled] = useState(isStandalone);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    setIos(isIOS());
    const unsubscribe = onInstallEvent(setDeferred);
    // Si Android confirma la instalación por fuera del botón (por ejemplo, desde el menú del navegador),
    // esto lo detecta igual y el cartel deja de insistir.
    const onInstalled = () => setInstalled(true);
    window.addEventListener('appinstalled', onInstalled);
    return () => { unsubscribe(); window.removeEventListener('appinstalled', onInstalled); };
  }, []);

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    clearInstallEvent();
    if (outcome === 'accepted') setInstalled(true);
  }

  if (installed || hiddenThisVisit) return null;

  return (
    <div className={s.installBanner} role="region" aria-label="Instalar la aplicación">
      <div className={s.installText}>
        {ios
          ? <>Agregá esta app a tu pantalla de inicio: tocá <strong>Compartir</strong> y luego <strong>«Agregar a inicio»</strong>.</>
          : deferred
            ? <>Instalá <strong>Personal Trainer</strong> en tu celular para abrirla como una app.</>
            : <>Para instalar esta app, abrí el menú (⋮) de Chrome y elegí <strong>«Instalar aplicación»</strong> o <strong>«Agregar a pantalla de inicio»</strong>.</>}
      </div>
      <div className={s.installActions}>
        {!ios && deferred && <button type="button" className={s.installBtn} onClick={() => void install()}><Download size={14} aria-hidden="true" style={{ marginRight: 6, verticalAlign: '-2px' }} />Instalar</button>}
        <button type="button" className={s.installClose} aria-label="Ocultar por ahora (vuelve a aparecer en la próxima visita)" onClick={() => setHiddenThisVisit(true)}><X size={18} aria-hidden="true" /></button>
      </div>
    </div>
  );
}
