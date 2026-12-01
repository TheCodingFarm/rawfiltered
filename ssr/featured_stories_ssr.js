export function renderFeaturedStoryCardHTML(storyData,imageUrl) {
    const DateField = storyData.DateTime ? `<div class="meta-row" style="margin-top: 12px; font-size: 11px;"><span class="dot">◆</span><span>${storyData.DateTime}</span></div>`: '';
  return `
    <div class="news-card">
        <img src="${imageUrl}" alt="Image Showing ${storyData.Title}" loading="lazy" decoding="async">
        <div class="news-card-content">
          <div class="category-tag" style="background: ${storyData.CategoryColor};">${storyData.Category}</div>
          <h4>${storyData.Title}</h4>
          <p>${storyData.Description}</p>
          ${DateField}
        </div>
      </div>
  `;
}