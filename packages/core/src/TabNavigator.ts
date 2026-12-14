import { TabEntry, TabDirection, TabPosition } from './types';
import { hasClass } from './util';
import { STYLES, TAB_DIRECTION, TAB_POSITION } from './constants';

/**
 * Pure navigation logic for SmartTab.
 * Determines which tab can be shown, in which direction, and at which position.
 * Contains no DOM side-effects — all reads are through injected accessors.
 */
export class TabNavigator {
    constructor(
        private readonly getTabItems: () => TabEntry[],
        private readonly getCurrentIndex: () => number
    ) { }

    /**
     * Walk from `fromIndex` in `direction` and return the first enabled tab index,
     * or `null` if none exists.
     */
    nextShowable(fromIndex: number, direction: TabDirection): number | null {
        const items = this.getTabItems();
        const isForward = direction === TAB_DIRECTION.FORWARD;
        let idx = fromIndex + (isForward ? 1 : -1);

        while (isForward ? idx < items.length : idx >= 0) {
            if (this.isEnabled(items[idx].tab)) return idx;
            idx += isForward ? 1 : -1;
        }
        return null;
    }

    /**
     * Returns `true` if the tab at `idx` can be navigated to (exists and is neither disabled nor hidden).
     */
    isShowable(idx: number): boolean {
        const items = this.getTabItems();
        const item = items[idx];
        if (!item) return false;
        return this.isEnabled(item.tab);
    }

    /** Returns `true` if the tab is neither disabled nor hidden. */
    isEnabled(tab: HTMLElement): boolean {
        return !hasClass(STYLES.STATES.DISABLED, tab) && !hasClass(STYLES.STATES.HIDDEN, tab);
    }

    /** Returns the navigation direction from the current index to `tabIdx`. */
    getDirection(tabIdx: number): TabDirection {
        const current = this.getCurrentIndex();
        if (current < tabIdx) return TAB_DIRECTION.FORWARD;
        if (current > tabIdx) return TAB_DIRECTION.BACKWARD;
        return 'none';
    }

    /** Returns whether `idx` is the first, last, or a middle tab. */
    getPosition(idx: number): TabPosition {
        const total = this.getTabItems().length;
        if (idx === 0) return TAB_POSITION.FIRST;
        if (idx === total - 1) return TAB_POSITION.LAST;
        return TAB_POSITION.MIDDLE;
    }
}
