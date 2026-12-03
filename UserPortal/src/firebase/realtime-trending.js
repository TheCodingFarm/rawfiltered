let unsubscribe = null;

export function subscribeTrendingScores(onUpdate) {
  if (unsubscribe) return;

  (async () => {
    try {
      const { firebaseConfig } = await import('./config.js');
      if (!firebaseConfig?.databaseURL || firebaseConfig.apiKey?.startsWith('YOUR_')) {
        return;
      }

      const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');
      const { getDatabase, ref, onValue } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js');

      const app = initializeApp(firebaseConfig);
      const db = getDatabase(app);
      const trendingRef = ref(db, 'trending/storyScores');

      unsubscribe = onValue(trendingRef, (snapshot) => {
        onUpdate(snapshot.val() ?? {});
      });
    } catch {
      /* Firebase optional until config is provided */
    }
  })();
}