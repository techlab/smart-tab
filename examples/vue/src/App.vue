<template>
  <header class="demo-header">
    <h1>SmartTab — Vue Examples</h1>
    <div class="header-right">
      <div class="toggle-btn-group" role="group" aria-label="Color scheme">
        <button
          v-for="mode in (['auto', 'dark', 'light'] as const)"
          :key="mode"
          :class="['header-btn', { active: themePref === mode }]"
          @click="applyThemePref(mode)"
        >
          {{ mode === 'auto' ? '⚡Auto' : mode === 'dark' ? '🌙 Dark' : '☀️ Light' }}
        </button>
      </div>
    </div>
  </header>

  <div class="demo-controls">
    <div class="demo-control-wrapper">
      <div class="control-group">
        <label class="control-label" for="theme-select">Theme:</label>
        <select
          id="theme-select"
          class="ctrl-select"
          :value="selectedTheme"
          @change="handleThemeChange"
        >
          <option v-for="(label, key) in themeList" :key="key" :value="key">
            {{ label }}
          </option>
        </select>
      </div>

      <div class="ctrl-divider" />

      <div class="control-group">
        <label class="control-label" for="transition-select">Animation:</label>
        <select
          id="transition-select"
          class="ctrl-select"
          :value="selectedTransition"
          @change="handleTransitionChange"
        >
          <optgroup v-for="(groupItems, groupKey) in transitionList" :key="groupKey" :label="groupKey">
            <option v-for="(lbl, key) in groupItems" :key="key" :value="key">
              {{ lbl }}
            </option>
          </optgroup>
        </select>
      </div>

      <div class="ctrl-divider" />

      <div class="control-group">
        <label class="control-label">
          <input type="checkbox" :checked="justified" @change="handleJustifiedToggle" /> Justified
        </label>
      </div>

      <div class="ctrl-divider" />

      <div class="control-group">
        <span class="control-label">Color:</span>
        <div class="btn-group" id="color-list">
          <button
            v-for="(lbl, key) in colorList"
            :key="key"
            :class="['st btn btn-color-theme', { active: selectedColor === key }]"
            :data-color="key || 'default'"
            @click="handleColorChange(key)"
          >
            {{ lbl }}
          </button>
        </div>
      </div>

      <div class="ctrl-divider" />

      <div class="control-group">
        <label class="control-label">External Controls:</label>
        <div class="btn-group">
          <button class="btn" @click="handlePrev">← Prev</button>
          <button class="btn" @click="handleNext">Next →</button>
          <button class="btn" @click="handleReset">↺ Reset</button>
        </div>
      </div>
    </div>
  </div>

  <div class="demo-body">
    <div class="section-block">
      <div class="section-label">Layout 01</div>
      <div class="section-title">Horizontal Tabs</div>
      <div class="section-desc">Vue 3 composable integration using useSmartTab().</div>

      <div
        ref="tab1Ref"
        id="smarttab-1"
        class="st"
        data-layout="horizontal"
        data-theme="basic"
        data-color="ocean"
      >
        <div class="st-toolbar st-toolbar-top">
          <div class="st-toolbar-group">
            <span class="st-badge st-badge-primary">
              {{ tabInfo1.totalTabs > 0 ? `Tab ${tabInfo1.currentTab + 1} of ${tabInfo1.totalTabs}` : '' }}
            </span>
          </div>
          <div class="st-toolbar-group">
            <button type="button" class="st-btn st-btn-sm st-btn-prev">← Prev</button>
            <button type="button" class="st-btn st-btn-sm st-btn-next">Next →</button>
          </div>
        </div>

        <nav class="st-nav" role="tablist">
          <a class="st-nav-item" href="#v1-tab-1" role="tab" aria-controls="v1-tab-1">Customer Details</a>
          <a class="st-nav-item" href="#v1-tab-2" role="tab" aria-controls="v1-tab-2">Product Details</a>
          <a class="st-nav-item" href="#v1-tab-3" role="tab" aria-controls="v1-tab-3">Shipping Details</a>
          <a class="st-nav-item" href="#v1-tab-4" role="tab" aria-controls="v1-tab-4">Confirm Order</a>
        </nav>

        <div class="st-panels">
          <section class="st-panel" id="v1-tab-1" role="tabpanel">
            <div class="st-title">Customer Details</div>
            <div class="st-desc">Review customer account and contact information.</div>
          </section>
          <section class="st-panel" id="v1-tab-2" role="tabpanel">
            <div class="st-title">Product Details</div>
            <div class="st-desc">Inspect item specifications and pricing.</div>
          </section>
          <section class="st-panel" id="v1-tab-3" role="tabpanel">
            <div class="st-title">Shipping Details</div>
            <div class="st-desc">Select delivery address and shipping method.</div>
          </section>
          <section class="st-panel" id="v1-tab-4" role="tabpanel">
            <div class="st-title">Confirm Order</div>
            <div class="st-desc">Review your order summary and submit.</div>
          </section>
        </div>
      </div>
    </div>

    <div class="section-block">
      <div class="section-label">Layout 02</div>
      <div class="section-title">Vertical Tabs</div>
      <div class="section-desc">Vertical sidebar tabs with reactive state updates.</div>

      <div
        ref="tab2Ref"
        id="smarttab-2"
        class="st"
        data-layout="vertical"
        data-theme="elite"
      >
        <div class="st-toolbar st-toolbar-top">
          <div class="st-toolbar-group">
            <span class="st-badge st-badge-info">
              {{ tabInfo2.totalTabs > 0 ? `Tab ${tabInfo2.currentTab + 1} of ${tabInfo2.totalTabs}` : '' }}
            </span>
          </div>
        </div>

        <nav class="st-nav" role="tablist">
          <a class="st-nav-item" href="#v2-tab-1" role="tab" aria-controls="v2-tab-1">General</a>
          <a class="st-nav-item" href="#v2-tab-2" role="tab" aria-controls="v2-tab-2">Appearance</a>
          <a class="st-nav-item" href="#v2-tab-3" role="tab" aria-controls="v2-tab-3">Notifications</a>
          <a class="st-nav-item" href="#v2-tab-4" role="tab" aria-controls="v2-tab-4">Security</a>
        </nav>

        <div class="st-panels">
          <section class="st-panel" id="v2-tab-1" role="tabpanel">
            <div class="st-title">General</div>
            <div class="st-desc">Workspace name and regional settings.</div>
          </section>
          <section class="st-panel" id="v2-tab-2" role="tabpanel">
            <div class="st-title">Appearance</div>
            <div class="st-desc">Theme, color scheme, and color presets.</div>
          </section>
          <section class="st-panel" id="v2-tab-3" role="tabpanel">
            <div class="st-title">Notifications</div>
            <div class="st-desc">Email and desktop notification preferences.</div>
          </section>
          <section class="st-panel" id="v2-tab-4" role="tabpanel">
            <div class="st-title">Security</div>
            <div class="st-desc">Password, 2FA, and active sessions.</div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from "vue";
