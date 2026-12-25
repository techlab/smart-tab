import { TAB_DIRECTION } from './constants';
import { TransitionHandler, TransitionCallback, TabDirection, TabInterface } from './types';
import { showElement, hideElement, isSafeCssClass } from './util';

export const transitions: Record<string, TransitionHandler> = {
    /**
     * Default transition: simple show/hide
     */
    default: (
        next: HTMLElement,
        current: HTMLElement | null,
        _tabDirection: TabDirection,
        _smartTab: TabInterface,
        callback: TransitionCallback
    ): void => {
        if (current) hideElement(current);
        showElement(next);
        callback();
    },

    /**
     * None transition: instant show/hide (alias for default)
     */
    none: (
        next: HTMLElement,
        current: HTMLElement | null,
        _tabDirection: TabDirection,
        _smartTab: TabInterface,
        callback: TransitionCallback
    ): void => {
        if (current) hideElement(current);
        showElement(next);
        callback();
    },

    /**
     * Fade transition
     */
    fade: (
        next: HTMLElement,
        current: HTMLElement | null,
        _tabDirection: TabDirection,
        smartTab: TabInterface,
        callback: TransitionCallback
    ): void => {
        const { speed } = smartTab.options.transition;

        const fadeIn = (el: HTMLElement, dur: number, done: () => void) => {
            el.style.opacity = '0';
            showElement(el);
            const start = performance.now();
            const tick = (now: number) => {
                const p = dur > 0 ? Math.min((now - start) / dur, 1) : 1;
                el.style.opacity = String(p);
                if (p < 1) requestAnimationFrame(tick);
                else { el.style.opacity = ''; done(); }
            };
            requestAnimationFrame(tick);
        };

        const fadeOut = (el: HTMLElement, dur: number, done: () => void) => {
            const start = performance.now();
            el.style.opacity = '1';
            const tick = (now: number) => {
                const p = dur > 0 ? Math.min((now - start) / dur, 1) : 1;
                el.style.opacity = String(1 - p);
                if (p < 1) requestAnimationFrame(tick);
                else { el.style.opacity = ''; hideElement(el); done(); }
            };
            requestAnimationFrame(tick);
        };

        const show = () => { if (next) fadeIn(next, speed, callback); };
        if (current) {
            fadeOut(current, speed, show);
        } else {
            show();
        }
    },

    /**
     * Horizontal slide transition
     */
    slideHorizontal: (
        next: HTMLElement,
        current: HTMLElement | null,
        tabDirection: TabDirection,
        smartTab: TabInterface,
        callback: TransitionCallback
    ): void => {
        if (!next) {
            transitions.default(next, current, tabDirection, smartTab, callback);
            return;
        }
        const { speed } = smartTab.options.transition;
        const container = next.parentElement;
        const containerOffsetWidth = container ? container.offsetWidth : 400;

        const cs = container ? getComputedStyle(container) : null;
        const padL = cs ? parseFloat(cs.paddingLeft) || 0 : 0;
        const padR = cs ? parseFloat(cs.paddingRight) || 0 : 0;
        const padT = cs ? parseFloat(cs.paddingTop) || 0 : 0;
        const contentWidth = container ? container.clientWidth - padL - padR : containerOffsetWidth;

        if (container) {
            container.style.position = 'relative';
            container.style.overflow = 'hidden';
            container.style.width = `${containerOffsetWidth}px`;
        }

        let pending = current ? 2 : 1;
        const cleanup = () => {
            if (--pending > 0) return;
            if (container) {
                container.style.position = '';
                container.style.overflow = '';
                container.style.width = '';
            }
            callback();
        };

        const animate = (el: HTMLElement, from: number, to: number, dur: number, done: () => void) => {
            el.style.position = 'absolute';
            el.style.top = `${padT}px`;
            el.style.width = `${contentWidth}px`;
            el.style.left = `${padL + from}px`;
            showElement(el);
            const start = performance.now();
            const tick = (now: number) => {
                const p = dur > 0 ? Math.min((now - start) / dur, 1) : 1;
                el.style.left = `${padL + from + (to - from) * p}px`;
                if (p < 1) requestAnimationFrame(tick);
                else {
                    el.style.left = '';
                    el.style.top = '';
                    el.style.width = '';
                    el.style.position = '';
                    done();
                }
            };
            requestAnimationFrame(tick);
        };

        if (current) {
            const finalCurrent = contentWidth * (tabDirection === 'backward' ? 1 : -1);
            animate(current, 0, finalCurrent, speed, () => { hideElement(current); cleanup(); });
        }

        const initialNext = contentWidth * (tabDirection === 'backward' ? -1 : 1);
        animate(next, initialNext, 0, speed, cleanup);
    },

    /**
     * Vertical slide transition
     */
    slideVertical: (
        next: HTMLElement,
        current: HTMLElement | null,
        tabDirection: TabDirection,
        smartTab: TabInterface,
        callback: TransitionCallback
    ): void => {
        if (!next) {
            transitions.default(next, current, tabDirection, smartTab, callback);
            return;
        }
        const { speed } = smartTab.options.transition;
        const container = next.parentElement;
        const containerOffsetWidth = container ? container.offsetWidth : 400;
        const containerOffsetHeight = container ? container.offsetHeight : 400;

        const cs = container ? getComputedStyle(container) : null;
        const padL = cs ? parseFloat(cs.paddingLeft) || 0 : 0;
        const padR = cs ? parseFloat(cs.paddingRight) || 0 : 0;
        const padT = cs ? parseFloat(cs.paddingTop) || 0 : 0;
        const padB = cs ? parseFloat(cs.paddingBottom) || 0 : 0;
        const contentWidth = container ? container.clientWidth - padL - padR : containerOffsetWidth;
        const contentHeight = container ? container.clientHeight - padT - padB : containerOffsetHeight;

        if (container) {
            container.style.position = 'relative';
            container.style.overflow = 'hidden';
            container.style.width = `${containerOffsetWidth}px`;
            container.style.height = `${containerOffsetHeight}px`;
        }

        let pending = current ? 2 : 1;
        const cleanup = () => {
            if (--pending > 0) return;
            if (container) {
                container.style.position = '';
                container.style.overflow = '';
                container.style.width = '';
                container.style.height = '';
            }
            callback();
        };

        const animate = (el: HTMLElement, from: number, to: number, dur: number, done: () => void) => {
            el.style.position = 'absolute';
            el.style.left = `${padL}px`;
            el.style.width = `${contentWidth}px`;
            el.style.top = `${padT + from}px`;
            showElement(el);
            const start = performance.now();
            const tick = (now: number) => {
                const p = dur > 0 ? Math.min((now - start) / dur, 1) : 1;
                el.style.top = `${padT + from + (to - from) * p}px`;
                if (p < 1) requestAnimationFrame(tick);
                else {
                    el.style.top = '';
                    el.style.left = '';
                    el.style.width = '';
                    el.style.position = '';
                    done();
                }
            };
            requestAnimationFrame(tick);
        };

        if (current) {
            const finalCurrent = contentHeight * (tabDirection === 'backward' ? 1 : -1);
            animate(current, 0, finalCurrent, speed, () => { hideElement(current); cleanup(); });
        }

        const initialNext = contentHeight * (tabDirection === 'backward' ? -1 : 1);
        animate(next, initialNext, 0, speed, cleanup);
    },

    /**
     * Swing slide transition (slide up/down)
     */
    slideSwing: (
        next: HTMLElement,
        current: HTMLElement | null,
        tabDirection: TabDirection,
        smartTab: TabInterface,
        callback: TransitionCallback
    ): void => {
        if (!next) {
            transitions.default(next, current, tabDirection, smartTab, callback);
            return;
        }
        const { speed } = smartTab.options.transition;

        const slideUp = (el: HTMLElement, dur: number, done: () => void) => {
            const startH = el.offsetHeight;
            const start = performance.now();
            const tick = (now: number) => {
                const p = dur > 0 ? Math.min((now - start) / dur, 1) : 1;
                el.style.height = `${startH * (1 - p)}px`;
                el.style.overflow = 'hidden';
                if (p < 1) requestAnimationFrame(tick);
                else { el.style.height = ''; el.style.overflow = ''; hideElement(el); done(); }
            };
            requestAnimationFrame(tick);
        };

        const slideDown = (el: HTMLElement, dur: number, done: () => void) => {
            showElement(el);
            const targetH = el.scrollHeight;
            el.style.height = '0';
            el.style.overflow = 'hidden';
            const start = performance.now();
            const tick = (now: number) => {
                const p = dur > 0 ? Math.min((now - start) / dur, 1) : 1;
                el.style.height = `${targetH * p}px`;
                if (p < 1) requestAnimationFrame(tick);
                else { el.style.height = ''; el.style.overflow = ''; done(); }
            };
            requestAnimationFrame(tick);
        };

        const show = () => slideDown(next, speed, callback);
        if (current) {
            slideUp(current, speed, show);
        } else {
            show();
        }
    },

    /**
     * Paging / card-deck transition
     * - With theme "deck", coordinates with CSS fanned card transitions using data-st-offset.
     * - With any other theme, smoothly pages cards horizontally (or vertically in vertical layout)
     *   with subtle depth scaling and deceleration easing.
     */
    paging: (
        next: HTMLElement,
        current: HTMLElement | null,
        tabDirection: TabDirection,
        smartTab: TabInterface,
        callback: TransitionCallback
    ): void => {
        if (!next) {
            transitions.default(next, current, tabDirection, smartTab, callback);
            return;
        }

        const { speed } = smartTab.options.transition;
        const container = next.parentElement;

        // Deck theme handles full multi-card fan animation in CSS via data-st-offset
        if (smartTab.options.theme === 'deck') {
            if (container && speed >= 0) {
                container.style.setProperty('--st-paging-speed', `${speed}ms`);
            }
            if (!current || speed <= 0) {
                callback();
                return;
            }
            setTimeout(() => callback(), speed);
            return;
        }

        if (!current || speed <= 0) {
            if (current) hideElement(current);
            showElement(next);
            callback();
            return;
        }

        const isVertical = smartTab.options.layout === 'vertical';
        const isBackward = tabDirection === 'backward';
        const containerOffsetWidth = container ? container.offsetWidth : 400;
        const containerOffsetHeight = container ? container.offsetHeight : 300;
        const cs = container ? getComputedStyle(container) : null;
        const padL = cs ? parseFloat(cs.paddingLeft) || 0 : 0;
        const padR = cs ? parseFloat(cs.paddingRight) || 0 : 0;
        const padT = cs ? parseFloat(cs.paddingTop) || 0 : 0;
        const padB = cs ? parseFloat(cs.paddingBottom) || 0 : 0;
        const contentWidth = container ? container.clientWidth - padL - padR : containerOffsetWidth;
        const contentHeight = container ? container.clientHeight - padT - padB : containerOffsetHeight;

        const travel = (isVertical ? Math.min(contentHeight, 220) : Math.min(contentWidth, 320)) * 0.45;
        const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

        if (container) {
            container.style.position = 'relative';
            container.style.overflow = 'hidden';
            container.style.width = `${containerOffsetWidth}px`;
            container.style.height = `${containerOffsetHeight}px`;
        }

        const prepLayer = (el: HTMLElement, zIndex: string) => {
            el.style.position = 'absolute';
            el.style.left = `${padL}px`;
            el.style.top = `${padT}px`;
            el.style.width = `${contentWidth}px`;
            el.style.zIndex = zIndex;
            el.style.willChange = 'transform, opacity';
        };

        const cleanupLayer = (el: HTMLElement) => {
            el.style.position = '';
            el.style.left = '';
            el.style.top = '';
            el.style.width = '';
            el.style.zIndex = '';
            el.style.transform = '';
            el.style.opacity = '';
            el.style.willChange = '';
        };

        const setTransform = (el: HTMLElement, offsetPx: number, scale: number, opacity: number) => {
            const axis = isVertical ? 'Y' : 'X';
            el.style.transform = `translate${axis}(${offsetPx}px) scale(${scale})`;
            el.style.opacity = String(opacity);
        };

        const exitTo = isBackward ? travel : -travel;
        const enterFrom = isBackward ? -travel : travel;

        prepLayer(current, '1');
        prepLayer(next, '2');
        setTransform(current, 0, 1, 1);
        setTransform(next, enterFrom, 0.92, 0);
        showElement(next);

        const start = performance.now();
        const tick = (now: number) => {
            const raw = Math.min((now - start) / speed, 1);
            const p = easeOut(raw);

            setTransform(current, exitTo * p, 1 - 0.08 * p, 1 - p);
            setTransform(next, enterFrom * (1 - p), 0.92 + 0.08 * p, p);

            if (raw < 1) {
                requestAnimationFrame(tick);
            } else {
                hideElement(current);
                cleanupLayer(current);
                cleanupLayer(next);
                if (container) {
                    container.style.position = '';
                    container.style.overflow = '';
                    container.style.width = '';
                    container.style.height = '';
                }
                callback();
            }
        };
        requestAnimationFrame(tick);
    },

    /**
     * CSS animation transition
     */
    css: (
        next: HTMLElement,
        current: HTMLElement | null,
        tabDirection: TabDirection,
        smartTab: TabInterface,
        callback: TransitionCallback
    ): void => {
        if (!next) {
            transitions.default(next, current, tabDirection, smartTab, callback);
            return;
        }
        const { css, speed } = smartTab.options.transition;
        const { prefix, forward, backward } = css;
        const isForward = tabDirection === TAB_DIRECTION.FORWARD;
        const rawShow = (prefix ? prefix + ' ' : '') + (isForward ? forward.show : backward.show);
        const rawHide = (prefix ? prefix + ' ' : '') + (isForward ? forward.hide : backward.hide);

        // Guard against CSS class name injection
        const safeShow = rawShow.split(' ').filter(isSafeCssClass).join(' ');
        const safeHide = rawHide.split(' ').filter(isSafeCssClass).join(' ');

        if (!safeShow.trim()) {
            transitions.default(next, current, tabDirection, smartTab, callback);
            return;
        }

        const animateCss = (el: HTMLElement, animation: string, done: (reason?: string) => void) => {
            if (!animation || !animation.trim()) { done(); return; }
            showElement(el);
            let called = false;
            const finish = (reason?: string) => {
                if (called) return;
                called = true;
                animation.split(' ').filter(Boolean).forEach(c => el.classList.remove(c));
                done(reason);
            };
            animation.split(' ').filter(Boolean).forEach(c => el.classList.add(c));
            el.addEventListener('animationend', () => finish(), { once: true });
            el.addEventListener('animationcancel', () => finish('cancel'), { once: true });
            setTimeout(() => finish('timeout'), speed + 100);
        };

        const show = () => {
            animateCss(next, safeShow, () => callback());
        };

        if (current && safeHide.trim()) {
            animateCss(current, safeHide, () => {
                hideElement(current);
                show();
            });
        } else {
            if (current) hideElement(current);
            show();
        }
    },
};

/**
 * Register a custom transition effect.
 *
 * @param name    - Unique transition name used in `options.transition.effect`.
 * @param handler - The transition function to execute.
 */
export function registerTransition(name: string, handler: TransitionHandler): void {
    if (typeof name !== 'string' || !name.trim()) {
        throw new Error('SmartTab: transition name must be a non-empty string');
    }
    if (typeof handler !== 'function') {
        throw new Error(`SmartTab: transition handler for "${name}" must be a function`);
    }
    if (transitions[name]) {
        console.warn(`SmartTab: overwriting existing transition "${name}"`);
    }
    transitions[name] = handler;
}
