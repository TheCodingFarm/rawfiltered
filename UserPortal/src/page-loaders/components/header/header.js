export function toggleMenu() {
  const menu = document.getElementById('mobileMenu');
  if (!menu) return;
  const isOpen = menu.style.display === 'flex';
  menu.style.display = isOpen ? 'none' : 'flex';
}

if (typeof window !== 'undefined') {
  window.toggleMenu = toggleMenu;
}