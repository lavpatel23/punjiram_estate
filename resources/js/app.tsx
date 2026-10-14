import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { route } from 'ziggy-js';

import { pageTitle, resolvePage } from '@/lib/pages';

const appName = import.meta.env.VITE_APP_NAME || 'PUNJIRAM';

globalThis.route = route;

createInertiaApp({
    title: (title) => pageTitle(title, appName),
    resolve: resolvePage,
    setup({ el, App, props }) {
        globalThis.Ziggy = props.initialPage.props.ziggy as typeof globalThis.Ziggy;

        if (el.hasChildNodes()) {
            hydrateRoot(el, <App {...props} />);
        } else {
            createRoot(el).render(<App {...props} />);
        }
    },
    progress: {
        color: '#14788F',
        showSpinner: false,
    },
});
