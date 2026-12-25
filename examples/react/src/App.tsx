import { useRef, useState, useEffect, useCallback } from "react";
import { useSmartTab } from "@smart-tab/react";
import "./App.css";

const STORAGE_KEY = "stx-example-theme";

const themeList: Record<string, string> = {
    basic: "Basic (Default)",
    elite: "Elite",
    pills: "Pills",
    brick: "Brick",
    forge: "Forge",
    blocks: "Blocks",
    segmented: "Segmented",
    soft: "Soft",
    cards: "Cards",
    minimal: "Minimal",
    folders: "Folders",
    deck: "Deck",
};

const colorList: Record<string, string> = {
    "": "Default",
    ocean: "Ocean",
    teal: "Teal",
    forest: "Forest",
    violet: "Violet",
    crimson: "Crimson",
    amber: "Amber",
    indigo: "Indigo",
    slate: "Slate",
    purple: "Purple",
    green: "Green",
};

const cssAnimationList: Record<string, object> = {
    cssSlideH: { prefix: "animate__animated animate__faster", forward: { show: "animate__slideInLeft", hide: "animate__slideOutRight" }, backward: { show: "animate__slideInRight", hide: "animate__slideOutLeft" } },
    cssSlideV: { prefix: "animate__animated animate__faster", forward: { show: "animate__slideInDown", hide: "animate__slideOutDown" }, backward: { show: "animate__slideInUp", hide: "animate__slideOutUp" } },
    cssFade: { prefix: "animate__animated animate__faster", forward: { show: "animate__fadeIn", hide: "animate__fadeOut" }, backward: { show: "animate__fadeIn", hide: "animate__fadeOut" } },
    cssFadeSlideH: { prefix: "animate__animated animate__faster", forward: { show: "animate__fadeInLeft", hide: "animate__fadeOutRight" }, backward: { show: "animate__fadeInRight", hide: "animate__fadeOutLeft" } },
    cssLightspeed: { prefix: "animate__animated animate__faster", forward: { show: "animate__lightSpeedInLeft", hide: "animate__lightSpeedOutRight" }, backward: { show: "animate__lightSpeedInRight", hide: "animate__lightSpeedOutLeft" } },
    cssZoom: { prefix: "animate__animated animate__faster", forward: { show: "animate__zoomIn", hide: "animate__zoomOut" }, backward: { show: "animate__zoomIn", hide: "animate__zoomOut" } },
};

const transitionList: Record<string, Record<string, string>> = {
    "Built-in": {
        none: "None",
        fade: "Fade",
        slideHorizontal: "Slide Horizontal",
        slideVertical: "Slide Vertical",
        slideSwing: "Slide Swing",
        paging: "Paging",
    },
    CSS: {
        cssSlideH: "Slide Horizontal",
        cssSlideV: "Slide Vertical",
        cssFade: "Fade",
        cssFadeSlideH: "Fade + Slide H",
        cssLightspeed: "Lightspeed",
        cssZoom: "Zoom",
    },
};

function osPrefersDark() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getStoredPref(): string {
    return localStorage.getItem(STORAGE_KEY) ?? "auto";
}

function isDarkFromPref(pref: string): boolean {
    return pref === "dark" || (pref === "auto" && osPrefersDark());
}

