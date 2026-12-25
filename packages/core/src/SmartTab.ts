import {
    TabOptions, TabInterface, TabDirection, TabPosition,
    ContentDirection, TabEventArgs, LeaveTabEventArgs, TabInfo, TransitionHandler, TabEntry,
    TabExtension, TabEvents, EventCallback, TabLoader
} from './types';
import { transitions } from './transitions';
import {
    addClass, removeClass, hideElement,
    getAttribute, setAttribute,
    getFirstDescendant, getAllDescendants,
    getElementHeight, setElementHeight
} from './util';
import { EventEmitter } from './EventEmitter';
import { EventBinder } from './EventBinder';
import { NavScroll } from './NavScroll';
import { ExtensionRegistry } from './ExtensionRegistry';
import { TabStateManager } from './TabStateManager';
import { OptionsParser } from './OptionsParser';
import { TabNavigator } from './TabNavigator';
import { TabItem } from './TabItem';
import { TabItemCollection } from './TabItemCollection';
import { STYLES, DATA_ATTRIBUTES, EVENTS, TAB_DIRECTION, TAB_POSITION, CONTENT_DIRECTION, LAYOUT } from './constants';

export class SmartTab implements TabInterface {
    private _options: TabOptions;
    public readonly main: HTMLElement;
    public container!: HTMLElement;
    protected nav!: HTMLElement;
    public tabItems!: TabEntry[];
    private contentDirection!: ContentDirection;
    private isInitialized: boolean = false;
    private _activeIndex: number = -1;
    private touchStartX: number = 0;
    private touchStartY: number = 0;
    private autoProgressTimer: ReturnType<typeof setInterval> | null = null;

    // ─── Modules ─────────────────────────────────────────────────────────────
    private readonly emitter: EventEmitter;
    private readonly binder: EventBinder;
    private readonly registry: ExtensionRegistry;
    private navScroll!: NavScroll;
    private stateManager!: TabStateManager;
    private navigator!: TabNavigator;
    private navButtons!: { prev: HTMLElement[]; next: HTMLElement[] };

    // ─── Instance tracking ───────────────────────────────────────────────────
    private static _instanceCounter: number = 0;
    public readonly id: string;

    constructor(element: HTMLElement | string, options?: Partial<TabOptions>) {
        const el = typeof element === 'string'
            ? document.querySelector(element) as HTMLElement
            : element;

        if (!el) {
            throw new Error(`SmartTab: Element not found: ${element}`);
        }

        this.main = el;
        this._options = OptionsParser.parse(this.main, options);
        this.id = this._generateTabId();
        this.main.dataset.stId = this.id;

        this.emitter = new EventEmitter(this.main);
        this.binder = new EventBinder();
        this.registry = new ExtensionRegistry();

        this.setup();
        this.init();

        requestAnimationFrame(() => {
            this.load();
        });
    }

    private setup(): void {
        // Content container
        const container = getFirstDescendant(`.${STYLES.CONTENT.CONTAINER}`, this.main);
        if (!container) throw new Error('SmartTab: Content container not found');
        this.container = container;

        // Navigation bar element
        const nav = getFirstDescendant(`.${STYLES.NAVIGATION.CONTAINER}`, this.main);
        if (!nav) throw new Error('SmartTab: Navigation element not found');
        this.nav = nav;
        this.navScroll = new NavScroll(this.nav, () => this._options.layout, () => this.tabItems);

        // Tab anchor elements paired with their controlled panels (via aria-controls, href hash, or index)
        const tabAnchors = getAllDescendants(`.${STYLES.NAVIGATION.ITEM}`, this.nav);
        this.tabItems = tabAnchors.map((tab, idx) => {
            const panelId = tab.getAttribute('aria-controls')
                ?? (tab.getAttribute('href')?.startsWith('#') ? tab.getAttribute('href')!.slice(1) : null);
            const escapedSelector = panelId
                ? (typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
                    ? `#${CSS.escape(panelId)}`
                    : `[id="${panelId.replace(/"/g, '\\"')}"]`)
                : null;
            const page = (escapedSelector
                ? (this.container.querySelector(escapedSelector) as HTMLElement | null)
                : null)
                ?? (this.container.children[idx] as HTMLElement);
            return { tab, page };
        });

        // Cache nav button elements
        this.navButtons = {
            prev: getAllDescendants(`.${STYLES.BUTTONS.PREVIOUS}`, this.main),
            next: getAllDescendants(`.${STYLES.BUTTONS.NEXT}`, this.main),
        };

        // Tab state manager
        this.stateManager = new TabStateManager(this.tabItems);

        // Tab navigator
        this.navigator = new TabNavigator(
            () => this.tabItems,
            () => this._activeIndex
        );

        // Direction, RTL/LTR
        this.contentDirection = (this.main.getAttribute('dir') ||
            document.documentElement.getAttribute('dir') || CONTENT_DIRECTION.LEFT_TO_RIGHT) as ContentDirection;

        // Initial state
        this._activeIndex = -1;
        this.isInitialized = false;
    }

