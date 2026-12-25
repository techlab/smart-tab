import { TabOptions } from './types';

export const defaultOptions: TabOptions = {
    initialTab: 0, // Initial selected tab (0 = first tab)
    theme: 'basic', // Theme name, ensure related CSS is included (basic|elite|pills|brick|forge|blocks|segmented|soft|cards|minimal|folders|deck)
    colorScheme: 'auto', // auto (system preference) | dark | light | none (no attribute applied)
    layout: 'horizontal', // Layout: horizontal | vertical
    justified: true, // Justify nav items across full width
    color: 'default', // Color preset: default | ocean | forest | violet | crimson | amber | indigo | slate | teal | purple | green | any string
    behavior: {
        autoHeight: true, // Auto-adjust content height
        useUrlHash: false, // Enable tab selection via URL hash
        supportBrowserHistory: false, // Enable browser history support
    },
    transition: {
        effect: 'default', // Transition type: default|none|fade|slideHorizontal|slideVertical|slideSwing|paging|css
        speed: 400, // Animation speed in ms
        easing: '', // Animation easing
        css: { // Settings for CSS transitions
            prefix: '', // CSS animation prefix
            forward: { show: '', hide: '' }, // Forward animation classes
            backward: { show: '', hide: '' }, // Backward animation classes
        },
    },
    autoProgress: {
        enabled: false, // Enable/Disable auto tab progression
        interval: 3500, // Interval in ms between tab switches
        stopOnFocus: true, // Pause auto progression on hover/focus and resume on leave
        loop: true, // Loop back to first tab after reaching the last tab
    },
    keyboardNavigation: {
        enabled: true, // Enable/Disable keyboard navigation
        keys: {
            left: ['ArrowLeft', 'Left', '37'], // Previous tab keys
            right: ['ArrowRight', 'Right', '39'], // Next tab keys
            home: ['Home', '36'], // First tab keys
            end: ['End', '35'], // Last tab keys
        },
    },
    tabStates: {
        disabled: [], // Disabled tabs
        hidden: [], // Hidden tabs
        error: [], // Tabs with errors
        warning: [], // Warning tabs
    },
    swipeNavigation: {
        enabled: false, // Enable/Disable swipe navigation on touch devices
        threshold: 50, // Minimum swipe distance in pixels to trigger navigation
    },
    scrollToView: true, // Scroll the active tab anchor into view on tab change
    contentLoader: null, // Callback function for dynamically loading content
};
