export function renderHeroLeadHTML(storyData,imageUrl) {
    const DateField = storyData.date ? `<span class="dot">◆</span><span>${storyData.date}</span>`: '';
  return `
    <div class="hero-lead">
        <img src="${imageUrl}" alt="Image Showing ${storyData.headline}" loading="lazy" decoding="async">
        <div class="hero-lead-content">
          <div class="category-tag">${storyData.highlight}</div>
          <h1>${storyData.headline}</h1>
          <p>${storyData.description}</p>
          <div class="meta-row">
            <span class="author">${storyData.author}</span>
            ${DateField}
          </div>
        </div>
      </div>
  `;
}

export function renderSideTopHTML(storyData){
    const DateField = storyData.date ? `<span class="dot">◆</span><span>${storyData.date}</span>`: '';
    return `
    <div class="hero-side-top">
        <img src="/src/assets/Images/Stories/${storyData.image_file_name}" alt="Politics"
          class="hero-side-img">
        <div class="hero-side-content">
          <div class="category-tag">${storyData.highlight}</div>
          <h2>${storyData.headline}</h2>
          <p>${storyData.description}</p>
          <div class="meta-row" style="margin-top: 10px;">
            <span>${storyData.author}</span>
            ${DateField}
          </div>
        </div>
      </div>
    `;
}

export function renderSideBottomHTML(storyData){
    const DateField = storyData.date ? `<span class="dot">◆</span><span>${storyData.date}</span>`: '';
    return `
    <div class="hero-side-bottom">
        <img src="/src/assets/Images/Stories/${storyData.image_file_name}" alt="World"
          class="hero-side-img">
        <div class="hero-side-content">
          <div class="category-tag" style="background: #1a6b3c;">${storyData.highlight}</div>
          <h2>${storyData.headline}</h2>
          <p>${storyData.description}</p>
          <div class="meta-row" style="margin-top: 10px;">
            <span>${storyData.author}</span>
            ${DateField}
          </div>
        </div>
      </div>
    `;
}