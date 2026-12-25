# SmartTab

**A modern, framework-agnostic tab component.**
Zero dependencies · TypeScript · React & Vue adapters · Accessible · Themeable

> **SmartTab** is the next-generation continuation of [jQuery SmartTab](https://github.com/techlab/jquery-smarttab), rebuilt from the ground up in standalone TypeScript for the modern web.

---

## Packages

| Package | Description |
|---------|-------------|
| `@smart-tab/core` | Framework-agnostic engine (TypeScript) |
| `@smart-tab/ui` | CSS styles, themes, and design tokens (SCSS) |
| `@smart-tab/react` | React hooks + context adapter |
| `@smart-tab/vue` | Vue 3 composable adapter |
| `@smart-tab/extension-swipe` | Touch swipe navigation extension |
| `@smart-tab/extension-url-hash` | URL hash and browser history extension |

---

## Installation

```bash
# Core engine + styles
npm install @smart-tab/core @smart-tab/ui

# Framework adapters (optional)
npm install @smart-tab/react
npm install @smart-tab/vue

# Official extensions (optional)
npm install @smart-tab/extension-swipe
npm install @smart-tab/extension-url-hash
```

---

## Quick Start — Vanilla JS

```html
<div id="smarttab">
  <nav class="st-nav" role="tablist">
    <a class="st-nav-item" href="#tab-1" role="tab" aria-controls="tab-1">Tab 1</a>
    <a class="st-nav-item" href="#tab-2" role="tab" aria-controls="tab-2">Tab 2</a>
    <a class="st-nav-item" href="#tab-3" role="tab" aria-controls="tab-3">Tab 3</a>
  </nav>

  <div class="st-panels">
    <section class="st-panel" id="tab-1" role="tabpanel">Content 1</section>
    <section class="st-panel" id="tab-2" role="tabpanel">Content 2</section>
    <section class="st-panel" id="tab-3" role="tabpanel">Content 3</section>
  </div>
</div>

<script type="module">
  import '@smart-tab/ui/full';
  import { SmartTab } from '@smart-tab/core';

  const tabs = new SmartTab('#smarttab', {
    theme: 'basic',
    transition: { effect: 'slideHorizontal', speed: 400 },
  });
</script>
```

---

## Themes & Color Presets

- **Themes**: `basic` (default), `elite`, `pills`, `brick`, `forge`, `blocks`, `segmented`, `soft`, `cards`, `minimal`, `folders`, `deck`
- **Layouts**: `horizontal`, `vertical` (`justified: true | false`)
- **Color Schemes**: `auto`, `dark`, `light`, `none`
- **Color Presets**: `default`, `ocean`, `forest`, `violet`, `crimson`, `amber`, `indigo`, `slate`, `teal`, `purple`, `green`

---

## Development

```bash
pnpm install
pnpm build
pnpm test
```
