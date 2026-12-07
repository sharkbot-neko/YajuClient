export type OnElementCreatedCallback = (elem: Element) => void;

// 型として使うのでContentScriptでは未使用
export class ClientEventEmitter {
    events: Map<string, any>

    constructor() {
        this.events = new Map();
    }

    on(event: string, callback: any) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }

        this.events.get(event).push({
            callback,
            once: false
        });

        return this;
    }

    once(event: string, callback: any) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }

        this.events.get(event).push({
            callback,
            once: true
        });

        return this;
    }

    emit(event: string, ...args: any) {
        const listeners = this.events.get(event);
        if (!listeners) return false;

        for (const listener of [...listeners]) {
            listener.callback(...args);

            if (listener.once) {
                this.off(event, listener.callback);
            }
        }

        return true;
    }

    off(event: string, callback: any) {
        return this;
    }
}