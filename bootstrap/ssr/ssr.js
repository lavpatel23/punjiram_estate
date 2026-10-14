import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import ReactDOMServer from "react-dom/server";
import { route } from "ziggy-js";
import { jsx } from "react/jsx-runtime";
//#region resources/js/lib/pages.ts
var pages = /* #__PURE__ */ Object.assign({
	"../pages/account/comparisons.tsx": () => import("./assets/comparisons-CEflItjn.js"),
	"../pages/account/dashboard.tsx": () => import("./assets/dashboard-BDXBtsD9.js"),
	"../pages/account/documents.tsx": () => import("./assets/documents-DuADJUeG.js"),
	"../pages/account/enquiries.tsx": () => import("./assets/enquiries-CnPpsOHh.js"),
	"../pages/account/saved.tsx": () => import("./assets/saved-DZWwxFHn.js"),
	"../pages/admin/amenities/index.tsx": () => import("./assets/amenities-DbyDq0UV.js"),
	"../pages/admin/audit/index.tsx": () => import("./assets/audit-DYlMp-AQ.js"),
	"../pages/admin/brand-suggestions/index.tsx": () => import("./assets/brand-suggestions-TPiAeUtf.js"),
	"../pages/admin/dashboard.tsx": () => import("./assets/dashboard-5-a1EYEa.js"),
	"../pages/admin/developers/edit.tsx": () => import("./assets/edit-CDAFJWKb.js"),
	"../pages/admin/developers/index.tsx": () => import("./assets/developers-C0tlbWnR.js"),
	"../pages/admin/imports/index.tsx": () => import("./assets/imports-BpjH0eYV.js"),
	"../pages/admin/leads/index.tsx": () => import("./assets/leads-l1KTqfVQ.js"),
	"../pages/admin/leads/show.tsx": () => import("./assets/show-Gdlvdacg.js"),
	"../pages/admin/localities/index.tsx": () => import("./assets/localities-Cz6WwI1S.js"),
	"../pages/admin/projects/edit.tsx": () => import("./assets/edit-Dr0VEi6Y.js"),
	"../pages/admin/projects/index.tsx": () => import("./assets/projects-BAICgbHf.js"),
	"../pages/admin/rera-changes/index.tsx": () => import("./assets/rera-changes-DY2dBQiG.js"),
	"../pages/admin/review/index.tsx": () => import("./assets/review-Cs70GJ-v.js"),
	"../pages/admin/review/show.tsx": () => import("./assets/show-7eg89sCG.js"),
	"../pages/admin/staff/index.tsx": () => import("./assets/staff-Ccf4taJK.js"),
	"../pages/auth/forgot-password.tsx": () => import("./assets/forgot-password-q4BwQpIf.js"),
	"../pages/auth/login.tsx": () => import("./assets/login-BJmzuxon.js"),
	"../pages/auth/register.tsx": () => import("./assets/register-BAVPRHiN.js"),
	"../pages/auth/reset-password.tsx": () => import("./assets/reset-password-zrBmq4FR.js"),
	"../pages/dev/components.tsx": () => import("./assets/components-BR4DKYOC.js"),
	"../pages/public/compare.tsx": () => import("./assets/compare-CVplUcaK.js"),
	"../pages/public/developer.tsx": () => import("./assets/developer-hiH935Sw.js"),
	"../pages/public/developers.tsx": () => import("./assets/developers-C4uV-z_Z.js"),
	"../pages/public/home.tsx": () => import("./assets/home-DQhnLDKW.js"),
	"../pages/public/page.tsx": () => import("./assets/page-wtmBN-DX.js"),
	"../pages/public/project.tsx": () => import("./assets/project-Ckk3MFs8.js"),
	"../pages/public/properties.tsx": () => import("./assets/properties-C0MdlSfY.js"),
	"../pages/public/rera.tsx": () => import("./assets/rera-BvNUm2xO.js")
});
/** Resolve an Inertia page name such as "public/home" to its lazily-loaded component. */
async function resolvePage(name) {
	const loader = pages[`../pages/${name}.tsx`];
	if (!loader) throw new Error(`Inertia page not found: ${name}`);
	return (await loader()).default;
}
function pageTitle(title, appName) {
	return title ? `${title} · ${appName}` : appName;
}
//#endregion
//#region resources/js/ssr.tsx
var appName = "PUNJIRAM";
var renderPage = (page) => createInertiaApp({
	page,
	render: ReactDOMServer.renderToString,
	title: (title) => pageTitle(title, appName),
	resolve: resolvePage,
	setup: ({ App, props }) => {
		const ziggy = props.initialPage.props.ziggy;
		globalThis.Ziggy = ziggy;
		globalThis.route = (name, params, absolute) => route(name, params, absolute, {
			...ziggy,
			location: new URL(ziggy.location)
		});
		return /* @__PURE__ */ jsx(App, { ...props });
	}
});
createServer(renderPage);
//#endregion
export { renderPage as default };

//# sourceMappingURL=ssr.js.map