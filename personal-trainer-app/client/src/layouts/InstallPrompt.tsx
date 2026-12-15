import { Download, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getInstallEvent, onInstallEvent, clearInstallEvent, type BeforeInstallPromptEvent } from '../pwaInstall';
import s from './layout.module.css';

const DISMISSED_KEY = 'pt_install_dismissed';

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
 * Sugiere instalar la app como PWA. En Android/Chrome ofrece el botón nativo de instalación,
 * usando el aviso que `pwaInstall.ts` capturó desde el arranque de la app (puede haber llegado
 * antes de iniciar sesión). En iPhone (que no soporta esto) muestra los pasos manuales. No vuelve
 * a aparecer una vez cerrado, ni si la app ya se está usando instalada.
 */
export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(() => getInstallEvent());
  const [dismissed, setDismissed] = useState(true); // arranca oculto hasta confirmar las condiciones, para no parpadear
  const [ios, setIos] = useState(false);

  useEffect(() => {
    let alreadyDismissed = false;
    try { alreadyDismissed = localStorage.getItem(DISMISSED_KEY) === '1'; } catch { /* sin almacenamiento disponible */ }
    if (isStandalone() || alreadyDismissed) return;

    setIos(isIOS());
    setDismissed(false);

    // Por si el aviso todavía no había llegado cuando se montó este componente.
    return onInstallEvent(setDeferred);
  }, []);

  function dismiss() {
    setDismissed(true);
    try { localStorage.setItem(DISMISSED_KEY, '1'); } catch { /* sin almacenamiento disponible */ }
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice; // se descarta tanto si acepta como si rechaza: el evento solo sirve una vez
    setDeferred(null);
    clearInstallEvent();
    dismiss();
  }

  if (dismissed) return null;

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
        <button type="button" className={s.installClose} aria-label="Cerrar este aviso" onClick={dismiss}><X size={18} aria-hidden="true" /></button>
      </div>
    </div>
  );
}
