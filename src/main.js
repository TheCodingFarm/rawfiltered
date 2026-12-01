import './style.css'
// src/main.js
import '@fontsource/bebas-neue/400.css';

import '@fontsource/dm-serif-display/400.css';
import '@fontsource/dm-serif-display/400-italic.css';

import '@fontsource/dm-sans/300.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';

import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';

import './style.css';
import './page-loaders/components/header/header.css';
import startDateBar from './page-loaders/components/date-bar/date-bar.js';
import './page-loaders/components/hero/hero.js';
import './page-loaders/components/news-grid/news-grid.js';
import initTickerBar from './page-loaders/components/ticker-bar/ticker-bar.js';
import './page-loaders/components/interview-section/interview-section.css';

startDateBar();
initTickerBar();

function toggleMenu() {
  const menu = document.getElementById('mobileMenu');
  menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex';
}

// Animate cards on scroll
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.news-card, .interview-card, .article-item, .opinion-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(16px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});