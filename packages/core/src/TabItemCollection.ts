import { TabState, ITabItemCollection } from './types';
import { TabItem } from './TabItem';

/**
 * A collection of `TabItem` objects that supports bulk state operations.
 * All mutating methods return `this` for fluent chaining.
 *
 * @example
 * smartTab.tabs([1, 2, 3]).disable();
 * smartTab.tabs().reset();
 */
export class TabItemCollection implements ITabItemCollection {
    constructor(private readonly _tabs: TabItem[]) { }

    /** Number of tabs in this collection. */
    get length(): number {
        return this._tabs.length;
    }

    /**
     * Iterate over every tab in the collection.
     * Returns `this` for fluent chaining.
     */
    forEach(callback: (tab: TabItem, index: number) => void): this {
        this._tabs.forEach(callback);
        return this;
    }

    // ── State mutations (all return `this` for fluent chaining) ────────────

    /**
     * Add a state class to every tab in the collection.
     * @example smartTab.tabs([0, 1]).state('disabled');
     */
    state(s: TabState): this {
        this._tabs.forEach(tab => tab.state(s));
        return this;
    }

    /**
     * Remove a state class from every tab in the collection.
     * @example smartTab.tabs([0, 1]).removeState('disabled');
     */
    removeState(s: TabState): this {
        this._tabs.forEach(tab => tab.removeState(s));
        return this;
    }

    /**
     * Clear all state classes from every tab in the collection.
     * @example smartTab.tabs().reset();
     */
    reset(): this {
        this._tabs.forEach(tab => tab.reset());
        return this;
    }

    // ── Shorthand mutators ─────────────────────────────────────────────────

    /** Disable every tab in the collection. */
    disable(): this { return this.state('disabled'); }

    /** Enable (un-disable) every tab in the collection. */
    enable(): this { return this.removeState('disabled'); }

    /** Mark every tab in the collection with a warning. */
    warning(): this { return this.state('warning'); }

    /** Mark every tab in the collection with an error. */
    error(): this { return this.state('error'); }

    /** Make every tab in the collection visible. */
    show(): this { return this.removeState('hidden'); }

    /** Hide every tab in the collection. */
    hide(): this { return this.state('hidden'); }
}