import { useSmartTab } from "@smart-tab/vue";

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

function osPrefersDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getStoredPref(): string {
  return localStorage.getItem(STORAGE_KEY) ?? "auto";
}

function isDarkFromPref(pref: string): boolean {
  return pref === "dark" || (pref === "auto" && osPrefersDark());
}

const tab1Ref = ref<HTMLElement | null>(null);
const {
  tabInfo: tabInfo1,
  setOptions: setOptions1,
  next: next1,
  prev: prev1,
  reset: reset1,
} = useSmartTab(tab1Ref, {
  theme: "basic",
  transition: { effect: "slideHorizontal", speed: 400 },
});

const tab2Ref = ref<HTMLElement | null>(null);
const {
  tabInfo: tabInfo2,
  setOptions: setOptions2,
  reset: reset2,
} = useSmartTab(tab2Ref, {
  theme: "elite",
  layout: "vertical",
  transition: { effect: "fade", speed: 300 },
});

const selectedTheme = ref("basic");
const selectedTransition = ref("slideHorizontal");
const selectedColor = ref("ocean");
const justified = ref(true);

const themePref = ref<string>(getStoredPref());
const isDark = ref<boolean>(isDarkFromPref(themePref.value));

function applyThemePref(pref: string) {
  if (pref === "auto") localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, pref);
  const dark = isDarkFromPref(pref);
  themePref.value = pref;
  isDark.value = dark;
  const colorScheme = dark ? "dark" : "light";
  setOptions1?.({ colorScheme });
  setOptions2?.({ colorScheme });
}

watch(
  isDark,
  (val) => {
    document.body.dataset.uiTheme = val ? "dark" : "light";
  },
  { immediate: true }
);

let mqHandler: ((e: MediaQueryListEvent) => void) | null = null;

onMounted(() => {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mqHandler = (e: MediaQueryListEvent) => {
    if (getStoredPref() === "auto") {
      isDark.value = e.matches;
      const colorScheme = e.matches ? "dark" : "light";
      setOptions1?.({ colorScheme });
      setOptions2?.({ colorScheme });
    }
  };
  mq.addEventListener("change", mqHandler);
});

onUnmounted(() => {
  if (mqHandler) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.removeEventListener("change", mqHandler);
  }
});

function handleThemeChange(e: Event) {
  const theme = (e.target as HTMLSelectElement).value;
  selectedTheme.value = theme;
  setOptions1?.({ theme });
  setOptions2?.({ theme });
}

function handleTransitionChange(e: Event) {
  const value = (e.target as HTMLSelectElement).value;
  selectedTransition.value = value;
  const cssAnim = cssAnimationList[value];
  const opts = cssAnim
    ? { transition: { effect: "css" as const, css: cssAnim as any } }
    : { transition: { effect: value as any } };
  setOptions1?.(opts);
  setOptions2?.(opts);
}

function handleColorChange(color: string) {
  selectedColor.value = color;
  setOptions1?.({ color: color || "default" });
  setOptions2?.({ color: color || "default" });
}

function handleJustifiedToggle(e: Event) {
  const checked = (e.target as HTMLInputElement).checked;
  justified.value = checked;
  setOptions1?.({ justified: checked });
  setOptions2?.({ justified: checked });
}

function handlePrev() {
  prev1?.();
}

function handleNext() {
  next1?.();
}

function handleReset() {
  reset1?.();
  reset2?.();
}
</script>
