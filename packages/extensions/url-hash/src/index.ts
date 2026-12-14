import type { TabExtension, TabInterface } from '@smart-tab/core';

export interface UrlHashOptions {
    /**
     * Push tab changes to browser history so back/forward buttons work.
     * Set to `false` to use `location.replace` instead.
     * @default true
     */
    supportHistory?: boolean;
}

/**
 * URL Hash Extension for SmartTab.
 *
 * - Reads `window.location.hash` on load and navigates to the matching tab.
 * - Updates the URL hash after every tab change.
 * - Listens to `hashchange` so the browser back/forward buttons work.
 *
 * @example
 * ```ts
 * import { SmartTab } from '@smart-tab/core';
 * import { createUrlHashExtension } from '@smart-tab/extension-url-hash';
 *
 * const smartTab = new SmartTab('#smarttab', options)
 *   .extend(createUrlHashExtension({ supportHistory: true }));
 * ```
 */
export function createUrlHashExtension(options: UrlHashOptions = {}): TabExtension {
    const { supportHistory = true } = options;

    let hashChangeHandler: (() => void) | null = null;

    function findTabByHash(smartTab: TabInterface, hash: string): number | null {
        for (let i = 0; i < smartTab.tabItems.length; i++) {
            const tabEl = smartTab.tabItems[i].tab;
            if (tabEl.getAttribute('href') === hash) return i;
            if (`#${tabEl.getAttribute('aria-controls')}` === hash) return i;
        }
        return null;
    }

    function updateUrl(smartTab: TabInterface, tabIdx: number): void {
        const tabEl = smartTab.tabItems[tabIdx]?.tab;
        if (!tabEl) return;
        const href = tabEl.getAttribute('href')
            ?? (tabEl.getAttribute('aria-controls') ? `#${tabEl.getAttribute('aria-controls')}` : null);
        if (!href) return;

        if (supportHistory && window.history?.pushState) {
            window.history.pushState(null, '', href);
        } else {
            window.location.replace(
                window.location.pathname + window.location.search + href
            );
        }
    }

    return {
        name: 'url-hash',

        onLoad(smartTab: TabInterface) {
            const hash = window.location.hash;
            if (hash) {
                const idx = findTabByHash(smartTab, hash);
                if (idx !== null && idx !== smartTab.activeIndex) {
                    smartTab.goTo(idx);
                }
            }

            if (hashChangeHandler) return;

            hashChangeHandler = () => {
                const h = window.location.hash;
                if (!h) return;
                const i = findTabByHash(smartTab, h);
                if (i !== null && i !== smartTab.activeIndex) {
                    smartTab.goTo(i);
                }
            };

            window.addEventListener('hashchange', hashChangeHandler);
        },

        onAfterShow(smartTab, { tabIdx }) {
            updateUrl(smartTab, tabIdx);
        },

        onDestroy() {
            if (hashChangeHandler) {
                window.removeEventListener('hashchange', hashChangeHandler);
                hashChangeHandler = null;
            }
        },
    };
}
