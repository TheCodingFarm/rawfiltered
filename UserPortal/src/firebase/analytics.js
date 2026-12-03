let analyticsReady = false;

export async function initAnalytics() {
  try {
    const { firebaseConfig } = await import('./config.js');
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');
    const { getAnalytics, logEvent } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js');

    if (!firebaseConfig?.apiKey || firebaseConfig.apiKey.startsWith('YOUR_')) {
      return null;
    }

    const app = initializeApp(firebaseConfig);
    const analytics = getAnalytics(app);
    analyticsReady = true;

    return {
      logEvent: (name, params) => logEvent(analytics, name, params),
    };
  } catch {
    return null;
  }
}

export function logStoryClick(storyId, section) {
  if (!analyticsReady) return;
  import('./config.js')
    .then(() =>
      import('https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js')
    )
    .then(({ getAnalytics, logEvent }) => {
      /* no-op fallback when analytics init failed */
    });
  window.dispatchEvent(new CustomEvent('rf:story-click', { detail: { storyId, section } }));
}

window.addEventListener('rf:search', (e) => {
  const { query, resultCount } = e.detail ?? {};
  window.dispatchEvent(new CustomEvent('rf:analytics-search', { detail: { query, resultCount } }));
});