    private _generateTabId(): string {
        return `st-${Date.now()}-${++SmartTab._instanceCounter}`;
    }

    private init(): void {
        this.resetDataAttributes();
        this.setElements();
        this.setColorScheme();
        this.setNav();

        if (this.isInitialized === true) return;

        this.setEvents();

        this.emitter.emit(EVENTS.INITIALIZED, {
            tab: this,
        });

        this.isInitialized = true;

        this.registry.runSync('onInit', this);
    }

    private load(targetTab?: number): void {
        // Hide all pages
        this.tabItems.forEach(({ page }) => {
            if (page) hideElement(page);
        });

        // Reset index
        this._activeIndex = -1;

        // Get initial tab
        const idx = targetTab ?? this.getInitialTab();

        // Show the initial tab
        this.showTab(idx);

        // Start auto-progress if enabled
        this.restartAutoProgress();

        // Trigger loaded event
        this.emitter.emit(EVENTS.LOADED, {
            tab: this,
        });

        // Fire onLoad hook on all extensions
        this.registry.runSync('onLoad', this);
    }

    private resetDataAttributes(): void {
        setAttribute(this.main, DATA_ATTRIBUTES.COLOR_SCHEME, this._options.colorScheme);
        setAttribute(this.main, DATA_ATTRIBUTES.THEME, this._options.theme);
        setAttribute(this.main, DATA_ATTRIBUTES.LAYOUT, this._options.layout);
        setAttribute(this.main, DATA_ATTRIBUTES.JUSTIFIED, String(this._options.justified));
        setAttribute(this.main, DATA_ATTRIBUTES.TRANSITION, this._options.transition.effect);
        setAttribute(this.main, DATA_ATTRIBUTES.COLOR, this._options.color);
    }

    private getInitialTab(): number {
        let hashIndex: number | null = null;
        if (this._options.behavior.useUrlHash) {
            const hash = window.location.hash;
            hashIndex = hash ? this.getTabByAnchor(hash) : null;
        }

        const initialIndex = hashIndex ?? this._options.initialTab;
        if (this.navigator.isShowable(initialIndex)) {
            return initialIndex;
        }

        return this.navigator.nextShowable(initialIndex - 1, TAB_DIRECTION.FORWARD)
            ?? this.navigator.nextShowable(-1, TAB_DIRECTION.FORWARD)
            ?? 0;
    }

    private setElements(): void {
        Array.from(this.main.classList).forEach(cls => {
            if (cls.startsWith(STYLES.THEME_PREFIX) || cls.startsWith(STYLES.LAYOUT_PREFIX)) {
                this.main.classList.remove(cls);
            }
        });
        addClass(
            `${STYLES.BASE} ${STYLES.THEME_PREFIX}${this._options.theme} ${STYLES.LAYOUT_PREFIX}${this._options.layout}`,
            this.main
        );
        if (this._options.justified) {
            addClass(STYLES.JUSTIFIED, this.main);
        } else {
            removeClass(STYLES.JUSTIFIED, this.main);
        }
    }

