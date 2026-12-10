/**
 * Compatibility polyfills for older Android WebView engines (e.g. Android 10 / Chromium 85)
 * that lack ES2021-ES2024 built-ins required by modern React libraries (react-markdown, etc.).
 */

if (typeof (Object as any).hasOwn !== "function") {
  Object.defineProperty(Object, "hasOwn", {
    value: function hasOwn(obj: any, prop: PropertyKey): boolean {
      if (obj === null || obj === undefined) {
        throw new TypeError("Cannot convert undefined or null to object");
      }
      return Object.prototype.hasOwnProperty.call(Object(obj), prop);
    },
    configurable: true,
    writable: true,
  });
}

if (typeof (Array.prototype as any).at !== "function") {
  Object.defineProperty(Array.prototype, "at", {
    value: function at(this: any[], n: number) {
      const len = this.length;
      let k = Math.trunc(n) || 0;
      if (k < 0) k += len;
      if (k < 0 || k >= len) return undefined;
      return this[k];
    },
    configurable: true,
    writable: true,
  });
}

if (typeof (String.prototype as any).at !== "function") {
  Object.defineProperty(String.prototype, "at", {
    value: function at(this: string, n: number) {
      const str = String(this);
      let k = Math.trunc(n) || 0;
      if (k < 0) k += str.length;
      if (k < 0 || k >= str.length) return undefined;
      return str[k];
    },
    configurable: true,
    writable: true,
  });
}

if (typeof (String.prototype as any).replaceAll !== "function") {
  Object.defineProperty(String.prototype, "replaceAll", {
    value: function replaceAll(this: string, search: string | RegExp, replaceValue: any) {
      if (search instanceof RegExp) {
        if (!search.global) {
          throw new TypeError("replaceAll must be called with a global RegExp");
        }
        return String(this).replace(search, replaceValue);
      }
      return String(this).split(String(search)).join(String(replaceValue));
    },
    configurable: true,
    writable: true,
  });
}

if (typeof (Array.prototype as any).findLast !== "function") {
  Object.defineProperty(Array.prototype, "findLast", {
    value: function findLast(this: any[], predicate: (val: any, idx: number, arr: any[]) => boolean, thisArg?: any) {
      for (let i = this.length - 1; i >= 0; i--) {
        if (predicate.call(thisArg, this[i], i, this)) return this[i];
      }
      return undefined;
    },
    configurable: true,
    writable: true,
  });
}

if (typeof (Array.prototype as any).findLastIndex !== "function") {
  Object.defineProperty(Array.prototype, "findLastIndex", {
    value: function findLastIndex(this: any[], predicate: (val: any, idx: number, arr: any[]) => boolean, thisArg?: any) {
      for (let i = this.length - 1; i >= 0; i--) {
        if (predicate.call(thisArg, this[i], i, this)) return i;
      }
      return -1;
    },
    configurable: true,
    writable: true,
  });
}

if (typeof (Array.prototype as any).toSorted !== "function") {
  Object.defineProperty(Array.prototype, "toSorted", {
    value: function toSorted(this: any[], compareFn?: (a: any, b: any) => number) {
      return [...this].sort(compareFn);
    },
    configurable: true,
    writable: true,
  });
}

if (typeof (Array.prototype as any).toReversed !== "function") {
  Object.defineProperty(Array.prototype, "toReversed", {
    value: function toReversed(this: any[]) {
      return [...this].reverse();
    },
    configurable: true,
    writable: true,
  });
}

if (typeof (globalThis as any).structuredClone !== "function") {
  (globalThis as any).structuredClone = function structuredClone<T>(val: T): T {
    if (val === undefined || typeof val !== "object" || val === null) return val;
    return JSON.parse(JSON.stringify(val));
  };
}

if (typeof (globalThis as any).AbortSignal !== "undefined" && typeof (AbortSignal as any).timeout !== "function") {
  (AbortSignal as any).timeout = function timeout(ms: number): AbortSignal {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), ms);
    return controller.signal;
  };
}

if (typeof crypto !== "undefined" && typeof (crypto as any).randomUUID !== "function") {
  (crypto as any).randomUUID = function randomUUID() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };
}
