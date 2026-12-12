export const THEME_KEY = 'tyb-admin-theme';

/** Runs before paint so the saved theme never flashes on first load. */
export const themeScript = `(function(){try{var k='${THEME_KEY}';var v=localStorage.getItem(k);var dark=v?v==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',dark);document.documentElement.style.colorScheme=dark?'dark':'light';}catch(e){}})();`;
