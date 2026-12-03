export function renderStoryCardHTML(storyData, imageUrl) {
  const storyId = storyData.StoryId ?? '';
  return `
    <div class="story-card" data-story-id="${storyId}">
      <div class="article-item">
        <img src="${imageUrl}" alt="Image Showing ${storyData.Title}" loading="lazy" decoding="async">
        <div class="article-item-content">
          <div class="category-tag" style="font-size: 9px; padding: 3px 8px; margin-bottom: 6px; background-color: ${storyData.CategoryColor};">${storyData.Category}</div>
          <h4>${storyData.Title}</h4>
          <p>${storyData.Description}</p>
          <div class="meta-row" style="font-size: 11px;"><span>${storyData.Author}</span> <span class="dot">◆</span>
          <span>${storyData.DateTime}</span></div>
        </div>
      </div>
    </div>
  `;
}