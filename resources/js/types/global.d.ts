import type { route as routeFn } from 'ziggy-js';

declare global {
    // eslint-disable-next-line no-var
    var route: typeof routeFn;
    // eslint-disable-next-line no-var
    var Ziggy: import('ziggy-js').Config;
}

export {};