    private setColorScheme(): void {
        const mode = this._options.colorScheme;

        this.main.removeAttribute(DATA_ATTRIBUTES.COLOR_SCHEME);

        if (mode === 'none') {
            return;
        }

        if (mode === 'dark') {
            setAttribute(this.main, DATA_ATTRIBUTES.COLOR_SCHEME, 'dark');
        } else if (mode === 'light') {
            setAttribute(this.main, DATA_ATTRIBUTES.COLOR_SCHEME, 'light');
        } else if (mode === 'auto') {
            const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            setAttribute(this.main, DATA_ATTRIBUTES.COLOR_SCHEME, prefersDark ? 'dark' : 'light');

            if (window.matchMedia) {
                const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
                const handleChange = (e: MediaQueryListEvent) => {
                    if (this._options.colorScheme === 'auto') {
                        setAttribute(this.main, DATA_ATTRIBUTES.COLOR_SCHEME, e.matches ? 'dark' : 'light');
                    }
                };
                this.binder.bind(mediaQuery, 'change', handleChange as EventListener);
            }
        }
    }

    private setNav(): void {
        this.stateManager.reset(this._options);
        this.navScroll.create();
    }

    private setEvents(): void {
        // Tab anchor click
        this.tabItems.forEach(({ tab }, idx) => {
            const handler = (e: Event) => {
                e.preventDefault();
                if (this.navigator.isShowable(idx)) {
                    this.showTab(idx);
                }
            };
            this.binder.bind(tab, EVENTS.CLICK, handler);
        });

        // Next / Prev / First / Last / Reset / Scroll buttons (event delegation on main)
        const mainClickHandler = (e: Event) => {
            const target = e.target as HTMLElement;

            if (target.classList.contains(STYLES.BUTTONS.NEXT)) {
                e.preventDefault();
                this.navigate(TAB_DIRECTION.FORWARD);
            } else if (target.classList.contains(STYLES.BUTTONS.PREVIOUS)) {
                e.preventDefault();
                this.navigate(TAB_DIRECTION.BACKWARD);
            } else if (target.classList.contains(STYLES.BUTTONS.FIRST)) {
                e.preventDefault();
                this.first();
            } else if (target.classList.contains(STYLES.BUTTONS.LAST)) {
                e.preventDefault();
                this.last();
            } else if (target.classList.contains(STYLES.BUTTONS.RESET)) {
                e.preventDefault();
                this.reset();
            } else if (target.classList.contains(STYLES.BUTTONS.SCROLL)) {
                e.preventDefault();
                if (e.target && e.target instanceof HTMLElement) {
                    this.navScroll.scroll(e.target.dataset.scrollAction as 'prev' | 'next');
                }
            } else if (this._options.theme === 'deck') {
                const panel = target.closest?.(`.${STYLES.CONTENT.PANEL}`) as HTMLElement | null;
                if (panel && this.container.contains(panel)) {
                    const idx = this.tabItems.findIndex(item => item.page === panel);
                    if (idx !== -1 && idx !== this._activeIndex && this.navigator.isShowable(idx)) {
                        e.preventDefault();
                        this.showTab(idx);
                    }
                }
            }
        };
        this.binder.bind(this.main, EVENTS.CLICK, mainClickHandler);

        // Auto-progress pause/resume on focus/hover
        const pauseHandler = () => {
            if (this._options.autoProgress.enabled && this._options.autoProgress.stopOnFocus) {
                this.stopAutoProgress();
            }
        };
        const resumeHandler = () => {
            if (this._options.autoProgress.enabled && this._options.autoProgress.stopOnFocus) {
                this.startAutoProgress();
            }
        };
        this.binder.bind(this.main, EVENTS.MOUSEENTER, pauseHandler);
        this.binder.bind(this.main, EVENTS.MOUSELEAVE, resumeHandler);
        this.binder.bind(this.main, EVENTS.FOCUSIN, pauseHandler);
        this.binder.bind(this.main, EVENTS.FOCUSOUT, resumeHandler);

        // Scroll end check on nav
        const scrollEndHandler = () => this.navScroll.check();
        this.binder.bind(this.nav, EVENTS.SCROLLEND, scrollEndHandler);

        // Redirect vertical wheel scroll to horizontal on nav
        const wheelHandler = (e: WheelEvent) => {
            if (this.nav.scrollWidth <= this.nav.clientWidth) return;
            if (e.deltaY === 0) return;
            e.preventDefault();
            this.nav.scrollLeft += e.deltaY;
        };
        this.binder.bind(this.nav, EVENTS.WHEEL, wheelHandler as EventListener, { passive: false });

        // Keyboard navigation
        const keyupHandler = (e: Event) => {
            if (!this._options.keyboardNavigation.enabled) return;
            if (!(e instanceof KeyboardEvent)) return;

            // Ignore key events when focus is inside an input/textarea/select
            const tag = (e.target as HTMLElement)?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            const keys = this._options.keyboardNavigation.keys;
            if (keys.left.includes(e.key) || keys.left.includes(String(e.which))) {
                this.navigate(TAB_DIRECTION.BACKWARD);
            } else if (keys.right.includes(e.key) || keys.right.includes(String(e.which))) {
                this.navigate(TAB_DIRECTION.FORWARD);
            } else if (keys.home.includes(e.key) || keys.home.includes(String(e.which))) {
                this.first();
            } else if (keys.end.includes(e.key) || keys.end.includes(String(e.which))) {
                this.last();
            }
        };
        this.binder.bind(document, EVENTS.KEYUP, keyupHandler);

        // Browser back/forward
        const hashChangeHandler = () => {
            if (!this._options.behavior.useUrlHash || !this._options.behavior.supportBrowserHistory) {
                return;
            }
            const idx = this.getURLHashIndex();
            if (idx !== null && this.navigator.isShowable(idx)) {
                this.showTab(idx);
            }
        };
        this.binder.bind(window, EVENTS.HASHCHANGE, hashChangeHandler);

        // Fix height on window resize
        const resizeHandler = () => {
            if (!this._options.behavior.autoHeight) return;
            if (this._activeIndex >= 0 && this.tabItems[this._activeIndex]) {
                this.recalculateHeight(this._activeIndex);
            }
        };
        this.binder.bind(window, EVENTS.RESIZE, resizeHandler);

        // Swipe navigation on touch
        const touchStartHandler = (e: Event) => {
            const touch = (e as TouchEvent).touches[0];
            this.touchStartX = touch.clientX;
            this.touchStartY = touch.clientY;
        };
        this.binder.bind(this.container, EVENTS.TOUCHSTART, touchStartHandler);

        const touchEndHandler = (e: Event) => {
            if (!this._options.swipeNavigation.enabled) return;
            const touch = (e as TouchEvent).changedTouches[0];
            const deltaX = touch.clientX - this.touchStartX;
            const deltaY = touch.clientY - this.touchStartY;
            if (Math.abs(deltaX) < Math.abs(deltaY)) return;
            const { threshold } = this._options.swipeNavigation;
            if (deltaX < -threshold) {
                this.navigate(TAB_DIRECTION.FORWARD);
            } else if (deltaX > threshold) {
                this.navigate(TAB_DIRECTION.BACKWARD);
            }
        };
        this.binder.bind(this.container, EVENTS.TOUCHEND, touchEndHandler);
    }

