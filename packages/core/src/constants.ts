/**
 * Events and constants used by SmartTab
 */
export const EVENTS = {
    // DOM Events
    CLICK: 'click',
    KEYUP: 'keyup',
    HASHCHANGE: 'hashchange',
    SCROLLEND: 'scrollend',
    WHEEL: 'wheel',
    RESIZE: 'resize',
    ANIMATIONEND: 'animationend',
    ANIMATIONCANCEL: 'animationcancel',
    TOUCHSTART: 'touchstart',
    TOUCHEND: 'touchend',
    MOUSEENTER: 'mouseenter',
    MOUSELEAVE: 'mouseleave',
    FOCUSIN: 'focusin',
    FOCUSOUT: 'focusout',

    // SmartTab Custom Events
    INITIALIZED: 'initialized',
    LOADED: 'loaded',
    LEAVETAB: 'leaveTab',
    SHOWTAB: 'showTab',
    TABCHANGED: 'tabChanged',
} as const;

export const TAB_DIRECTION = {
    FORWARD: 'forward',
    BACKWARD: 'backward',
} as const;

export const CONTENT_DIRECTION = {
    LEFT_TO_RIGHT: 'ltr',
    RIGHT_TO_LEFT: 'rtl',
} as const;

export const TAB_POSITION = {
    FIRST: 'first',
    MIDDLE: 'middle',
    LAST: 'last',
} as const;

export const LAYOUT = {
    HORIZONTAL: 'horizontal',
    VERTICAL: 'vertical',
} as const;

/**
 * Data attributes used on the root SmartTab element
 */
export const DATA_ATTRIBUTES = {
    THEME: 'data-theme',
    COLOR_SCHEME: 'data-color-scheme', // auto | dark | light | none
    COLOR: 'data-color', // default | any string
    LAYOUT: 'data-layout', // horizontal | vertical
    JUSTIFIED: 'data-justified', // true | false
    TRANSITION: 'data-transition',
    INITIAL_TAB: 'data-initial-tab',
    SELECTED: 'data-selected',
} as const;

export const STYLES = {
    BASE: 'st',
    NAVIGATION: {
        CONTAINER: 'st-nav',
        ITEM: 'st-nav-item',
    },
    CONTENT: {
        CONTAINER: 'st-panels',
        PANEL: 'st-panel',
    },
    THEME_PREFIX: 'st-theme-',
    LAYOUT_PREFIX: 'st-layout-',
    JUSTIFIED: 'st-justified',
    STATES: {
        DEFAULT: 'default',
        ACTIVE: 'active',
        DISABLED: 'disabled',
        HIDDEN: 'hidden',
        ERROR: 'error',
        WARNING: 'warning',
    },
    BUTTONS: {
        BASE: 'st-btn',
        NEXT: 'st-btn-next',
        PREVIOUS: 'st-btn-prev',
        FIRST: 'st-btn-first',
        LAST: 'st-btn-last',
        RESET: 'st-btn-reset',
        SCROLL: 'st-nav-scroll-btn',
    },
    LOADER: 'st-loading',
    TOOLBAR: {
        BASE: 'st-toolbar',
        PREFIX: 'st-toolbar-',
    },
} as const;
