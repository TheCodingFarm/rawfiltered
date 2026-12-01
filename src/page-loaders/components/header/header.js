import './header.css';
import Categories from '/src/assets/config/news-categories.json';

function createLink(title, id) {
    const link = document.createElement('a');
    link.href = `#${id}`;
    link.textContent = title;
    return link;
}

export function loadHeaderContent() {
    const navLinks = document.getElementsByClassName('nav-links');
    for (let i = 0; i < navLinks.length; i++) {
        const nav = navLinks[i];
        nav.innerHTML = '';
        nav.appendChild(createLink('Home', 'home'));
        Categories.forEach(category => {
            const link = createLink(category.title, category.id);
            nav.appendChild(link);
        });
    }
}