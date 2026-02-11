// PWA Service Worker registration and management

export function registerServiceWorker(): void {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/service-worker.js')
        .then((registration) => {
          console.log('Service Worker registered successfully:', registration);

          // Check for updates periodically
          setInterval(() => {
            registration.update();
          }, 60000); // Check every minute
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });
    });

    // Handle service worker updates
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      console.log('Service Worker controller changed');
      // Optionally notify user of update
      notifyUpdate();
    });
  }
}

export function requestNotificationPermission(): void {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().then((permission) => {
      if (permission === 'granted') {
        console.log('Notification permission granted');
      }
    });
  }
}

export function sendNotification(title: string, options?: NotificationOptions): void {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/favicon.ico',
      badge: '/badge.png',
      ...options,
    });
  }
}

export function notifyUpdate(): void {
  sendNotification('NexoraSIM Update', {
    body: 'A new version is available. Please refresh the page.',
    tag: 'update-notification',
    requireInteraction: true,
  });
}

export function installPrompt(): void {
  let deferredPrompt: any;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Show install button
    const installButton = document.getElementById('install-app-button');
    if (installButton) {
      installButton.style.display = 'block';
      installButton.addEventListener('click', async () => {
        if (deferredPrompt) {
          deferredPrompt.prompt();
          const { outcome } = await deferredPrompt.userChoice;
          console.log(`User response to the install prompt: ${outcome}`);
          deferredPrompt = null;
          installButton.style.display = 'none';
        }
      });
    }
  });

  window.addEventListener('appinstalled', () => {
    console.log('PWA was installed successfully');
    deferredPrompt = null;
  });
}

export function isOnline(): boolean {
  return navigator.onLine;
}

export function setupOnlineStatusListener(onlineCallback: () => void, offlineCallback: () => void): void {
  window.addEventListener('online', onlineCallback);
  window.addEventListener('offline', offlineCallback);
}

export function getInstallPrompt(): void {
  if (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  ) {
    console.log('App is already installed');
    return;
  }

  console.log('App can be installed');
}

export function enableOfflineSupport(): void {
  // Register cache first strategy for better offline support
  if ('caches' in window) {
    caches.open('nexorasim-v1').then((cache) => {
      // Cache important assets
      cache.addAll([
        '/',
        '/index.html',
        '/manifest.json',
        '/favicon.ico',
      ]);
    });
  }
}

export function requestFullscreen(): void {
  const elem = document.documentElement as any;
  if (elem.requestFullscreen) {
    elem.requestFullscreen();
  } else if (elem.webkitRequestFullscreen) {
    elem.webkitRequestFullscreen();
  }
}

export function exitFullscreen(): void {
  if (document.fullscreenElement) {
    document.exitFullscreen();
  }
}

export function isFullscreen(): boolean {
  return !!document.fullscreenElement;
}

export function getScreenOrientation(): string {
  return (window.screen as any).orientation?.type || 'landscape-primary';
}

export function requestScreenOrientation(orientation: 'portrait' | 'landscape'): void {
  const screen = window.screen as any;
  if (screen.orientation && screen.orientation.lock) {
    screen.orientation.lock(orientation).catch((err: Error) => {
      console.error('Failed to lock screen orientation:', err);
    });
  }
}

export function initPWA(): void {
  // Register service worker
  registerServiceWorker();

  // Request notification permission
  requestNotificationPermission();

  // Setup install prompt
  installPrompt();

  // Enable offline support
  enableOfflineSupport();

  // Setup online/offline listener
  setupOnlineStatusListener(
    () => {
      console.log('App is back online');
      sendNotification('NexoraSIM', {
        body: 'You are back online',
      });
    },
    () => {
      console.log('App is offline');
    }
  );
}
