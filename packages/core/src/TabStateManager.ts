import { TabOptions, TabEntry, TabState } from './types';
import { addClass, removeClass, setAttribute } from './util';
import { STYLES } from './constants';

/**
 * Manages tab CSS state classes for SmartTab.
 * All state changes (active, disabled, hidden, etc.) are funnelled here.
 */
export class TabStateManager {
    constructor(private readonly tabItems: TabEntry[]) { }

    /**
     * Clear all state classes from every tab, then re-apply initial states
     * from the options (disabled, warning, error, hidden).
     */
    reset(options: TabOptions): void {
        const allStates = [
            STYLES.STATES.ACTIVE, STYLES.STATES.DEFAULT,
            STYLES.STATES.DISABLED, STYLES.STATES.ERROR,
            STYLES.STATES.WARNING, STYLES.STATES.HIDDEN,
        ].join(' ');

        this.tabItems.forEach(({ tab }) => {
            removeClass(allStates, tab);
            setAttribute(tab, 'aria-selected', 'false');
        });

        // Apply initial states from options
        this.applyFromOptions(options.tabStates.disabled, STYLES.STATES.DISABLED);
        this.applyFromOptions(options.tabStates.warning, STYLES.STATES.WARNING);
        this.applyFromOptions(options.tabStates.error, STYLES.STATES.ERROR);
        this.applyFromOptions(options.tabStates.hidden, STYLES.STATES.HIDDEN);
    }

    /**
     * Update the active state of the previously-active tab and
     * mark the target tab as active.
     */
    setAnchor(tabIdx: number, currentIdx: number): void {
        if (currentIdx >= 0) {
            const currentTab = this.tabItems[currentIdx]?.tab;
            if (currentTab) {
                removeClass(`${STYLES.STATES.ACTIVE} ${STYLES.STATES.DEFAULT}`, currentTab);
                setAttribute(currentTab, 'aria-selected', 'false');
            }
        }

        const targetTab = this.tabItems[tabIdx]?.tab;
        if (targetTab) {
            removeClass(STYLES.STATES.DEFAULT, targetTab);
            addClass(STYLES.STATES.ACTIVE, targetTab);
            setAttribute(targetTab, 'aria-selected', 'true');
        }
    }

    /** Add a state class to the given tab indices. */
    setState(indices: number[], state: TabState): void {
        this.changeState(indices, state, true);
    }

    /** Remove a state class from the given tab indices. */
    unsetState(indices: number[], state: TabState): void {
        this.changeState(indices, state, false);
    }

    // ─── Private helpers ─────────────────────────────────────────────────────

    private applyFromOptions(tabIndices: number[], cssClass: string): void {
        tabIndices.forEach(idx => {
            const item = this.tabItems[idx];
            if (item) addClass(cssClass, item.tab);
        });
    }

    private changeState(indices: number[], state: TabState, add: boolean): void {
        const css = this.stateToClass(state);
        if (!css) return;
        indices.forEach(n => {
            const item = this.tabItems[n];
            if (!item) return;
            add ? addClass(css, item.tab) : removeClass(css, item.tab);
        });
    }

    private stateToClass(state: TabState): string {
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
