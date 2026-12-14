import React, { createContext, useContext, ReactNode, useRef } from 'react';
import { TabOptions } from '@smart-tab/core';
import { useSmartTab } from './useSmartTab';

export type SmartTabContextValue = ReturnType<typeof useSmartTab> & {
    containerRef: React.RefObject<HTMLElement>;
};

const SmartTabContext = createContext<SmartTabContextValue | null>(null);

export interface SmartTabProviderProps {
    containerRef?: React.RefObject<HTMLElement>;
    options?: Partial<TabOptions>;
    children: ReactNode;
}

export function SmartTabProvider({ containerRef, options = {}, children }: SmartTabProviderProps) {
    const internalRef = useRef<HTMLElement>(null);
    const targetRef = containerRef ?? internalRef;
    const smartTab = useSmartTab(targetRef, options);

    const value: SmartTabContextValue = {
        ...smartTab,
        containerRef: targetRef,
    };

    return (
        <SmartTabContext.Provider value={value}>
            {children}
        </SmartTabContext.Provider>
    );
}

export function useTabContext(): SmartTabContextValue {
    const context = useContext(SmartTabContext);
    if (!context) {
        throw new Error('useTabContext must be used within SmartTabProvider');
    }
    return context;
}