    private setAnchor(tabIdx: number): void {
        this.stateManager.setAnchor(tabIdx, this._activeIndex);
        this.updateDeckOffsets(tabIdx);
    }

    private updateDeckOffsets(activeIdx: number): void {
        if (this._options.theme !== 'deck') {
            this.tabItems.forEach(({ page }) => {
                if (page) {
                    page.removeAttribute('data-st-offset');
                    page.removeAttribute('data-st-hidden');
                }
            });
            return;
        }

        const visibleEntries = this.tabItems.filter(({ tab }) => !tab.classList.contains(STYLES.STATES.HIDDEN));
        const activeTab = this.tabItems[activeIdx]?.tab;
        const activePos = activeTab ? visibleEntries.findIndex(({ tab }) => tab === activeTab) : -1;

        this.tabItems.forEach(({ tab, page }) => {
            if (!page) return;
            if (tab.classList.contains(STYLES.STATES.HIDDEN)) {
                page.setAttribute('data-st-hidden', 'true');
                page.removeAttribute('data-st-offset');
                return;
            }
            page.removeAttribute('data-st-hidden');
            const pos = visibleEntries.findIndex(e => e.tab === tab);
            const offset = activePos >= 0 ? pos - activePos : pos;
            page.setAttribute('data-st-offset', String(offset));
        });
    }

