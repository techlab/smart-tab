import type { TabExtension } from '@smart-tab/core';

export interface SwipeOptions {
    /**
     * Minimum horizontal distance in pixels to register as a swipe.
     * @default 50
     */
    threshold?: number;
}

/**
 * Touch Swipe Navigation Extension for SmartTab.
 *
 * Attaches `touchstart` / `touchend` listeners to SmartTab's content
 * container and calls `smartTab.next()` / `smartTab.prev()` on a horizontal swipe.
 * Vertical swipes are ignored so normal page scrolling is not affected.
 *
 * @example
 * ```ts
 * import { SmartTab } from '@smart-tab/core';
 * import { createSwipeExtension } from '@smart-tab/extension-swipe';
 *
 * const smartTab = new SmartTab('#smarttab', options)
 *   .extend(createSwipeExtension({ threshold: 60 }));
 * ```
 */
export function createSwipeExtension(options: SwipeOptions = {}): TabExtension {
    const { threshold = 50 } = options;

    let touchStartX = 0;
    let touchStartY = 0;
    let onTouchStart: ((e: TouchEvent) => void) | null = null;
    let onTouchEnd: ((e: TouchEvent) => void) | null = null;

    return {
        name: 'swipe',

        onInstall(smartTab) {
            onTouchStart = (e: TouchEvent) => {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
            };

            onTouchEnd = (e: TouchEvent) => {
                const touch = e.changedTouches[0];
                const deltaX = touch.clientX - touchStartX;
                const deltaY = touch.clientY - touchStartY;

                if (Math.abs(deltaX) < Math.abs(deltaY)) return;
                if (Math.abs(deltaX) < threshold) return;

                if (deltaX < 0) {
                    smartTab.next();
                } else {
                    smartTab.prev();
                }
            };

            smartTab.container.addEventListener('touchstart', onTouchStart);
            smartTab.container.addEventListener('touchend', onTouchEnd);
        },

        onDestroy(smartTab) {
            if (onTouchStart) {
                smartTab.container.removeEventListener('touchstart', onTouchStart);
                onTouchStart = null;
            }
            if (onTouchEnd) {
                smartTab.container.removeEventListener('touchend', onTouchEnd);
                onTouchEnd = null;
            }
        },
    };
}
