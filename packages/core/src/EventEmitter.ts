import { TabEvents, EventCallback } from './types';

/**
 * Event emitter for SmartTab
 */
export class EventEmitter {
    private listeners: Partial<
        Record<keyof TabEvents, Set<EventCallback>>
    > = {};

    constructor(private readonly target: HTMLElement) { }

    on<K extends keyof TabEvents>(
        eventName: K,
        callback: EventCallback<TabEvents[K]>
    ): this {
        if (!this.listeners[eventName]) {
            this.listeners[eventName] = new Set();
        }
        this.listeners[eventName]!.add(callback as EventCallback);
        return this;
    }

    off<K extends keyof TabEvents>(
        eventName: K,
        callback?: EventCallback<TabEvents[K]>
    ): this {
        const set = this.listeners[eventName];
        if (!set) return this;
        if (callback) {
            set.delete(callback as EventCallback);
        } else {
            set.clear();
        }
        return this;
    }

    once<K extends keyof TabEvents>(
        eventName: K,
        callback: EventCallback<TabEvents[K]>
    ): this {
        const wrapper: EventCallback<TabEvents[K]> = (event) => {
            callback(event);
            this.off(eventName, wrapper);
        };
        return this.on(eventName, wrapper);
    }

    emit<K extends keyof TabEvents>(
        eventName: K,
        detail?: TabEvents[K],
        options: EventInit = {}
    ): boolean {
        const event = new CustomEvent<TabEvents[K]>(eventName, {
            detail,
            bubbles: options.bubbles ?? true,
            cancelable: options.cancelable ?? false,
        });

        // Notify internal listeners first
        this.listeners[eventName]?.forEach(cb => cb(event));

        // Then dispatch on the DOM element for external listeners
        this.target.dispatchEvent(event);

        return !event.defaultPrevented;
    }

    /** Remove all internal listener sets — called during destroy(). */
    clear(): void {
        this.listeners = {};
    }
}
