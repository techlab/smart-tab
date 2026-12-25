// Types for SmartTab

import type { SmartTab } from './SmartTab';

export type ContentDirection = 'ltr' | 'rtl';
export type ColorScheme = 'auto' | 'dark' | 'light' | 'none';
export type TabLayout = 'horizontal' | 'vertical';
export type TabColor = 'default' | 'ocean' | 'forest' | 'violet' | 'crimson' | 'amber' | 'indigo' | 'slate' | 'teal' | 'purple' | 'green' | string;
export type TabDirection = 'forward' | 'backward' | 'none';
export type TabPosition = 'first' | 'middle' | 'last';
export type TabState =
    | 'default'    // Default initial state
    | 'active'     // Current tab
    | 'disabled'   // Not allowed to visit
    | 'hidden'     // Conditionally not shown
    | 'error'      // Error indicator
    | 'warning';   // Warning indicator

// Types for the tab options
export interface TabOptions {
    initialTab: number;
    theme: string;
    colorScheme: ColorScheme;
    layout: TabLayout;
    justified: boolean;
    color: TabColor;
    behavior: Behavior;
    transition: Transition;
    autoProgress: AutoProgress;
    keyboardNavigation: KeyboardNavigation;
    tabStates: {
        disabled: number[];
        hidden: number[];
        error: number[];
        warning: number[];
    };
    swipeNavigation: SwipeNavigation;
    scrollToView: boolean;
    contentLoader: ContentLoader | null;
}

export interface Behavior {
    autoHeight: boolean;
    useUrlHash: boolean;
    supportBrowserHistory: boolean;
}

export interface Transition {
    effect: 'default' | 'none' | 'fade' | 'slideHorizontal' | 'slideVertical' | 'slideSwing' | 'paging' | 'css' | string;
    speed: number;
    easing: string;
    css: {
        prefix: string;
        forward: {
            show: string;
            hide: string;
        };
        backward: {
            show: string;
            hide: string;
        };
    };
}

export interface AutoProgress {
    enabled: boolean;
    interval: number;
    stopOnFocus: boolean;
    loop: boolean;
}

export interface KeyboardNavigation {
    enabled: boolean;
    keys: {
        left: string[];
        right: string[];
        home: string[];
        end: string[];
    };
}

export interface SwipeNavigation {
    enabled: boolean;
    threshold: number; // Minimum px distance to trigger a swipe
}

export type ContentLoader = (
    tabIndex: number,
    tabDirection: TabDirection,
    tabPosition: TabPosition,
    tabElement: HTMLElement,
    callback: (content: string | Node) => void
) => void;

export type TransitionCallback = () => void;
export interface TransitionHandler {
    (
        next: HTMLElement,
        current: HTMLElement | null,
        tabDirection: TabDirection,
        smartTab: TabInterface,
        callback: TransitionCallback
    ): void;
}

export interface TabEntry {
    tab: HTMLElement;
    page: HTMLElement;
}

// ─── Tab Fluent API Interfaces ────────────────────────────────────────────────

/**
 * Contract for a single tab item wrapper.
 * Implemented by `TabItem`. Declared here to avoid circular imports
 * between `types.ts` ↔ `TabItem.ts`.
 */
export interface ITabItem {
    /** Zero-based index of this tab. */
    readonly index: number;
    /** The nav anchor `<a>` / `<button>` / `<div>` element. */
    readonly element: HTMLElement;
    /** The content panel element. */
    readonly page: HTMLElement;

    // ── State queries ──────────────────────────────────────────────────────
    /** Returns `true` if the given state class is applied. */
    hasState(state: TabState): boolean;
    /** Returns `true` if this is the currently active tab. */
    isActive(): boolean;
    /** Returns `true` if the tab has the `disabled` state. */
    isDisabled(): boolean;
    /** Returns `true` if the tab has the `hidden` state. */
    isHidden(): boolean;

    // ── State mutations (all return `this` for fluent chaining) ────────────
    state(s: TabState): this;
    removeState(s: TabState): this;
    /** Remove **all** state classes from this tab. */
    reset(): this;
    disable(): this;
    enable(): this;
    warning(): this;
    error(): this;
    show(): this;
    hide(): this;
}

/**
 * Contract for a collection of tab items supporting bulk operations.
 * Implemented by `TabItemCollection`.
 */
export interface ITabItemCollection {
    /** Number of tabs in the collection. */
    readonly length: number;

    // ── Bulk state mutations (all return `this` for fluent chaining) ───────
    state(s: TabState): this;
    removeState(s: TabState): this;
    /** Clear all state classes from every tab in the collection. */
    reset(): this;
    disable(): this;
    enable(): this;
    warning(): this;
    error(): this;
    show(): this;
    hide(): this;
}

/** Controls the tab component loading overlay. */
export interface TabLoader {
    /** Show the loading overlay (`st-loading` class on the root element). */
    show(): void;
    /** Hide the loading overlay. */
    hide(): void;
}

/**
 * The public API surface that extensions receive in every hook.
 * Extension packages should depend on this interface rather than
 * the concrete `SmartTab` class, keeping the dependency graph clean.
 */
