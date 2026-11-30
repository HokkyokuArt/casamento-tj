import { useEffect } from 'react';

/**
 * Mantém a tela do celular acesa enquanto `active` for true (ex.: durante o envio).
 * Navegadores sem suporte simplesmente ignoram.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;

    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const request = async () => {
      try {
        const lock = await navigator.wakeLock.request('screen');
        if (cancelled) await lock.release();
        else sentinel = lock;
      } catch {
        // Sem permissão ou bateria fraca: segue sem o bloqueio de tela.
      }
    };

    // O bloqueio é perdido quando a aba fica oculta; reativa ao voltar.
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void request();
    };

    void request();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      void sentinel?.release();
    };
  }, [active]);
}
