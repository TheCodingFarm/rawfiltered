import { defineConfig } from 'vite'
import { compression } from 'vite-plugin-compression2';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';
import fs from 'node:fs';
import { renderStoryCardHTML } from './ssr/latest_stories_ssr.js';
import { renderInterviewCardHTML } from './ssr/featured_interview_ssr.js';
import { renderHeroLeadHTML,renderSideTopHTML,renderSideBottomHTML } from './ssr/hero_stories_ssr.js';
import { renderFeaturedStoryCardHTML } from './ssr/featured_stories_ssr.js';

function fetchJSONData(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

// https://vite.dev/config/
export default defineConfig({
  cacheDir: '/tmp/vite-userportal-cache',
  plugins: [
    {
      name: 'inject-latest-news',
      transformIndexHtml(html) {
        //dirs
        const storyDir = '/src/assets/Images/Stories/';

        // Metadata SSR Injection
        const metadata = fetchJSONData('./src/assets/config/metadata.json');
        html = html.replace('<!-- HEADER_NOTE_SSR -->', metadata['header-note']);
        html = html.replace('<!-- FOOTER_TAGLINE_SSR -->', metadata['footer-tagline']);
        html = html.replace('<!-- FOOTER_RIGHT_BOTTOMLINE_SSR -->', metadata['footer-right-bottomline']);
        html = html.replace('<!-- FOOTER_LEFT_BOTTOMLINE_SSR -->', metadata['footer-left-bottomline']);
        html = html.replace('<!-- TOP_ACTION_BUTTON_SSR -->', `<a href="${metadata['top_action_button_link']}" class="action-btn">${metadata['top_action_button_text']}</a>`);

        // Social Media Links SSR Injection
        const socialMediaLinks = fetchJSONData('./src/assets/config/social-media.json');
        const socialMediaShortHTML = socialMediaLinks.map(link => {
          return `<a href="${link.url}" target="_blank" rel="noopener noreferrer"><img src="/src/assets/Images/socialmedia/${link.icon}" alt="${link.name}"></a>`;
        }).join('');
        html = html.replace('<!-- SOCIAL_MEDIA_LOGO_ONLY_SSR -->', socialMediaShortHTML);
        
        const socialMediaHTML = socialMediaLinks.map(link => {
          return `<a href="${link.url}" target="_blank" rel="noopener noreferrer"><img src="/src/assets/Images/socialmedia/${link.icon}" alt="${link.name}">${link.name}</a>`;
        }).join('');
        html = html.replace('<!-- SOCIAL_MEDIA_SSR -->', socialMediaHTML);

        // News Nav Categories SSR Injection
        const categories = fetchJSONData('./src/assets/config/news-categories.json');
        const HomeLinkHTML = `<a href="#home">Home</a>`;
        const NavLinksHTML = HomeLinkHTML + categories.map(category => {
          return `<a href="#${category.ID}">${category.Title}</a>`;
        }).join('');
        html = html.replaceAll('<!-- CATEGORIES_SSR -->', NavLinksHTML);

        // Hero Stories SSR Injection
        const heroStories = fetchJSONData('./src/assets/Stories/lead_stories.json');
        const leadstoryimageUrl = storyDir + heroStories.lead_story.image_file_name;
        const heroSideTopStoryimageUrl = storyDir + heroStories.side_top_story.image_file_name;
        const heroSideBottomStoryimageUrl = storyDir + heroStories.side_bottom_story.image_file_name;
        const backedHeroLeadHTML = renderHeroLeadHTML(heroStories.lead_story, leadstoryimageUrl);
        const backedHeroSideTopHTML = renderSideTopHTML(heroStories.side_top_story, heroSideTopStoryimageUrl);
        const backedHeroSideBottomHTML = renderSideBottomHTML(heroStories.side_bottom_story, heroSideBottomStoryimageUrl);
        
        html = html.replace('<!-- HERO_STORY_SSR -->', [backedHeroLeadHTML, backedHeroSideTopHTML, backedHeroSideBottomHTML].join(''));

        // Featured Stories SSR Injection
        const featuredStories = fetchJSONData('./src/assets/Stories/featured-stories.json');
        const backedFeaturedStoriesHTML = featuredStories.map(story => {
          const imageUrl = storyDir + story.image_file_name;
          return renderFeaturedStoryCardHTML(story, imageUrl);
        }).join('');
        html = html.replace('<!-- FEATURED_STORIES_SSR -->', backedFeaturedStoriesHTML);

        // Featured Interviews SSR Injection
        const interviews = fetchJSONData('./src/assets/config/featured-interview.json');
        const backedInterviewsHTML = interviews.map(interview => {
          const imageUrl = `/src/assets/Images/Interviews/${interview.ImageID}.jpeg`;
          return renderInterviewCardHTML(interview, imageUrl);
        }).join('');
        html = html.replace('<!-- FEATURED_INTERVIEWS_SSR -->', backedInterviewsHTML);

        // Trending Stories SSR Injection (Admin syncs from Firebase periodically)
        const stories = fetchJSONData('./src/assets/Stories/trending-stories.json');
        const backedStoriesHTML = stories.map(story => {
          const imageUrl = storyDir+story.ImageFileName;
          return renderStoryCardHTML(story, imageUrl);
        }).join('');
        html = html.replace('<!-- TRENDING_STORIES_SSR -->', backedStoriesHTML);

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
    rollupOptions: {
      input: {
        main: 'index.html',
        about: 'about-raw-filtered.html',
        editorial: 'editorial-policy.html',
        advertise: 'advertise-with-us.html',
        contact: 'contact-us.html',
        corrections: 'corrections.html',
        privacy: 'privacy-policy.html',
        terms: 'terms.html',
        cookies: 'cookie-policy.html',
        promote: 'promote-your-story.html',
        membership: 'membership.html',
      },
    },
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
