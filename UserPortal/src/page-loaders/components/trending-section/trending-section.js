import { subscribeTrendingScores } from '../../../firebase/realtime-trending.js';
import { logStoryClick } from '../../../firebase/analytics.js';

const STORY_IMAGE_BASE = '/src/assets/Images/Stories/';

function renderTrendingCard(story) {
  const imageUrl = `${STORY_IMAGE_BASE}${story.ImageFileName}`;
  return `
    <div class="story-card" data-story-id="${story.StoryId}">
      <div class="article-item">
        <img src="${imageUrl}" alt="" loading="lazy" decoding="async">
        <div class="article-item-content">
          <div class="category-tag" style="font-size: 9px; padding: 3px 8px; margin-bottom: 6px; background-color: ${story.CategoryColor};">${story.Category}</div>
          <h4>${story.Title}</h4>
          <p>${story.Description}</p>
          <div class="meta-row" style="font-size: 11px;">
            <span>${story.Author}</span>
            <span class="dot">◆</span>
            <span>${story.DateTime}</span>
            ${story.TrendScore != null ? `<span class="trend-score">▲ ${story.TrendScore}</span>` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
}

function sortByTrend(stories) {
  return [...stories].sort((a, b) => (b.TrendScore ?? 0) - (a.TrendScore ?? 0));
}

export default async function startTrendingSection() {
  const list = document.getElementById('trending-stories');
  if (!list) return;

  list.querySelectorAll('.article-item').forEach((item) => {
    const card = item.closest('[data-story-id]') ?? item.closest('.story-card');
    const storyId = card?.dataset?.storyId;
    item.addEventListener('click', () => {
      if (storyId) logStoryClick(storyId, 'trending');
    });
  });

  subscribeTrendingScores(async (scores) => {
    if (!scores || Object.keys(scores).length === 0) return;

    let current;
    try {
      const res = await fetch('/src/assets/Stories/trending-stories.json');
      current = await res.json();
    } catch {
      return;
    }

    const merged = current.map((story) => ({
      ...story,
      TrendScore: scores[story.StoryId] ?? story.TrendScore ?? 0,
    }));

    list.innerHTML = sortByTrend(merged).map(renderTrendingCard).join('');
  });
}