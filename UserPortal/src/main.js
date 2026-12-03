import './style.css'
import './page-styles/home/header.css';
import './page-styles/home/hero.css';
import './page-styles/home/news-grid.css';
import './page-styles/home/interview-section.css';
import './page-styles/home/featured-story.css';

import '@fontsource/bebas-neue/400.css';

import '@fontsource/dm-serif-display/400.css';
import '@fontsource/dm-serif-display/400-italic.css';

import '@fontsource/dm-sans/300.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';

import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';

import './page-loaders/components/header/header.js';
import startDateBar from './page-loaders/components/date-bar/date-bar.js';
import mountSearchBar from './page-loaders/components/search-bar/search-bar.js';
import startTrendingSection from './page-loaders/components/trending-section/trending-section.js';
import { initAnalytics } from './firebase/analytics.js';

startDateBar();
mountSearchBar();
startTrendingSection();
initAnalytics();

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