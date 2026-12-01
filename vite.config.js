import { defineConfig } from 'vite'
import { compression } from 'vite-plugin-compression2';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';
import fs from 'node:fs';
import { renderStoryCardHTML } from './ssr/featured_stories_ssr';
import { renderInterviewCardHTML } from './ssr/featured_interview_ssr';

function fetchJSONData(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    {
      name: 'inject-latest-news',
      transformIndexHtml(html) {
        // News Nav Categories SSR Injection
        const categories = fetchJSONData('./src/assets/config/news-categories.json');
        const HomeLinkHTML = `<a href="#home">Home</a>`;
        const NavLinksHTML = HomeLinkHTML + categories.map(category => {
          return `<a href="#${category.ID}">${category.Title}</a>`;
        }).join('')+ "</nav>";
        html = html.replaceAll('</nav>', NavLinksHTML);

        // Featured Interviews SSR Injection
        const interviews = fetchJSONData('./src/assets/config/featured-interview.json');
        const backedInterviewsHTML = interviews.map(interview => {
          const imageUrl = `/src/assets/Images/${interview.ImageID}.jpeg`;
          return renderInterviewCardHTML(interview, imageUrl);
        }).join('');
        html = html.replace('<!-- FEATURED_INTERVIEWS_SSR -->', backedInterviewsHTML);

        // Featured Stories SSR Injection


        // More Stories SSR Injection
        const stories = fetchJSONData('./src/assets/config/featured-stories.json');
        const backedStoriesHTML = stories.map(story => {
          const imageUrl = `/src/assets/Images/${story.ImageID}.jpeg`;
          return renderStoryCardHTML(story, imageUrl);
        }).join('');
        html = html.replace('<!-- MORE_STORIES_SSR -->', backedStoriesHTML);

        return html;
      }
    },
    // Automatically compresses images (WebP/AVIF/PNG/JPEG) during build
    ViteImageOptimizer({
      webp: { quality: 80 },
      avif: { quality: 70 },
    }),
    // Pre-compresses JS/CSS/HTML with Brotli and Gzip for faster server delivery
    compression({ algorithms: ['gzip', 'brotliCompress'] }),
  ],
  build: {
    // Targets modern browsers to avoid shipping bloated legacy polyfills
    target: 'es2022',
    // Splits CSS by async chunks so pages only load the styles they need
    cssCodeSplit: true,
    // Inlines tiny assets (< 4KB) as base64 to save extra HTTP network requests
    assetsInlineLimit: 4096,
    // Disables source maps in production to reduce build size
    sourcemap: false,
  },
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
})