    private setButtons(tabPosition: TabPosition): void {
        this.navButtons.prev.forEach(btn => {
            if (tabPosition === TAB_POSITION.FIRST) setAttribute(btn, 'disabled', 'disabled');
            else btn.removeAttribute('disabled');
        });
        this.navButtons.next.forEach(btn => {
            if (tabPosition === TAB_POSITION.LAST) setAttribute(btn, 'disabled', 'disabled');
            else btn.removeAttribute('disabled');
        });
    }

    private async showTab(tabIdx: number, force: boolean = false): Promise<void> {
        if (tabIdx === -1 || tabIdx === null) return;
        if (tabIdx === this._activeIndex) return;
        const selItem = this.tabItems[tabIdx];
        if (!selItem) return;
        if (!force && !this.navigator.isEnabled(selItem.tab)) return;

        const tabDirection = this.navigator.getDirection(tabIdx);

        // Run onBeforeShow hooks — any extension can cancel by returning false
        const allowed = await this.registry.runBeforeShow(this, {
            tabIdx,
            activeIndex: this._activeIndex,
            direction: tabDirection,
        });
        if (!allowed) return;

        if (this._activeIndex !== -1) {
            const leaveArgs: LeaveTabEventArgs = {
                tabIndex: this._activeIndex,
                nextTabIndex: tabIdx,
                tabElement: this.tabItems[this._activeIndex]?.tab ?? null,
                tabDirection,
                tabPosition: this.navigator.getPosition(this._activeIndex),
            };
            if (!this.emitter.emit(EVENTS.LEAVETAB, leaveArgs, { cancelable: true })) return;
        }

        const prevIdx = this._activeIndex;

        // Load content if contentLoader is set
        this.loadContent(tabIdx, () => {
            const { tab: selTab, page: selPage } = this.tabItems[tabIdx];

            // Update URL hash
            if (this._options.behavior.useUrlHash && this._options.behavior.supportBrowserHistory) {
                const hash = this.getAnchorHash(selTab);
                if (hash) this.setURLHash(hash);
            }

            // Update anchor classes
            this.setAnchor(tabIdx);

            // Scroll tab into view
            if (this._options.scrollToView) {
                this.navScroll.scrollToTab(tabIdx);
            }

            // Get current page
            const curPage = this.tabItems[this._activeIndex]?.page ?? null;

            // Perform transition
            const transition: TransitionHandler = transitions[this._options.transition.effect]
                || transitions['default'];

            transition(selPage, curPage, tabDirection, this, () => {
                // Fix height
                if (this._options.behavior.autoHeight) {
                    this.recalculateHeight(tabIdx);
                } else {
                    setElementHeight(this.container, 'auto');
                }

                // Trigger showTab event
                const tabArgs: TabEventArgs = {
                    tabIndex: tabIdx,
                    tabElement: selTab,
                    tabDirection,
                    tabPosition: this.navigator.getPosition(tabIdx),
                };
                this.emitter.emit(EVENTS.SHOWTAB, tabArgs);

                // Trigger tabChanged event
                this.emitter.emit(EVENTS.TABCHANGED, {
                    currentTab: tabIdx,
                    previousTab: prevIdx,
                });

                // Fire onAfterShow hooks
                this.registry.runSync('onAfterShow', this, { tabIdx, direction: tabDirection });
            });

            // Update active index
            this._activeIndex = tabIdx;
            // Update buttons
            const tabPosition = this.navigator.getPosition(tabIdx);
            this.setButtons(tabPosition);
        });
    }

