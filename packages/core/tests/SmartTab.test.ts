import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { SmartTab, registerTransition, TabExtension } from '../src';

function createTabDOM(count = 4): HTMLElement {
    const root = document.createElement('div');
    root.id = 'smarttab';

    const nav = document.createElement('nav');
    nav.className = 'st-nav';
    nav.setAttribute('role', 'tablist');

    const panels = document.createElement('div');
    panels.className = 'st-panels';

    for (let i = 0; i < count; i++) {
        const tab = document.createElement('a');
        tab.className = 'st-nav-item';
        tab.href = `#tab-${i + 1}`;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', `tab-${i + 1}`);
        tab.textContent = `Tab ${i + 1}`;
        nav.appendChild(tab);

        const panel = document.createElement('section');
        panel.className = 'st-panel';
        panel.id = `tab-${i + 1}`;
        panel.setAttribute('role', 'tabpanel');
        panel.textContent = `Content ${i + 1}`;
        panels.appendChild(panel);
    }

    root.appendChild(nav);
    root.appendChild(panels);
    document.body.appendChild(root);
    return root;
}

const flushMicrotasks = () => new Promise<void>(resolve => setTimeout(resolve, 0));
const flushRAF = () => new Promise<void>(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));

describe('SmartTab Core', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
        window.history.replaceState(null, '', '/');
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('throws when element is not found', () => {
        expect(() => new SmartTab('#non-existent')).toThrow('SmartTab: Element not found');
    });

    it('throws when nav or panels are missing', () => {
        const div = document.createElement('div');
        div.id = 'bad';
        document.body.appendChild(div);
        expect(() => new SmartTab('#bad')).toThrow('SmartTab: Content container not found');
    });

    it('initializes with default classes, attributes, and first tab active', async () => {
        const el = createTabDOM();
        const st = new SmartTab(el);
        await flushRAF();

        expect(el.classList.contains('st')).toBe(true);
        expect(el.classList.contains('st-theme-basic')).toBe(true);
        expect(el.classList.contains('st-layout-horizontal')).toBe(true);
        expect(el.classList.contains('st-justified')).toBe(true);
        expect(el.getAttribute('data-theme')).toBe('basic');
        expect(el.getAttribute('data-layout')).toBe('horizontal');

        expect(st.activeIndex).toBe(0);
        expect(st.tabLength).toBe(4);
        expect(st.tab(0).isActive()).toBe(true);
        expect(st.tab(0).element.classList.contains('active')).toBe(true);
        expect(st.tab(0).element.getAttribute('aria-selected')).toBe('true');
        expect(st.tab(0).page.style.display).toBe('block');
        expect(st.tab(1).page.style.display).toBe('none');
    });

    it('reads data-* attributes as option overrides', async () => {
        const el = createTabDOM();
        el.setAttribute('data-theme', 'pills');
        el.setAttribute('data-layout', 'vertical');
        el.setAttribute('data-justified', 'false');
        el.setAttribute('data-color', 'ocean');
        el.setAttribute('data-color-scheme', 'dark');
        el.setAttribute('data-initial-tab', '2');

        const st = new SmartTab(el);
        await flushRAF();

        expect(el.classList.contains('st-theme-pills')).toBe(true);
        expect(el.classList.contains('st-layout-vertical')).toBe(true);
        expect(el.classList.contains('st-justified')).toBe(false);
        expect(el.getAttribute('data-color')).toBe('ocean');
        expect(el.getAttribute('data-color-scheme')).toBe('dark');
        expect(st.activeIndex).toBe(2);
    });

    it('navigates via next, prev, first, last, goTo, and clicks', async () => {
        const el = createTabDOM();
        const st = new SmartTab(el);
        await flushRAF();

        expect(st.canGoPrev).toBe(false);
        expect(st.canGoNext).toBe(true);

        st.next();
        await Promise.resolve();
        expect(st.activeIndex).toBe(1);
        expect(st.canGoPrev).toBe(true);

        st.last();
        await Promise.resolve();
        expect(st.activeIndex).toBe(3);
        expect(st.canGoNext).toBe(false);

        st.prev();
        await Promise.resolve();
        expect(st.activeIndex).toBe(2);

        st.first();
        await Promise.resolve();
        expect(st.activeIndex).toBe(0);

        st.goTo(2);
        await Promise.resolve();
        expect(st.activeIndex).toBe(2);

        // Click tab 3
        st.tab(3).element.click();
        await Promise.resolve();
        expect(st.activeIndex).toBe(3);
    });

    it('skips disabled and hidden tabs during navigation and respects force option', async () => {
        const el = createTabDOM();
        const st = new SmartTab(el, {
            tabStates: {
                disabled: [1],
                hidden: [2],
                error: [],
                warning: [],
            },
        });
        await flushRAF();

        expect(st.tab(1).isDisabled()).toBe(true);
        expect(st.tab(2).isHidden()).toBe(true);

        st.next();
        await Promise.resolve();
        expect(st.activeIndex).toBe(3);

        // Clicking disabled tab does nothing
        st.tab(1).element.click();
        await Promise.resolve();
        expect(st.activeIndex).toBe(3);

        // goTo without force does nothing
        st.goTo(1);
        await Promise.resolve();
        expect(st.activeIndex).toBe(3);

        // goTo with force navigates
        st.goTo(1, { force: true });
        await Promise.resolve();
        expect(st.activeIndex).toBe(1);
    });

    it('emits showTab, leaveTab, tabChanged and allows leaveTab cancellation', async () => {
        const el = createTabDOM();
        const st = new SmartTab(el);
        await flushRAF();

        const showSpy = vi.fn();
        const changedSpy = vi.fn();
        st.on('showTab', showSpy);
        st.on('tabChanged', changedSpy);

        st.on('leaveTab', (e) => {
            if (e.detail.nextTabIndex === 2) {
                e.preventDefault();
            }
        });

        st.goTo(1);
        await Promise.resolve();
        expect(st.activeIndex).toBe(1);
        expect(showSpy).toHaveBeenCalledTimes(1);
        expect(changedSpy).toHaveBeenCalledWith(expect.objectContaining({
            detail: { currentTab: 1, previousTab: 0 },
        }));

        // Should be cancelled by leaveTab handler
        st.goTo(2);
        await Promise.resolve();
        expect(st.activeIndex).toBe(1);
    });

    it('supports fluent TabItem and TabItemCollection API', async () => {
        const el = createTabDOM();
        const st = new SmartTab(el);
        await flushRAF();

        st.tab(1).error().warning();
        expect(st.tab(1).hasState('error')).toBe(true);
        expect(st.tab(1).hasState('warning')).toBe(true);

        st.tab(1).removeState('warning');
        expect(st.tab(1).hasState('warning')).toBe(false);

        st.tabs([2, 3]).disable();
        expect(st.tab(2).isDisabled()).toBe(true);
        expect(st.tab(3).isDisabled()).toBe(true);

        st.tabs([2, 3]).enable();
        expect(st.tab(2).isDisabled()).toBe(false);

        st.tabs().reset();
        expect(st.tab(1).hasState('error')).toBe(false);
    });

    it('supports setOptions, reset, and loader', async () => {
        const el = createTabDOM();
        const st = new SmartTab(el);
        await flushRAF();

        st.loader.show();
        expect(el.classList.contains('st-loading')).toBe(true);
        st.loader.hide();
        expect(el.classList.contains('st-loading')).toBe(false);

        st.goTo(2);
        await Promise.resolve();
        expect(st.activeIndex).toBe(2);

        st.setOptions({ theme: 'elite', layout: 'vertical', justified: false });
        await flushMicrotasks();
        expect(el.classList.contains('st-theme-elite')).toBe(true);
        expect(el.classList.contains('st-layout-vertical')).toBe(true);
        expect(el.classList.contains('st-justified')).toBe(false);
        expect(st.activeIndex).toBe(2);

        st.reset();
        await flushMicrotasks();
        expect(st.activeIndex).toBe(0);
    });

    it('supports contentLoader callback', async () => {
        const el = createTabDOM();
        const loader = vi.fn((idx, _dir, _pos, _tabEl, done) => {
            done(`<p>Loaded tab ${idx}</p>`);
        });
        const st = new SmartTab(el, { contentLoader: loader });
        await flushRAF();

        expect(loader).toHaveBeenCalledTimes(1);
        expect(st.tab(0).page.innerHTML).toBe('<p>Loaded tab 0</p>');

        st.goTo(1);
        await Promise.resolve();
        expect(st.tab(1).page.innerHTML).toBe('<p>Loaded tab 1</p>');
    });

    it('supports autoProgress with looping and pause on mouseenter/mouseleave', async () => {
        vi.useFakeTimers();
        const el = createTabDOM(3);
        const st = new SmartTab(el, {
            autoProgress: {
                enabled: true,
                interval: 1000,
                stopOnFocus: true,
                loop: true,
            },
        });

        await vi.advanceTimersByTimeAsync(20); // allow rAF load
        expect(st.activeIndex).toBe(0);

        await vi.advanceTimersByTimeAsync(1000);
        expect(st.activeIndex).toBe(1);

        await vi.advanceTimersByTimeAsync(1000);
        expect(st.activeIndex).toBe(2);

        // Loops back to 0
        await vi.advanceTimersByTimeAsync(1000);
        expect(st.activeIndex).toBe(0);

        // Pause on hover
        el.dispatchEvent(new MouseEvent('mouseenter'));
        await vi.advanceTimersByTimeAsync(2000);
        expect(st.activeIndex).toBe(0);

        // Resume on leave
        el.dispatchEvent(new MouseEvent('mouseleave'));
        await vi.advanceTimersByTimeAsync(1000);
        expect(st.activeIndex).toBe(1);

        st.destroy();
    });

    it('supports keyboard navigation (ArrowRight, ArrowLeft, Home, End)', async () => {
        const el = createTabDOM(4);
        const st = new SmartTab(el);
        await flushRAF();

        document.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight' }));
        await Promise.resolve();
        expect(st.activeIndex).toBe(1);

        document.dispatchEvent(new KeyboardEvent('keyup', { key: 'End' }));
        await Promise.resolve();
        expect(st.activeIndex).toBe(3);

        document.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowLeft' }));
        await Promise.resolve();
        expect(st.activeIndex).toBe(2);

        document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Home' }));
        await Promise.resolve();
        expect(st.activeIndex).toBe(0);
    });

    it('supports extension lifecycle hooks including async onBeforeShow cancellation', async () => {
        const el = createTabDOM();
        const hooks = {
            onInstall: vi.fn(),
            onInit: vi.fn(),
            onLoad: vi.fn(),
            onAfterShow: vi.fn(),
            onDestroy: vi.fn(),
        };

        let allowNav = true;
        const ext: TabExtension = {
            name: 'test-ext',
            ...hooks,
            async onBeforeShow() {
                return allowNav;
            },
        };

        const st = new SmartTab(el).extend(ext);
        expect(hooks.onInstall).toHaveBeenCalledTimes(1);

        await flushRAF();
        expect(hooks.onLoad).toHaveBeenCalledTimes(1);
        expect(hooks.onAfterShow).toHaveBeenCalledTimes(1);

        allowNav = false;
        st.goTo(2);
        await Promise.resolve();
        await Promise.resolve();
        expect(st.activeIndex).toBe(0);

        allowNav = true;
        st.goTo(2);
        await Promise.resolve();
        await Promise.resolve();
        expect(st.activeIndex).toBe(2);

        st.destroy();
        expect(hooks.onDestroy).toHaveBeenCalledTimes(1);
    });

    it('supports custom transition registration via registerTransition', async () => {
        const el = createTabDOM();
        const customFn = vi.fn((next, current, _dir, _st, done) => {
            if (current) current.style.display = 'none';
            next.style.display = 'block';
            done();
        });

        registerTransition('myCustom', customFn);
        const st = new SmartTab(el, { transition: { effect: 'myCustom' } });
        await flushRAF();

        expect(customFn).toHaveBeenCalled();
        st.goTo(1);
        await Promise.resolve();
        expect(st.activeIndex).toBe(1);
    });

    it('expands vertical panel container height to at least nav height when side-by-side', async () => {
        const el = createTabDOM();
        const nav = el.querySelector('.st-nav') as HTMLElement;
        const panels = el.querySelector('.st-panels') as HTMLElement;
        const firstPanel = el.querySelector('.st-panel') as HTMLElement;

        Object.defineProperty(nav, 'offsetHeight', { configurable: true, get: () => 280 });
        firstPanel.style.height = '140px';

        const origGetComputedStyle = window.getComputedStyle;
        const styleSpy = vi.spyOn(window, 'getComputedStyle').mockImplementation((target: Element) => {
            const base = origGetComputedStyle(target);
            if (target === panels) {
                return {
                    ...base,
                    paddingTop: '0px',
                    paddingBottom: '0px',
                    gridColumnStart: '2',
                } as CSSStyleDeclaration;
            }
            if (target === firstPanel) {
                return { ...base, height: '140px' } as CSSStyleDeclaration;
            }
            return base;
        });

        try {
            const st = new SmartTab(el, { layout: 'vertical' });
            await flushRAF();
            expect(panels.style.height).toBe('280px');

            // When stacked (mobile grid-column: 1), use panel height instead of nav height
            styleSpy.mockImplementation((target: Element) => {
                const base = origGetComputedStyle(target);
                if (target === panels) {
                    return {
                        ...base,
                        paddingTop: '0px',
                        paddingBottom: '0px',
                        gridColumnStart: '1',
                    } as CSSStyleDeclaration;
                }
                if (target === firstPanel) {
                    return { ...base, height: '140px' } as CSSStyleDeclaration;
                }
                return base;
            });

            st.updateHeight();
            expect(panels.style.height).toBe('140px');
        } finally {
            styleSpy.mockRestore();
        }
    });

    it('sets data-st-offset for deck theme, supports clicking peeking cards, and cleans up on theme switch/destroy', async () => {
        const el = createTabDOM(4);
        const panels = Array.from(el.querySelectorAll('.st-panel')) as HTMLElement[];
        const st = new SmartTab(el, {
            theme: 'deck',
            initialTab: 1,
            transition: { effect: 'paging', speed: 0 },
        });
        await flushRAF();

        expect(el.classList.contains('st-theme-deck')).toBe(true);
        expect(panels.map(p => p.getAttribute('data-st-offset'))).toEqual(['-1', '0', '1', '2']);
        expect(st.container.style.getPropertyValue('--st-paging-speed')).toBe('0ms');

        // Clicking a peeking card switches to that tab
        panels[2].click();
        await flushMicrotasks();
        expect(st.activeIndex).toBe(2);
        expect(panels.map(p => p.getAttribute('data-st-offset'))).toEqual(['-2', '-1', '0', '1']);

        // Switching away from deck clears deck attributes
        st.setOptions({ theme: 'basic' });
        await flushMicrotasks();
        expect(panels.every(p => !p.hasAttribute('data-st-offset'))).toBe(true);

        // Switching back to deck restores them and destroy cleans up
        st.setOptions({ theme: 'deck' });
        await flushMicrotasks();
        expect(panels[2].getAttribute('data-st-offset')).toBe('0');
        st.destroy();
        expect(panels.every(p => !p.hasAttribute('data-st-offset'))).toBe(true);
    });

    it('supports paging transition on non-deck themes', async () => {
        const el = createTabDOM(3);
        const st = new SmartTab(el, {
            theme: 'basic',
            transition: { effect: 'paging', speed: 0 },
        });
        await flushRAF();

        expect(st.activeIndex).toBe(0);
        st.next();
        await flushMicrotasks();
        expect(st.activeIndex).toBe(1);
        expect(st.tab(1).page.style.display).toBe('block');
        expect(st.tab(0).page.style.display).toBe('none');
    });

    it('cleans up classes, attributes, and listeners on destroy()', async () => {
        const el = createTabDOM();
        const st = new SmartTab(el);
        await flushRAF();

        st.destroy();

        expect(el.classList.contains('st')).toBe(false);
        expect(el.classList.contains('st-theme-basic')).toBe(false);
        expect(el.classList.contains('st-layout-horizontal')).toBe(false);
        expect(el.classList.contains('st-justified')).toBe(false);
        expect(el.hasAttribute('data-color-scheme')).toBe(false);
        expect(st.tab(0).element.classList.contains('active')).toBe(false);
        expect(st.tab(0).element.hasAttribute('aria-selected')).toBe(false);
    });
});