function App() {
    const tab1Ref = useRef<HTMLDivElement>(null);
    const { tabInfo: tabInfo1, setOptions: setOptions1, reset: reset1, next: next1, prev: prev1 } =
        useSmartTab(tab1Ref, {
            theme: "basic",
            transition: {
                effect: "slideHorizontal",
                speed: 400,
            },
        });

    const tab2Ref = useRef<HTMLDivElement>(null);
    const { tabInfo: tabInfo2, setOptions: setOptions2, reset: reset2, next: next2, prev: prev2 } =
        useSmartTab(tab2Ref, {
            theme: "elite",
            layout: "vertical",
            transition: {
                effect: "fade",
                speed: 300,
            },
        });

    const [selectedTheme, setSelectedTheme] = useState("basic");
    const [selectedTransition, setSelectedTransition] = useState("slideHorizontal");
    const [selectedColor, setSelectedColor] = useState("ocean");
    const [justified, setJustified] = useState(true);

    const [themePref, setThemePref] = useState<string>(getStoredPref);
    const [isDark, setIsDark] = useState<boolean>(() => isDarkFromPref(getStoredPref()));

    useEffect(() => {
        document.body.dataset.uiTheme = isDark ? "dark" : "light";
    }, [isDark]);

    useEffect(() => {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        const handler = (e: MediaQueryListEvent) => {
            if (getStoredPref() === "auto") setIsDark(e.matches);
        };
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, []);

    const applyThemePref = useCallback(
        (pref: string) => {
            if (pref === "auto") localStorage.removeItem(STORAGE_KEY);
            else localStorage.setItem(STORAGE_KEY, pref);
            const dark = isDarkFromPref(pref);
            setThemePref(pref);
            setIsDark(dark);
            const colorScheme = dark ? "dark" : "light";
            setOptions1?.({ colorScheme });
            setOptions2?.({ colorScheme });
        },
        [setOptions1, setOptions2]
    );

    const handleThemeChange = useCallback(
        (theme: string) => {
            setSelectedTheme(theme);
            setOptions1?.({ theme });
            setOptions2?.({ theme });
        },
        [setOptions1, setOptions2]
    );

    const handleTransitionChange = useCallback(
        (value: string) => {
            setSelectedTransition(value);
            const cssAnim = cssAnimationList[value];
            const opts = cssAnim
                ? { transition: { effect: "css" as const, css: cssAnim as any } }
                : { transition: { effect: value as any } };
            setOptions1?.(opts);
            setOptions2?.(opts);
        },
        [setOptions1, setOptions2]
    );

    const handleColorChange = useCallback(
        (color: string) => {
            setSelectedColor(color);
            setOptions1?.({ color: color || "default" });
            setOptions2?.({ color: color || "default" });
        },
        [setOptions1, setOptions2]
    );

    const handleJustifiedToggle = useCallback(
        (checked: boolean) => {
            setJustified(checked);
            setOptions1?.({ justified: checked });
            setOptions2?.({ justified: checked });
        },
        [setOptions1, setOptions2]
    );

    return (
        <>
            <header className="demo-header">
                <h1>SmartTab — React Examples</h1>
                <div className="header-right">
                    <div className="toggle-btn-group" role="group" aria-label="Color scheme">
                        {(["auto", "dark", "light"] as const).map((mode) => (
                            <button
                                key={mode}
                                className={`header-btn${themePref === mode ? " active" : ""}`}
                                onClick={() => applyThemePref(mode)}
                            >
                                {mode === "auto" ? "⚡Auto" : mode === "dark" ? "🌙 Dark" : "☀️ Light"}
                            </button>
                        ))}
                    </div>
                </div>
            </header>

            <div className="demo-controls">
                <div className="demo-control-wrapper">
                    <div className="control-group">
                        <label className="control-label" htmlFor="theme-select">Theme:</label>
                        <select
                            id="theme-select"
                            className="ctrl-select"
                            value={selectedTheme}
                            onChange={(e) => handleThemeChange(e.target.value)}
                        >
                            {Object.entries(themeList).map(([key, label]) => (
                                <option key={key} value={key}>{label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="ctrl-divider" />

                    <div className="control-group">
                        <label className="control-label" htmlFor="transition-select">Animation:</label>
                        <select
                            id="transition-select"
                            className="ctrl-select"
                            value={selectedTransition}
                            onChange={(e) => handleTransitionChange(e.target.value)}
                        >
                            {Object.entries(transitionList).map(([groupKey, groupItems]) => (
                                <optgroup key={groupKey} label={groupKey}>
                                    {Object.entries(groupItems).map(([key, lbl]) => (
                                        <option key={key} value={key}>{lbl}</option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    </div>

                    <div className="ctrl-divider" />

                    <div className="control-group">
                        <label className="control-label">
                            <input
                                type="checkbox"
                                checked={justified}
                                onChange={(e) => handleJustifiedToggle(e.target.checked)}
                            />{" "}
                            Justified
                        </label>
                    </div>

                    <div className="ctrl-divider" />

                    <div className="control-group">
                        <span className="control-label">Color:</span>
                        <div className="btn-group" id="color-list">
                            {Object.entries(colorList).map(([key, lbl]) => (
                                <button
                                    key={key}
                                    className={`st btn btn-color-theme${selectedColor === key ? " active" : ""}`}
                                    data-color={key || "default"}
                                    onClick={() => handleColorChange(key)}
                                >
                                    {lbl}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="ctrl-divider" />

                    <div className="control-group">
                        <label className="control-label">External Controls:</label>
                        <div className="btn-group">
                            <button className="btn" onClick={() => { prev1?.(); prev2?.(); }}>← Prev</button>
                            <button className="btn" onClick={() => { next1?.(); next2?.(); }}>Next →</button>
                            <button className="btn" onClick={() => { reset1?.(); reset2?.(); }}>↺ Reset</button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="demo-body">
                <div className="section-block">
                    <div className="section-label">Layout 01</div>
                    <div className="section-title">Horizontal Tabs</div>
                    <div className="section-desc">React hook integration using useSmartTab().</div>

                    <div
                        ref={tab1Ref}
                        id="smarttab-1"
                        className="st"
                        data-layout="horizontal"
                        data-theme="basic"
                        data-color="ocean"
                    >
                        <div className="st-toolbar st-toolbar-top">
                            <div className="st-toolbar-group">
                                <span className="st-badge st-badge-primary">
                                    {tabInfo1.totalTabs > 0 ? `Tab ${tabInfo1.currentTab + 1} of ${tabInfo1.totalTabs}` : ""}
                                </span>
                            </div>
                            <div className="st-toolbar-group">
                                <button type="button" className="st-btn st-btn-sm st-btn-prev">← Prev</button>
                                <button type="button" className="st-btn st-btn-sm st-btn-next">Next →</button>
                            </div>
                        </div>

                        <nav className="st-nav" role="tablist">
                            <a className="st-nav-item" href="#r1-tab-1" role="tab" aria-controls="r1-tab-1">Customer Details</a>
                            <a className="st-nav-item" href="#r1-tab-2" role="tab" aria-controls="r1-tab-2">Product Details</a>
                            <a className="st-nav-item" href="#r1-tab-3" role="tab" aria-controls="r1-tab-3">Shipping Details</a>
                            <a className="st-nav-item" href="#r1-tab-4" role="tab" aria-controls="r1-tab-4">Confirm Order</a>
                        </nav>

                        <div className="st-panels">
                            <section className="st-panel" id="r1-tab-1" role="tabpanel">
                                <div className="st-title">Customer Details</div>
                                <div className="st-desc">Review customer account and contact information.</div>
                            </section>
                            <section className="st-panel" id="r1-tab-2" role="tabpanel">
                                <div className="st-title">Product Details</div>
                                <div className="st-desc">Inspect item specifications and pricing.</div>
                            </section>
                            <section className="st-panel" id="r1-tab-3" role="tabpanel">
                                <div className="st-title">Shipping Details</div>
                                <div className="st-desc">Select delivery address and shipping method.</div>
                            </section>
                            <section className="st-panel" id="r1-tab-4" role="tabpanel">
                                <div className="st-title">Confirm Order</div>
                                <div className="st-desc">Review your order summary and submit.</div>
                            </section>
                        </div>
                    </div>
                </div>

                <div className="section-block">
                    <div className="section-label">Layout 02</div>
                    <div className="section-title">Vertical Tabs</div>
                    <div className="section-desc">Vertical sidebar tabs with live state updates.</div>

                    <div
                        ref={tab2Ref}
                        id="smarttab-2"
                        className="st"
                        data-layout="vertical"
                        data-theme="elite"
                    >
                        <div className="st-toolbar st-toolbar-top">
                            <div className="st-toolbar-group">
                                <span className="st-badge st-badge-info">
                                    {tabInfo2.totalTabs > 0 ? `Tab ${tabInfo2.currentTab + 1} of ${tabInfo2.totalTabs}` : ""}
                                </span>
                            </div>
                        </div>

                        <nav className="st-nav" role="tablist">
                            <a className="st-nav-item" href="#r2-tab-1" role="tab" aria-controls="r2-tab-1">General</a>
                            <a className="st-nav-item" href="#r2-tab-2" role="tab" aria-controls="r2-tab-2">Appearance</a>
                            <a className="st-nav-item" href="#r2-tab-3" role="tab" aria-controls="r2-tab-3">Notifications</a>
                            <a className="st-nav-item" href="#r2-tab-4" role="tab" aria-controls="r2-tab-4">Security</a>
                        </nav>

                        <div className="st-panels">
                            <section className="st-panel" id="r2-tab-1" role="tabpanel">
                                <div className="st-title">General</div>
                                <div className="st-desc">Workspace name and regional settings.</div>
                            </section>
                            <section className="st-panel" id="r2-tab-2" role="tabpanel">
                                <div className="st-title">Appearance</div>
                                <div className="st-desc">Theme, color scheme, and color presets.</div>
                            </section>
                            <section className="st-panel" id="r2-tab-3" role="tabpanel">
                                <div className="st-title">Notifications</div>
                                <div className="st-desc">Email and desktop notification preferences.</div>
                            </section>
                            <section className="st-panel" id="r2-tab-4" role="tabpanel">
                                <div className="st-title">Security</div>
                                <div className="st-desc">Password, 2FA, and active sessions.</div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default App;