    private loadContent(idx: number, callback: () => void): void {
        if (!this._options.contentLoader || typeof this._options.contentLoader !== 'function') {
            callback();
            return;
        }

        const selItem = this.tabItems[idx];
        if (!selItem) { callback(); return; }
        const { tab: selTab, page: selPage } = selItem;

        const tabDirection = this.navigator.getDirection(idx);
        const tabPosition = this.navigator.getPosition(idx);

        this._options.contentLoader(idx, tabDirection, tabPosition, selTab, (content) => {
            if (content) {
                if (typeof content === 'string') {
                    selPage.innerHTML = content;
                } else {
                    selPage.innerHTML = '';
                    selPage.appendChild(content as Node);
                }
            }
            callback();
        });
    }

    private navigate(direction: TabDirection, wrap: boolean = false): void {
        let tabIndex = this.navigator.nextShowable(this._activeIndex, direction);
        if (tabIndex === null && wrap) {
            tabIndex = direction === TAB_DIRECTION.FORWARD
                ? this.navigator.nextShowable(-1, TAB_DIRECTION.FORWARD)
                : this.navigator.nextShowable(this.tabItems.length, TAB_DIRECTION.BACKWARD);
        }
        if (tabIndex !== null) this.showTab(tabIndex);
    }

    private getAnchorHash(tabEl: HTMLElement): string | null {
        const href = getAttribute(tabEl, 'href');
        if (href && href.startsWith('#')) return href;
        const ariaControls = getAttribute(tabEl, 'aria-controls');
        if (ariaControls) return `#${ariaControls}`;
        return href;
    }

    private getTabByAnchor(hash: string): number | null {
        for (let i = 0; i < this.tabItems.length; i++) {
            const tabEl = this.tabItems[i].tab;
            if (getAttribute(tabEl, 'href') === hash) return i;
            if (`#${getAttribute(tabEl, 'aria-controls')}` === hash) return i;
        }
        return null;
    }

    private getURLHashIndex(): number | null {
        const hash = window.location.hash;
        return hash ? this.getTabByAnchor(hash) : null;
    }

    private setURLHash(hash: string): void {
        if (window.history && window.history.pushState) {
            window.history.pushState(null, '', hash);
        } else {
            window.location.hash = hash;
        }
    }

    private recalculateHeight(tabIdx: number): void {
        const page = this.tabItems[tabIdx]?.page;
        if (!page) return;
        const h = getElementHeight(page);
        if (!h || h === 'auto' || h === '0px') {
            setElementHeight(this.container, 'auto');
            return;
        }
        const containerStyle = window.getComputedStyle(this.container);
        const paddingTop = parseFloat(containerStyle.paddingTop) || 0;
        const paddingBottom = parseFloat(containerStyle.paddingBottom) || 0;
        let totalHeight = parseFloat(h) + paddingTop + paddingBottom;

        if (this._options.layout === LAYOUT.VERTICAL) {
            const isStacked = containerStyle.gridColumnStart === '1'
                || (typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 640px)').matches);
            if (!isStacked) {
                const navHeight = this.nav.offsetHeight;
                if (navHeight > totalHeight) {
                    totalHeight = navHeight;
                }
            }
        }

        setElementHeight(this.container, `${totalHeight}px`);
    }

    // ─── Auto Progress ───────────────────────────────────────────────────────

    /** Start auto tab progression if `options.autoProgress.enabled` is true. */
    public startAutoProgress(): void {
        if (this._options.autoProgress.enabled && !this.autoProgressTimer) {
            this.autoProgressTimer = setInterval(() => {
                this.navigate(TAB_DIRECTION.FORWARD, this._options.autoProgress.loop);
            }, this._options.autoProgress.interval);
        }
    }

