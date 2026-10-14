import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import ReactDOMServer from 'react-dom/server';
import { route, type Config } from 'ziggy-js';

import { pageTitle, resolvePage } from '@/lib/pages';

const appName = import.meta.env.VITE_APP_NAME || 'PUNJIRAM';

createServer((page) =>
    createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        title: (title) => pageTitle(title, appName),
        resolve: resolvePage,
        setup: ({ App, props }) => {
            const ziggy = props.initialPage.props.ziggy as Config & { location: string };

            /* eslint-disable @typescript-eslint/no-explicit-any */
            (globalThis as any).Ziggy = ziggy;
            (globalThis as any).route = (name: any, params?: any, absolute?: boolean) =>
                route(name, params, absolute, { ...ziggy, location: new URL(ziggy.location) } as any);
            /* eslint-enable @typescript-eslint/no-explicit-any */

            return <App {...props} />;
        },
    }),
);
