import './interview-section.css';
import interviewDataList from '/src/assets/config/featured-interview.json';
//import logo from '/public/logo.jpg';

const images = import.meta.glob('/src/assets/Images/*.jpeg', { eager: true, as: 'url' ,import: 'default'});
function getImageUrl(imageId) {
    return images[`/src/assets/Images/${imageId}.jpeg`];
}

function generateInterviewCard(interviewData) {
    const card = document.createElement('div');
    card.className = 'interview-card';
    card.classList.add('interview-card');
    card.innerHTML = `
    <img src=${getImageUrl(interviewData.ImageID)} alt="Interview">
    <div class="interview-duration">${interviewData.Duration}</div>
    <div class="interview-overlay">
    <div class="play-btn">▶</div>
    <div class="category-tag">${interviewData.Highlight}</div>
    <h4>${interviewData.Title}</h4>
    <div class="meta-row"><span class="author">${interviewData.Author}</span> <span class="dot">◆</span> <span>${interviewData.DateTime}</span></div>
    </div>
    `;

    return card;
}


export default function LoadFeaturedInterviews(){
    const interviewContainer = document.getElementById('featured-interviews');
    interviewContainer.innerHTML = ''; // Clear existing content
    for (const interviewData of interviewDataList) {
        const interviewCard = generateInterviewCard(interviewData);
        interviewContainer.appendChild(interviewCard);
    }
}