    /** Stop auto tab progression timer. */
    public stopAutoProgress(): void {
        if (this.autoProgressTimer) {
            clearInterval(this.autoProgressTimer);
            this.autoProgressTimer = null;
        }
    }

    private restartAutoProgress(): void {
        this.stopAutoProgress();
        this.startAutoProgress();
    }

    // ─── Extension System ────────────────────────────────────────────────────

    /**
     * Register one or more extensions. Safe to call before or after init().
     * Returns `this` for fluent chaining.
     */
    public extend(...exts: TabExtension[]): this {
        this.registry.register(this, ...exts);
        return this;
    }

    // ─── Public Getters ──────────────────────────────────────────────────────

    /** Index of the active tab */
    get activeIndex(): number {
        return this._activeIndex >= 0 ? this._activeIndex : 0;
    }

    /** Total number of tabs */
    get tabLength(): number {
        return this.tabItems.length;
    }

    /** The currently active tab as a `TabItem` object. */
    get activeTab(): TabItem {
        const idx = this._activeIndex >= 0 ? this._activeIndex : 0;
        return this.tab(idx);
    }

    /** `true` if there is a showable tab after the current one. */
    get canGoNext(): boolean {
        return this.navigator.nextShowable(this._activeIndex, TAB_DIRECTION.FORWARD) !== null;
    }

    /** `true` if there is a showable tab before the current one. */
    get canGoPrev(): boolean {
        return this.navigator.nextShowable(this._activeIndex, TAB_DIRECTION.BACKWARD) !== null;
    }

    /** Configuration */
    get options(): Readonly<TabOptions> {
        return this._options;
    }

    get width(): number {
        return this.main.offsetWidth;
    }

    get height(): number {
        return this.main.offsetHeight;
    }

    /** Returns an aggregated snapshot of SmartTab's current runtime state. */
    get info(): TabInfo {
        return {
            tabInfo: {
                currentTab: this._activeIndex >= 0 ? this._activeIndex : 0,
                totalTabs: this.tabItems.length,
            },
            contentDirection: this.contentDirection || CONTENT_DIRECTION.LEFT_TO_RIGHT,
            layout: this._options.layout,
            colorScheme: this._options.colorScheme,
            width: this.main.offsetWidth,
            height: this.main.offsetHeight,
        };
    }

    /**
     * Controls the loading overlay.
     *
     * @example
     * smartTab.loader.show();
     * smartTab.loader.hide();
     */
    get loader(): TabLoader {
        return {
            show: () => addClass(STYLES.LOADER, this.main),
            hide: () => removeClass(STYLES.LOADER, this.main),
        };
    }

    // ─── Tab Fluent API ──────────────────────────────────────────────────────

    /**
     * Return a `TabItem` wrapper for the tab at the given index.
     * @example smartTab.tab(2).disable();
     */
    public tab(index: number): TabItem {
        const item = this.tabItems[index];
        if (!item) throw new Error(`SmartTab: Tab index ${index} is out of range (0–${this.tabItems.length - 1}).`);
        return new TabItem(index, item, () => this._activeIndex);
    }

    /**
     * Return a `TabItemCollection` for the given indices.
     * When called with no arguments, wraps **all** tabs.
     * @example smartTab.tabs([1, 2, 3]).disable();
     * @example smartTab.tabs().reset();
     */
    public tabs(indexes?: number[]): TabItemCollection {
        const items = indexes
            ? indexes.map(i => this.tab(i))
            : this.tabItems.map((_, i) => this.tab(i));
        return new TabItemCollection(items);
    }

    // ─── Navigation Methods ──────────────────────────────────────────────────

    public next(): void {
        this.navigate(TAB_DIRECTION.FORWARD);
    }

    public prev(): void {
        this.navigate(TAB_DIRECTION.BACKWARD);
    }

    public first(): void {
        const firstIdx = this.navigator.nextShowable(-1, TAB_DIRECTION.FORWARD);
        if (firstIdx !== null) this.showTab(firstIdx);
    }

