import { TabState, ITabItem, TabEntry } from './types';
import { addClass, removeClass, hasClass } from './util';
import { STYLES } from './constants';

/**
 * A first-class wrapper around a single tab item.
 * All mutating methods return `this` for fluent chaining.
 *
 * @example
 * smartTab.tab(2).disable();
 * smartTab.tab(3).state('error').state('warning');
 */
export class TabItem implements ITabItem {
    constructor(
        private readonly _index: number,
        private readonly _item: TabEntry,
        /** Accessor so isActive() always reflects the live SmartTab state. */
        private readonly _getActiveIndex: () => number
    ) { }

    // ── Accessors ──────────────────────────────────────────────────────────

    /** Zero-based index of this tab. */
    get index(): number {
        return this._index;
    }

    /** The nav anchor element for this tab. */
    get element(): HTMLElement {
        return this._item.tab;
    }

    /** The content panel element for this tab. */
    get page(): HTMLElement {
        return this._item.page;
    }

    // ── State queries ──────────────────────────────────────────────────────

    /** Returns `true` if the given state class is currently applied to this tab. */
    hasState(state: TabState): boolean {
        const css = this._stateToClass(state);
        return css ? hasClass(css, this._item.tab) : false;
    }

    /** Returns `true` if this is the currently active tab. */
    isActive(): boolean {
        return this._getActiveIndex() === this._index;
    }

    /** Returns `true` if the tab has the `disabled` state. */
    isDisabled(): boolean {
        return hasClass(STYLES.STATES.DISABLED, this._item.tab);
    }

    /** Returns `true` if the tab has the `hidden` state. */
    isHidden(): boolean {
        return hasClass(STYLES.STATES.HIDDEN, this._item.tab);
    }

    // ── State mutations (all return `this` for fluent chaining) ────────────

    /**
     * Add a state class to this tab.
     * @example smartTab.tab(2).state('error');
     */
    state(s: TabState): this {
        const css = this._stateToClass(s);
        if (css) addClass(css, this._item.tab);
        return this;
    }

    /**
     * Remove a state class from this tab.
     * @example smartTab.tab(2).removeState('disabled');
     */
    removeState(s: TabState): this {
        const css = this._stateToClass(s);
        if (css) removeClass(css, this._item.tab);
        return this;
    }

    /**
     * Remove **all** state classes from this tab, returning it to a blank slate.
     * @example smartTab.tab(2).reset();
     */
    reset(): this {
        const allStates = [
            STYLES.STATES.ACTIVE, STYLES.STATES.DEFAULT,
            STYLES.STATES.DISABLED, STYLES.STATES.ERROR,
            STYLES.STATES.WARNING, STYLES.STATES.HIDDEN,
        ].join(' ');
        removeClass(allStates, this._item.tab);
        return this;
    }

    // ── Shorthand mutators ─────────────────────────────────────────────────

    /** Mark this tab as disabled (prevents navigation). */
    disable(): this { return this.state('disabled'); }

    /** Remove the `disabled` state from this tab. */
    enable(): this { return this.removeState('disabled'); }

    /** Mark this tab with a warning. */
    warning(): this { return this.state('warning'); }

    /** Mark this tab with an error. */
    error(): this { return this.state('error'); }

    /** Make this tab visible (removes the `hidden` state). */
    show(): this { return this.removeState('hidden'); }

    /** Hide this tab (adds the `hidden` state). */
    hide(): this { return this.state('hidden'); }

    // ── Private helpers ────────────────────────────────────────────────────

    private _stateToClass(state: TabState): string {
        switch (state) {
            case 'default': return STYLES.STATES.DEFAULT;
            case 'active': return STYLES.STATES.ACTIVE;
            case 'disabled': return STYLES.STATES.DISABLED;
            case 'hidden': return STYLES.STATES.HIDDEN;
            case 'error': return STYLES.STATES.ERROR;
            case 'warning': return STYLES.STATES.WARNING;
            default: return '';
        }
    }
}
