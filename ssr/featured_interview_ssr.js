export function renderInterviewCardHTML(interviewData, imageUrl) {
  return `
    <div class="interview-card">
        <img src="${imageUrl}" loading="lazy" decoding="async"" alt="Interview">
        <div class="interview-duration">${interviewData.Duration}</div>
        <div class="interview-overlay">
        <div class="play-btn">▶</div>
        <div class="category-tag">${interviewData.Highlight}</div>
        <h4>${interviewData.Title}</h4>
        <div class="meta-row"><span class="author">${interviewData.Author}</span> <span class="dot">◆</span> <span>${interviewData.Date}</span></div>
        </div>
    </div>
  `;
}