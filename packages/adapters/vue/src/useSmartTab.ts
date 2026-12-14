import { ref, computed, onMounted, onUnmounted, Ref } from 'vue';
import { SmartTab, TabOptions, TabInfo } from '@smart-tab/core';

export function useSmartTab(
    containerRef: Ref<HTMLElement | null>,
    options: Partial<TabOptions> = {}
) {
    const tab = ref<SmartTab | null>(null);
    const info = ref<TabInfo>({
        tabInfo: { currentTab: 0, totalTabs: 0 },
        contentDirection: 'ltr',
        layout: 'horizontal',
        colorScheme: 'none',
        width: 0,
        height: 0,
    });

    const tabInfo = computed(() => info.value.tabInfo);

    const handleTabChange = () => {
        if (tab.value) {
            info.value = tab.value.info;
        }
    };

    onMounted(() => {
        if (!containerRef.value) return;

        tab.value = new SmartTab(containerRef.value, options);

        tab.value.on('showTab', handleTabChange);
        tab.value.on('initialized', handleTabChange);

        handleTabChange();
    });

    onUnmounted(() => {
        if (tab.value) {
            tab.value.off('showTab', handleTabChange);
            tab.value.off('initialized', handleTabChange);
            tab.value.destroy();
            tab.value = null;
        }
    });

    return {
        info,
        tabInfo,
        next: () => tab.value?.next(),
        prev: () => tab.value?.prev(),
        first: () => tab.value?.first(),
        last: () => tab.value?.last(),
        goTo: (index: number, force?: boolean) => tab.value?.goTo(index, { force }),
        reset: () => tab.value?.reset(),
        destroy: () => tab.value?.destroy(),
        setOptions: (opts: Partial<TabOptions>) => tab.value?.setOptions(opts),
        getOptions: () => tab.value?.getOptions(),
        updateHeight: () => tab.value?.updateHeight(),
        startAutoProgress: () => tab.value?.startAutoProgress(),
        stopAutoProgress: () => tab.value?.stopAutoProgress(),
        loader: {
            show: () => tab.value?.loader.show(),
            hide: () => tab.value?.loader.hide(),
        },
        tab,
    };
}
