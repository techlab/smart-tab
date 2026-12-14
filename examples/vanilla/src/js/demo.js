'use strict';
const STORAGE_KEY = 'stx-example-theme';
const osPrefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

function applyTheme(isDark) {
    document.body.dataset.uiTheme = isDark ? 'dark' : 'light';
    const colorScheme = isDark ? 'dark' : 'light';
    let idx = 1;
    while (typeof window['tab' + idx] !== 'undefined') {
        window['tab' + idx].setOptions({ colorScheme });
        idx++;
    }
}

const demoNavs = document.getElementById('demo-nav');
const demoList = {
    Main: 'index.html',
};
if (demoNavs) {
    const activePage = window.location.pathname.split('/').pop() || 'index.html';
    Object.entries(demoList).forEach(([key, value]) => {
        const btn = document.createElement('a');
        btn.textContent = key;
        btn.href = value;
        btn.classList.add('header-btn');
        if (value === activePage) {
            btn.href = '#';
            btn.classList.add('active');
        }
        demoNavs.appendChild(btn);
    });
}

function updateToggleButtons(pref) {
    ['auto', 'dark', 'light'].forEach((mode) => {
        const btn = document.getElementById('toggle-' + mode);
        if (btn) btn.classList.toggle('active', mode === pref);
    });
}

function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEY) || 'auto';
    const isDark = saved === 'dark' || (saved === 'auto' && osPrefersDark());
    applyTheme(isDark);
    updateToggleButtons(saved);
}

const mq = window.matchMedia('(prefers-color-scheme: dark)');
mq.addEventListener('change', (e) => {
    if ((localStorage.getItem(STORAGE_KEY) || 'auto') === 'auto') {
        applyTheme(e.matches);
    }
});

['auto', 'dark', 'light'].forEach((mode) => {
    const btn = document.getElementById('toggle-' + mode);
    if (!btn) return;
    btn.addEventListener('click', () => {
        if (mode === 'auto') {
            localStorage.removeItem(STORAGE_KEY);
        } else {
            localStorage.setItem(STORAGE_KEY, mode);
        }
        const isDark = mode === 'dark' || (mode === 'auto' && osPrefersDark());
        applyTheme(isDark);
        updateToggleButtons(mode);
    });
});

window.addEventListener('load', initTheme);