    public last(): void {
        const lastIdx = this.navigator.nextShowable(this.tabItems.length, TAB_DIRECTION.BACKWARD);
        if (lastIdx !== null) this.showTab(lastIdx);
    }

    public goTo(tabIndex: number, options?: { force?: boolean }): void {
        const { force = false } = options || {};
        if (!force && !this.navigator.isShowable(tabIndex)) return;
        this.showTab(tabIndex, force);
    }

    public reset(): void {
        const { ACTIVE, ERROR, WARNING } = STYLES.STATES;
        this.tabItems.forEach(({ tab }) => removeClass(`${ACTIVE} ${ERROR} ${WARNING}`, tab));

        if (this._options.behavior.useUrlHash && this._options.behavior.supportBrowserHistory) {
            this.setURLHash('#');
        }

        this.init();
        this.load();
    }

    public setOptions(options: Partial<TabOptions>): void {
        const currentTab = this._activeIndex;
        this._options = OptionsParser.parse(this.main, { ...this._options, ...options }, false);
        this.stopAutoProgress();
        this.init();
        this.load(currentTab >= 0 ? currentTab : undefined);
    }

    public getOptions(): TabOptions {
        return this._options;
    }

    public updateHeight(): void {
        if (this._options.behavior.autoHeight) {
            this.recalculateHeight(this._activeIndex);
        } else {
            setElementHeight(this.container, 'auto');
        }
    }

    // ─── Event Methods ───────────────────────────────────────────────────────

    public on<K extends keyof TabEvents>(
        eventName: K,
        callback: EventCallback<TabEvents[K]>
    ): this {
        this.emitter.on(eventName, callback);
        return this;
    }

    public off<K extends keyof TabEvents>(
        eventName: K,
        callback?: EventCallback<TabEvents[K]>
    ): this {
        this.emitter.off(eventName, callback);
        return this;
    }

    public once<K extends keyof TabEvents>(
        eventName: K,
        callback: EventCallback<TabEvents[K]>
    ): this {
        this.emitter.once(eventName, callback);
        return this;
    }

    /**
     * Destroy SmartTab and remove all event listeners, timers, and styles.
     */
    public destroy(): void {
        this.stopAutoProgress();

        // Notify extensions before teardown
        this.registry.runSync('onDestroy', this);
        this.registry.clear();

        // Remove all tracked DOM event listeners
        this.binder.unbindAll();

        // Clear internal event listener registry
        this.emitter.clear();

        // Remove injected scroll-button elements from the nav bar
        this.navScroll.destroy();

        // Restore all tab and page elements to their initial visual state
        this.tabItems.forEach(({ tab, page }) => {
            removeClass(
                [
                    STYLES.STATES.ACTIVE, STYLES.STATES.DEFAULT,
                    STYLES.STATES.DISABLED, STYLES.STATES.ERROR,
                    STYLES.STATES.WARNING, STYLES.STATES.HIDDEN,
                ].join(' '),
                tab
            );
            tab.removeAttribute('aria-selected');
            if (page) {
                page.style.removeProperty('display');
                page.style.removeProperty('height');
                page.removeAttribute('data-st-offset');
                page.removeAttribute('data-st-hidden');
            }
        });

        // Remove CSS classes and attributes from the main element
        Array.from(this.main.classList)
            .filter(cls =>
                cls.startsWith(STYLES.THEME_PREFIX) ||
                cls.startsWith(STYLES.LAYOUT_PREFIX) ||
                cls === STYLES.BASE ||
                cls === STYLES.JUSTIFIED ||
                cls === STYLES.LOADER
            )
            .forEach(cls => this.main.classList.remove(cls));
        this.main.removeAttribute(DATA_ATTRIBUTES.COLOR_SCHEME);

        // Reset container inline height
        this.container.style.removeProperty('height');

        // Reset internal state flags
        this._activeIndex = -1;
        this.isInitialized = false;
    }
}
