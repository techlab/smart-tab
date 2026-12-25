function initTabControls() {
    const controlPanel = document.querySelector('.tab-control-panel');
    if (!controlPanel) return;

    controlPanel.addEventListener('click', handlePanelEvent);
    controlPanel.addEventListener('change', handlePanelEvent);

    const cssAnimationList = {
        cssSlideH: { prefix: 'animate__animated animate__faster', forward: { show: 'animate__slideInLeft', hide: 'animate__slideOutRight' }, backward: { show: 'animate__slideInRight', hide: 'animate__slideOutLeft' } },
        cssSlideV: { prefix: 'animate__animated animate__faster', forward: { show: 'animate__slideInDown', hide: 'animate__slideOutDown' }, backward: { show: 'animate__slideInUp', hide: 'animate__slideOutUp' } },
        cssFade: { prefix: 'animate__animated animate__faster', forward: { show: 'animate__fadeIn', hide: 'animate__fadeOut' }, backward: { show: 'animate__fadeIn', hide: 'animate__fadeOut' } },
        cssFadeSlideH: { prefix: 'animate__animated animate__faster', forward: { show: 'animate__fadeInLeft', hide: 'animate__fadeOutRight' }, backward: { show: 'animate__fadeInRight', hide: 'animate__fadeOutLeft' } },
        cssFadeSlideV: { prefix: 'animate__animated animate__faster', forward: { show: 'animate__fadeInDown', hide: 'animate__fadeOutDown' }, backward: { show: 'animate__fadeInUp', hide: 'animate__fadeOutUp' } },
        cssBounce: { prefix: 'animate__animated animate__faster', forward: { show: 'animate__bounceIn', hide: 'animate__bounceOut' }, backward: { show: 'animate__bounceIn', hide: 'animate__bounceOut' } },
        cssFlipH: { prefix: 'animate__animated animate__faster', forward: { show: 'animate__flipInY', hide: 'animate__flipOutY' }, backward: { show: 'animate__flipInY', hide: 'animate__flipOutY' } },
        cssLightspeed: { prefix: 'animate__animated animate__faster', forward: { show: 'animate__lightSpeedInLeft', hide: 'animate__lightSpeedOutRight' }, backward: { show: 'animate__lightSpeedInRight', hide: 'animate__lightSpeedOutLeft' } },
        cssZoom: { prefix: 'animate__animated animate__faster', forward: { show: 'animate__zoomIn', hide: 'animate__zoomOut' }, backward: { show: 'animate__zoomIn', hide: 'animate__zoomOut' } },
    };

    function handlePanelEvent(event) {
        const tabIds = event.currentTarget.dataset.tabId.split(',');
        const element = event.target;

        tabIds.forEach((tabId) => {
            const tabObj = window[tabId];
            if (!tabObj) return;

            if (event.type === 'change') {
                if (element.classList.contains('theme-select')) {
                    tabObj.setOptions({ theme: element.value });
                } else if (element.classList.contains('transition-select')) {
                    const cssAnim = cssAnimationList[element.value];
                    const options = cssAnim
                        ? { transition: { effect: 'css', css: { ...cssAnim } } }
                        : { transition: { effect: element.value } };
                    tabObj.setOptions(options);
                } else if (element.id === 'justified-toggle') {
                    tabObj.setOptions({ justified: element.checked });
                }
            } else {
                if (element.classList.contains('btn-reset')) {
                    tabObj.reset();
                } else if (element.classList.contains('btn-prev')) {
                    tabObj.prev();
                } else if (element.classList.contains('btn-next')) {
                    tabObj.next();
                } else if (element.classList.contains('btn-color-theme')) {
                    const clickedBtn = element.closest('[data-color]');
                    if (!clickedBtn) return;

                    Array.from(clickedBtn.parentNode.children).forEach(sibling => {
                        if (sibling !== clickedBtn) sibling.classList.remove('active');
                    });

                    clickedBtn.classList.add('active');
                    tabObj.setOptions({ color: clickedBtn.dataset.color || 'default' });
                }
            }
        });
    }

    const themeList = {
        basic: 'Basic (Default)',
        elite: 'Elite',
        pills: 'Pills',
        brick: 'Brick',
        forge: 'Forge',
        blocks: 'Blocks',
        segmented: 'Segmented',
        soft: 'Soft',
        cards: 'Cards',
        minimal: 'Minimal',
        folders: 'Folders',
        deck: 'Deck',
    };
    const themeSelect = document.getElementById('theme-select');
    if (themeSelect) {
        Object.entries(themeList).forEach(([key, value]) => {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = value;
            if (typeof activeTheme !== 'undefined' && key === activeTheme) option.selected = true;
            themeSelect.appendChild(option);
        });
    }

    const transitionList = {
        'Built-in': {
            none: 'None',
            fade: 'Fade',
            slideHorizontal: 'Slide Horizontal',
            slideVertical: 'Slide Vertical',
            slideSwing: 'Slide Swing',
            paging: 'Paging',
        },
        'CSS': {
            cssSlideH: 'Slide Horizontal',
            cssSlideV: 'Slide Vertical',
            cssFade: 'Fade',
            cssFadeSlideH: 'Fade + Slide H',
            cssFadeSlideV: 'Fade + Slide V',
            cssBounce: 'Bounce',
            cssFlipH: 'Flip H',
            cssLightspeed: 'Lightspeed',
            cssZoom: 'Zoom',
        },
    };
    const transitionSelect = document.getElementById('transition-select');
    if (transitionSelect) {
        Object.entries(transitionList).forEach(([groupKey, groupValue]) => {
            const optgroup = document.createElement('optgroup');
            optgroup.label = groupKey;
            Object.entries(groupValue).forEach(([key, value]) => {
                const option = document.createElement('option');
                option.value = key;
                option.textContent = value;
                if (typeof activeTransition !== 'undefined' && key === activeTransition) option.selected = true;
                optgroup.appendChild(option);
            });
            transitionSelect.appendChild(optgroup);
        });
    }

    const colorList = {
        '': 'Default',
        ocean: 'Ocean',
        teal: 'Teal',
        forest: 'Forest',
        violet: 'Violet',
        crimson: 'Crimson',
        amber: 'Amber',
        indigo: 'Indigo',
        slate: 'Slate',
        purple: 'Purple',
        green: 'Green',
    };
    const colorListControls = document.getElementById('color-list');
    if (colorListControls) {
        Object.entries(colorList).forEach(([key, value]) => {
            const btn = document.createElement('button');
            btn.textContent = value;
            btn.dataset.color = key;
            btn.classList.add('btn', 'btn-color-theme', 'st');
            if (typeof activeColor !== 'undefined' && key === activeColor) btn.classList.add('active');
            colorListControls.appendChild(btn);
        });
    }
}
