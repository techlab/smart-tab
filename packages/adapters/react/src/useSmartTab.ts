import { useState, useEffect, useRef, RefObject } from 'react';
import { SmartTab, TabOptions, TabInfo } from '@smart-tab/core';

export function useSmartTab(
    containerRef: RefObject<HTMLElement>,
    options: Partial<TabOptions> = {}
) {
    const tabRef = useRef<SmartTab | null>(null);
    const optionsRef = useRef<Partial<TabOptions>>(options);

    const [info, setInfo] = useState<TabInfo>({
        tabInfo: { currentTab: 0, totalTabs: 0 },
        contentDirection: 'ltr',
        layout: 'horizontal',
        colorScheme: 'none',
        width: 0,
        height: 0,
    });

    useEffect(() => {
        if (!containerRef.current) return;

        tabRef.current = new SmartTab(containerRef.current, optionsRef.current);

        const handleTabChange = () => {
            if (tabRef.current) {
                setInfo(tabRef.current.info);
            }
        };

        tabRef.current.on('showTab', handleTabChange);
        tabRef.current.on('initialized', handleTabChange);

        handleTabChange();

        return () => {
            if (tabRef.current) {
                tabRef.current.off('showTab', handleTabChange);
                tabRef.current.off('initialized', handleTabChange);
                tabRef.current.destroy();
                tabRef.current = null;
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [containerRef]);

    return {
        info,
        tabInfo: info.tabInfo,
        next: () => tabRef.current?.next(),
        prev: () => tabRef.current?.prev(),
        first: () => tabRef.current?.first(),
        last: () => tabRef.current?.last(),
        goTo: (index: number, force?: boolean) => tabRef.current?.goTo(index, { force }),
        reset: () => tabRef.current?.reset(),
        destroy: () => tabRef.current?.destroy(),
        setOptions: (opts: Partial<TabOptions>) => tabRef.current?.setOptions(opts),
        getOptions: () => tabRef.current?.getOptions(),
        updateHeight: () => tabRef.current?.updateHeight(),
        startAutoProgress: () => tabRef.current?.startAutoProgress(),
        stopAutoProgress: () => tabRef.current?.stopAutoProgress(),
        loader: {
            show: () => tabRef.current?.loader.show(),
            hide: () => tabRef.current?.loader.hide(),
        },
        tab: tabRef.current,
    };
}
