export function renderInterviewCardHTML(interviewData, imageUrl) {
  const isExclusive = Boolean(interviewData.Exclusive);
  const href = isExclusive ? '/membership.html' : interviewData.WatchUrl ?? '#';
  const lockedOverlay = isExclusive
    ? `<div class="interview-lock-badge" aria-label="Members only">🔒 Members</div>
       <div class="interview-exclusive-veil"></div>`
    : '';

  return `
    <a class="interview-card ${isExclusive ? 'interview-card--exclusive' : ''}" href="${href}" ${isExclusive ? 'data-exclusive="true"' : ''}>
        <img src="${imageUrl}" loading="lazy" decoding="async" alt="Interview">
        ${lockedOverlay}
        <div class="interview-duration">${interviewData.Duration}</div>
        <div class="interview-overlay">
        <div class="play-btn">${isExclusive ? '🔒' : '▶'}</div>
        <div class="category-tag">${interviewData.Highlight}</div>
        <h4>${interviewData.Title}</h4>
        <div class="meta-row"><span class="author">${interviewData.Author}</span> <span class="dot">◆</span> <span>${interviewData.Date}</span></div>
        </div>
    </a>
  `;
}