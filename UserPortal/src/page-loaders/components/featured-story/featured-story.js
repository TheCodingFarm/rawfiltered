import Stories from '/src/assets/config/featured-stories.json';
import './featured-story.css';

const images = import.meta.glob('/src/assets/Images/*.jpeg', { eager: true, as: 'url' ,import: 'default'});
function getImageUrl(imageId) {
    return images[`/src/assets/Images/${imageId}.jpeg`];
}

function generateStoryCard(storyData) {
    const card = document.createElement('div');
    card.className = 'story-card';
    card.innerHTML = `
    <div class="article-item">
        <img src="${getImageUrl(storyData.ImageID)}" alt="">
        <div class="article-item-content">
            <div class="category-tag" style="font-size: 9px; padding: 3px 8px; margin-bottom: 6px; background-color: ${storyData.CategoryColor};">${storyData.Category}</div>
            <h4>${storyData.Title}</h4>
            <p>${storyData.Description}</p>
            <div class="meta-row" style="font-size: 11px;"><span>${storyData.Author}</span> <span class="dot">◆</span>
            <span>${storyData.DateTime}</span></div>
        </div>
    </div>
    `;
    return card;
}

export default function LoadFeaturedStories(){
    const storyContainer = document.getElementById('featured-stories');
    storyContainer.innerHTML = ''; // Clear existing content
    for (const storyData of Stories) {
        const storyCard = generateStoryCard(storyData);
        storyContainer.appendChild(storyCard);
    }
}
