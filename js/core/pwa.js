let deferredPrompt = null;
let onPromptChange = () => {};

export function isStandaloneMode() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

export function isIOSDevice() {
  return /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
}

export function canInstall() {
  return !isStandaloneMode() && (Boolean(deferredPrompt) || isIOSDevice());
}

export function initPWA({ onInstallStateChange, onConnectivityChange }) {
  onPromptChange = onInstallStateChange || (() => {});

  // Register Service Worker with relative path for GitHub Pages compatibility
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Ignore registration errors in restricted preview sandboxes
      });
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    onPromptChange(true);
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    onPromptChange(false);
  });

  const notifyNet = () => onConnectivityChange?.(navigator.onLine);
  window.addEventListener('online', notifyNet);
  window.addEventListener('offline', notifyNet);
  notifyNet();
}

export async function triggerInstall(onShowIOSGuide) {
  if (deferredPrompt) {
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      deferredPrompt = null;
      onPromptChange(false);
      return true;
    }
    return false;
  }
  if (isIOSDevice()) {
    onShowIOSGuide?.();
  }
  return false;
}
