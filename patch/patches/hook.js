/**
 * Simple hook/patch utility.
 * - Replace functions/classes/variables on a target object
 * - Wrap functions so the original processing can still be executed
 * - Restore hooked values
 */
export class HookManager {
    constructor() {
        /** @type {Map<string, {target:any, key:PropertyKey, original:any}>} */
        this._entries = new Map();
        /** @type {WeakMap<object, string>} */
        this._objIds = new WeakMap();
        this._objSeq = 0;
    }

    _objId(obj) {
        if (obj === null) return "null";
        const t = typeof obj;
        if (t !== "object" && t !== "function") return `${t}:${String(obj)}`;
        const existing = this._objIds.get(obj);
        if (existing) return existing;
        const id = `o${++this._objSeq}`;
        this._objIds.set(obj, id);
        return id;
    }

    _id(target, key) {
        return `${this._objId(target)}::${String(key)}`;
    }

    /**
     * Get the original value for a hooked property.
     * If not hooked, returns the current value.
     */
    getOriginal(target, key) {
        const entry = this._entries.get(this._id(target, key));
        return entry ? entry.original : target?.[key];
    }

    isHooked(target, key) {
        return this._entries.has(this._id(target, key));
    }

    /**
     * Replace a property value (function/class/variable).
     * The original value is preserved and can be restored or retrieved.
     * @returns The original value.
     */
    replace(target, key, value) {
        if (target == null) throw new TypeError("replace: target is required");
        const id = this._id(target, key);
        if (!this._entries.has(id)) {
            this._entries.set(id, { target, key, original: target[key] });
        }
        target[key] = value;
        return this.getOriginal(target, key);
    }

    /**
     * Wrap a function/method. The wrapper receives (original, ...args).
     * `original` is already bound to `this`.
     */
    wrap(target, key, wrapper) {
        if (typeof wrapper !== "function") {
            throw new TypeError("wrap: wrapper must be a function");
        }
        const original = this.getOriginal(target, key);
        if (typeof original !== "function") {
            throw new TypeError(`wrap: original "${String(key)}" is not a function`);
        }

        const hooked = function (...args) {
            return wrapper.call(this, original.bind(this), ...args);
        };

        // Preserve common function metadata for debugging/compatibility.
        try { Object.defineProperty(hooked, "name", { value: original.name || String(key), configurable: true }); } catch {}
        try { Object.defineProperty(hooked, "length", { value: original.length, configurable: true }); } catch {}
        try { hooked.prototype = original.prototype; } catch {}

        /** @type {any} */ (hooked).__hookOriginal = original;
        /** @type {any} */ (hooked).__hookWrapper = wrapper;

        this.replace(target, key, hooked);
        return hooked;
    }

    /**
     * Replace a class/constructor using a builder.
     * Builder receives the original class and should return the replacement class.
     * Useful for extending the original class while keeping original behavior.
     */
    wrapClass(target, key, builder) {
        if (typeof builder !== "function") {
            throw new TypeError("wrapClass: builder must be a function");
        }
        const original = this.getOriginal(target, key);
        const replacement = builder(original);
        this.replace(target, key, replacement);
        return replacement;
    }

    /**
     * Restore a hooked property to its original value.
     * @returns {boolean} true if a hook existed.
     */
    restore(target, key) {
        const id = this._id(target, key);
        const entry = this._entries.get(id);
        if (!entry) return false;
        entry.target[entry.key] = entry.original;
        this._entries.delete(id);
        return true;
    }

    /**
     * Restore all hooks created by this manager.
     */
    restoreAll() {
        for (const [id, entry] of [...this._entries.entries()]) {
            try {
                entry.target[entry.key] = entry.original;
            } finally {
                this._entries.delete(id);
            }
        }
    }
}

/**
 * Create a wrapped function without registering it on a target object.
 * Wrapper receives (originalBoundToThis, ...args).
 */
export function createHook(original, wrapper) {
    if (typeof original !== "function" || typeof wrapper !== "function") {
        throw new TypeError("createHook: original and wrapper must be functions");
    }
    return function (...args) {
        return wrapper.call(this, original.bind(this), ...args);
    };
}

export const hooks = new HookManager();
