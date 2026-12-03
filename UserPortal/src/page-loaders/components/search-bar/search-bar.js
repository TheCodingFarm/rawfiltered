import './search-bar.css';

const INDEX_BASE = '/src/assets/Indexes/alphabetic';
const REPO_BASE = '/src/assets/Stories/Repositories';
const STORY_IMAGE_BASE = '/src/assets/Images/Stories/';

let manifestCache = null;
const letterIndexCache = new Map();

async function loadManifest() {
  if (manifestCache) return manifestCache;
  const res = await fetch(`${INDEX_BASE}/manifest.json`);
  manifestCache = await res.json();
  return manifestCache;
}

async function loadLetterIndex(letter) {
  const key = letter.toUpperCase();
  if (letterIndexCache.has(key)) return letterIndexCache.get(key);

  const manifest = await loadManifest();
  const letterMeta = manifest.letters?.[key];
  if (!letterMeta) return null;

  const res = await fetch(`${INDEX_BASE}/${letterMeta.file}`);
  const data = await res.json();

  if (letterMeta.sharded && data.shards?.length) {
    for (const shard of data.shards) {
      const shardFile = data.shardFiles?.[shard] ?? `${shard}.json`;
      const shardRes = await fetch(`${INDEX_BASE}/${shardFile}`);
      const shardData = await shardRes.json();
      data.entries = (data.entries ?? []).concat(shardData.entries ?? []);
    }
  }

  letterIndexCache.set(key, data);
  return data;
}

function lettersForQuery(query) {
  const letters = new Set();
  const normalized = query.trim().toLowerCase();
  if (!normalized) return letters;

  for (const word of normalized.split(/\s+/)) {
    const ch = word[0]?.toUpperCase();
    if (ch && /[A-Z]/.test(ch)) letters.add(ch);
  }

  if (letters.size === 0) {
  }
  return letters;
}

function entryMatches(entry, query) {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  if (entry.title?.toLowerCase().includes(q)) return true;
  return (entry.keywords ?? []).some((kw) => kw.toLowerCase().includes(q) || q.includes(kw.toLowerCase()));
}

async function searchIndex(query) {
  const manifest = await loadManifest();
  const letters = lettersForQuery(query);
  const filesToScan =
    letters.size > 0
      ? [...letters]
      : Object.keys(manifest.letters ?? {});

  const hits = [];
  const seen = new Set();

  for (const letter of filesToScan) {
    const index = await loadLetterIndex(letter);
    if (!index?.entries) continue;
    for (const entry of index.entries) {
      if (!entryMatches(entry, query)) continue;
      if (seen.has(entry.id)) continue;
      seen.add(entry.id);
      hits.push(entry);
    }
  }

  return hits.slice(0, 12);
}

async function hydrateStory(entry) {
  const res = await fetch(`${REPO_BASE}/${entry.repository}`);
  const repo = await res.json();
  return repo.stories?.[entry.id] ?? null;
}

function trackSearch(query, resultCount) {
  window.dispatchEvent(
    new CustomEvent('rf:search', { detail: { query, resultCount } })
  );
}

function renderResults(container, stories, query) {
  if (!stories.length) {
    container.innerHTML = `<p class="search-empty">No stories found for “${escapeHtml(query)}”.</p>`;
    return;
  }

  container.innerHTML = stories
    .map(
      (s) => `
      <a class="search-result" href="#story-${escapeHtml(s.Slug ?? s.StoryId ?? '')}" data-story-id="${escapeHtml(s.StoryId ?? '')}">
        <img src="${STORY_IMAGE_BASE}${escapeHtml(s.ImageFileName)}" alt="" loading="lazy" decoding="async">
        <div>
          <span class="search-result-cat" style="background:${escapeHtml(s.CategoryColor ?? '#333')}">${escapeHtml(s.Category ?? 'News')}</span>
          <h4>${escapeHtml(s.Title)}</h4>
          <p>${escapeHtml(s.Description ?? '')}</p>
        </div>
      </a>`
    )
    .join('');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function mountSearchBar(rootId = 'search-bar-root') {
  const root = document.getElementById(rootId);
  if (!root) return;

  root.innerHTML = `
    <button type="button" class="search-icon" id="search-open" aria-label="Search news">⌕</button>
    <div class="search-overlay" id="search-overlay" hidden>
      <div class="search-panel" role="dialog" aria-modal="true" aria-label="Search stories">
        <div class="search-panel-header">
          <input type="search" id="search-input" placeholder="Search titles & keywords…" autocomplete="off" />
          <button type="button" class="search-close" id="search-close" aria-label="Close search">✕</button>
        </div>
        <div class="search-results" id="search-results"></div>
      </div>
    </div>
  `;

  const overlay = root.querySelector('#search-overlay');
  const input = root.querySelector('#search-input');
  const results = root.querySelector('#search-results');
  const openBtn = root.querySelector('#search-open');
  const closeBtn = root.querySelector('#search-close');

  let debounceTimer;

  function openSearch() {
    overlay.hidden = false;
    input.focus();
  }

  function closeSearch() {
    overlay.hidden = true;
    input.value = '';
    results.innerHTML = '';
  }

  openBtn.addEventListener('click', openSearch);
  closeBtn.addEventListener('click', closeSearch);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSearch();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) closeSearch();
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      openSearch();
    }
  });

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(async () => {
      const query = input.value;
      if (query.trim().length < 2) {
        results.innerHTML = '<p class="search-hint">Type at least 2 characters…</p>';
        return;
      }
      results.innerHTML = '<p class="search-hint">Searching…</p>';
      const hits = await searchIndex(query);
      const stories = [];
      for (const hit of hits) {
        const story = await hydrateStory(hit);
        if (story) stories.push({ ...story, StoryId: hit.id });
      }
      trackSearch(query, stories.length);
      renderResults(results, stories, query);
    }, 280);
  });
}