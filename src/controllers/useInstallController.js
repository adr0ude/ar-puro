import { useCallback, useEffect, useState } from 'react';

/*
 * Controller do PWA: guarda o evento `beforeinstallprompt` e oferece o botão de instalar.
 * O ouvinte é registrado assim que o módulo carrega, antes do React montar,
 * para não perder o evento caso o navegador dispare cedo.
 */
let deferredPrompt = null;
const subscribers = new Set();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    subscribers.forEach((fn) => fn(e));
  });
}

const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

const detectPlatform = () => {
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/firefox/i.test(ua)) return 'firefox';
  if (/safari/i.test(ua) && !/chrome|crios|android/i.test(ua)) return 'safari';
  return 'other';
};

export function useInstallController() {
  const [prompt, setPrompt] = useState(deferredPrompt);
  const [installed, setInstalled] = useState(isStandalone);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    subscribers.add(setPrompt);
    const onInstalled = () => { setInstalled(true); setPrompt(null); deferredPrompt = null; };
    window.addEventListener('appinstalled', onInstalled);
    const mq = window.matchMedia?.('(display-mode: standalone)');
    const onMode = () => setInstalled(isStandalone());
    mq?.addEventListener?.('change', onMode);
    return () => {
      subscribers.delete(setPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      mq?.removeEventListener?.('change', onMode);
    };
  }, []);

  const install = useCallback(async () => {
    if (!prompt) { setShowHelp(true); return; }
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    deferredPrompt = null;
    setPrompt(null);
    if (outcome === 'accepted') setInstalled(true);
  }, [prompt]);

  return {
    visible: !installed,
    ready: !!prompt,
    platform: detectPlatform(),
    install,
    showHelp,
    closeHelp: () => setShowHelp(false),
  };
}