export interface TabInterface {
    // ── State ────────────────────────────────────────────────────────────
    readonly options: TabOptions;
    readonly tabItems: TabEntry[];
    readonly activeIndex: number;
    /** The currently active tab as a `TabItem` object. */
    readonly activeTab: ITabItem;
    /** `true` if there is a showable tab after the current one. */
    readonly canGoNext: boolean;
    /** `true` if there is a showable tab before the current one. */
    readonly canGoPrev: boolean;

    // ── Root elements ────────────────────────────────────────────────────
    readonly main: HTMLElement;
    readonly container: HTMLElement;

    // ── Navigation ───────────────────────────────────────────────────────
    next(): void;
    prev(): void;
    first(): void;
    last(): void;
    goTo(tabIndex: number, options?: { force?: boolean }): void;
    reset(): void;

    // ── Tab fluent API ───────────────────────────────────────────────────
    /**
     * Return a `TabItem` wrapper for the tab at the given index.
     * @example smartTab.tab(2).disable();
     */
    tab(index: number): ITabItem;
    /**
     * Return a `TabItemCollection` for the given indices, or **all** tabs
     * if no indices are provided.
     * @example smartTab.tabs([1, 2, 3]).disable();
     * @example smartTab.tabs().reset();
     */
    tabs(indexes?: number[]): ITabItemCollection;

    // ── Layout ───────────────────────────────────────────────────────────
    readonly width: number;
    readonly height: number;
    updateHeight(): void;

    // ── Info ─────────────────────────────────────────────────────────────
    readonly info: TabInfo;

    // ── Loader ───────────────────────────────────────────────────────────
    /** Controls the tab loading overlay. */
    readonly loader: TabLoader;
}

export interface TabCountInfo {
    currentTab: number;
    totalTabs: number;
}

/** Aggregated snapshot of SmartTab's current runtime state. */
export interface TabInfo {
    /** Current and total tab counts. */
    tabInfo: TabCountInfo;
    /** Text flow direction of the tab content area. */
    contentDirection: ContentDirection;
    /** Active layout mode. */
    layout: TabLayout;
    /** Active color scheme. */
    colorScheme: ColorScheme;
    /** Width of the root tab element in pixels. */
    width: number;
    /** Height of the root tab element in pixels. */
    height: number;
}

export interface Transitions {
    [key: string]: TransitionHandler;
}

// ─── Extension System ─────────────────────────────────────────────────────────

/** Arguments passed to `onBeforeShow`. */
export interface ExtensionBeforeShowArgs {
    /** Index of the tab about to be shown. */
    tabIdx: number;
    /** Index of the tab that is currently active (-1 on initial load). */
    activeIndex: number;
    /** Direction of the navigation. */
    direction: TabDirection;
}

/** Arguments passed to `onAfterShow`. */
export interface ExtensionAfterShowArgs {
    /** Index of the tab that was just shown. */
    tabIdx: number;
    /** Direction of the navigation. */
    direction: TabDirection;
}

/**
 * A `TabExtension` is a plain object that hooks into the SmartTab lifecycle.
 * All hooks are optional.
 *
 * @example
 * const myExtension: TabExtension = {
 *   name: 'my-extension',
 *   onBeforeShow(smartTab, { tabIdx, direction }) {
 *     if (!canSwitch(tabIdx)) return false; // cancel navigation
 *   },
 * };
 * smartTab.extend(myExtension);
 */
export interface TabExtension {
    /** Unique identifier — used to prevent duplicate registration. */
    readonly name: string;

    /**
     * Called once immediately after the extension is registered via `extend()`.
     * Use this to set up any state your extension needs.
     */
    onInstall?(smartTab: TabInterface): void;

    /**
     * Called every time `init()` runs: on construction, after `setOptions()`, and after `reset()`.
     * Use this to re-apply DOM mutations that init() might have undone.
     */
    onInit?(smartTab: TabInterface): void;

    /**
     * Called after SmartTab finishes loading and the initial tab is shown.
     * Fires on construction and after `setOptions()` / `reset()`.
     */
    onLoad?(smartTab: TabInterface): void;

    /**
     * Called just before a tab transition begins.
     * Return `false` or `Promise<false>` to **cancel** the navigation.
     */
    onBeforeShow?(
        smartTab: TabInterface,
        args: ExtensionBeforeShowArgs
    ): Promise<boolean | void> | boolean | void;

    /**
     * Called after a tab transition completes and the new panel is visible.
     */
    onAfterShow?(
        smartTab: TabInterface,
        args: ExtensionAfterShowArgs
    ): void;

    /**
     * Called when `destroy()` is invoked on SmartTab.
     * Use this to clean up any resources your extension allocated.
     */
    onDestroy?(smartTab: TabInterface): void;
}

export interface TabEventArgs {
    tabIndex: number;
    tabElement: HTMLElement | null;
    tabDirection: TabDirection;
    tabPosition: TabPosition;
}

export interface LeaveTabEventArgs extends TabEventArgs {
    nextTabIndex: number;
}

export interface TabEvents {
    initialized: {
        tab: SmartTab;
    };

    loaded: {
        tab: SmartTab;
    };

    showTab: TabEventArgs;

    leaveTab: LeaveTabEventArgs;

    tabChanged: {
        currentTab: number;
        previousTab: number;
    };
}

export type EventCallback<T = any> = (event: CustomEvent<T>) => void;
