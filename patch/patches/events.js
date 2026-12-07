export class ClientEventEmitter {
    constructor() {
        this.events = new Map();
    }

    // イベント登録
    on(event, callback) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }

        this.events.get(event).push({
            callback,
            once: false
        });

        return this;
    }

    // 1回だけ実行するイベント
    once(event, callback) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }

        this.events.get(event).push({
            callback,
            once: true
        });

        return this;
    }

    // イベント発火
    emit(event, ...args) {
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

    // イベント解除
    off(event, callback) {
        const listeners = this.events.get(event);
        if (!listeners) return this;

        this.events.set(
            event,
            listeners.filter(l => l.callback !== callback)
        );

        return this;
    }
}

export const events = new ClientEventEmitter()