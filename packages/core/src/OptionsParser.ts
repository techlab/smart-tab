import { TabOptions, TabLayout, ColorScheme } from './types';
import { mergeOptions } from './util';
import { defaultOptions } from './options';
import { DATA_ATTRIBUTES, LAYOUT } from './constants';

/**
 * Parses and merges SmartTab options from defaults, caller-supplied values,
 * and data attributes on the root element.
 */
export class OptionsParser {
    /**
     * Produce a fully-resolved `TabOptions` object.
     * Priority (highest wins): data attributes > caller options > defaults.
     */
    static parse(el: HTMLElement, supplied?: Partial<TabOptions>, loadAttr: boolean = true): TabOptions {
        const base = structuredClone(defaultOptions) as TabOptions;
        let opts = mergeOptions(base, supplied ?? {});

        if (loadAttr === true) {
            const overrides = OptionsParser.fromAttributes(el, opts);
            if (Object.keys(overrides).length > 0) {
                opts = mergeOptions(opts, overrides);
            }
        }

        return opts;
    }

    /** Read supported data attributes from the element and return them as option overrides. */
    private static fromAttributes(el: HTMLElement, base: TabOptions): Partial<TabOptions> {
        const overrides: Partial<TabOptions> = {};

        const layout = el.getAttribute(DATA_ATTRIBUTES.LAYOUT);
        if (layout !== null && (Object.values(LAYOUT) as string[]).includes(layout)) {
            overrides.layout = layout as TabLayout;
        }

        const justified = el.getAttribute(DATA_ATTRIBUTES.JUSTIFIED);
        if (justified === 'true' || justified === 'false') {
            overrides.justified = justified === 'true';
        }

        const theme = el.getAttribute(DATA_ATTRIBUTES.THEME);
        if (theme !== null) overrides.theme = theme;

        const colorScheme = el.getAttribute(DATA_ATTRIBUTES.COLOR_SCHEME);
        if (colorScheme !== null) overrides.colorScheme = colorScheme as ColorScheme;

        const color = el.getAttribute(DATA_ATTRIBUTES.COLOR);
        if (color !== null) overrides.color = color;

        const transition = el.getAttribute(DATA_ATTRIBUTES.TRANSITION);
        if (transition !== null) {
            overrides.transition = { ...base.transition, effect: transition };
        }

        const initialTab = el.getAttribute(DATA_ATTRIBUTES.INITIAL_TAB) ?? el.getAttribute(DATA_ATTRIBUTES.SELECTED);
        if (initialTab !== null && !isNaN(Number(initialTab))) {
            overrides.initialTab = parseInt(initialTab, 10);
        }

        return overrides;
    }
}
