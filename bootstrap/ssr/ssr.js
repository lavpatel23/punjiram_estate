import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import ReactDOMServer from "react-dom/server";
import { route } from "ziggy-js";
import { jsx } from "react/jsx-runtime";
//#region resources/js/lib/pages.ts
var pages = /* #__PURE__ */ Object.assign({
	"../pages/account/comparisons.tsx": () => import("./assets/comparisons-Df-7a4qd.js"),
	"../pages/account/dashboard.tsx": () => import("./assets/dashboard-BtJFoSOH.js"),
	"../pages/account/documents.tsx": () => import("./assets/documents-D_MNQM0T.js"),
	"../pages/account/enquiries.tsx": () => import("./assets/enquiries-DnZwGdMx.js"),
	"../pages/account/profile.tsx": () => import("./assets/profile-uZuC4lS2.js"),
	"../pages/account/saved.tsx": () => import("./assets/saved-48Q6ibnG.js"),
	"../pages/admin/amenities/index.tsx": () => import("./assets/amenities-Bd6bRb22.js"),
	"../pages/admin/audit/index.tsx": () => import("./assets/audit-CeE4ZE0u.js"),
	"../pages/admin/brand-suggestions/index.tsx": () => import("./assets/brand-suggestions-pcP5ciIK.js"),
	"../pages/admin/categories/index.tsx": () => import("./assets/categories-BmZnzPJV.js"),
	"../pages/admin/dashboard.tsx": () => import("./assets/dashboard-CXcfnPaM.js"),
	"../pages/admin/data-entry/index.tsx": () => import("./assets/data-entry-KOmJPZs_.js"),
	"../pages/admin/developers/edit.tsx": () => import("./assets/edit-CzGpm3t4.js"),
	"../pages/admin/developers/index.tsx": () => import("./assets/developers-DV-7v-pq.js"),
	"../pages/admin/imports/index.tsx": () => import("./assets/imports-BIAlzUlB.js"),
	"../pages/admin/leads/index.tsx": () => import("./assets/leads-YoTLhX4q.js"),
	"../pages/admin/leads/show.tsx": () => import("./assets/show-B19CunRp.js"),
	"../pages/admin/legal-cases/index.tsx": () => import("./assets/legal-cases-B0esVha7.js"),
	"../pages/admin/legal-cases/show.tsx": () => import("./assets/show-BdNfazLw.js"),
	"../pages/admin/localities/index.tsx": () => import("./assets/localities-Cr4Chq2e.js"),
	"../pages/admin/projects/edit.tsx": () => import("./assets/edit-DSDdmYKv.js"),
	"../pages/admin/projects/index.tsx": () => import("./assets/projects-B43VVnlD.js"),
	"../pages/admin/projects/new.tsx": () => import("./assets/new-DSoDv4aY.js"),
	"../pages/admin/public-records/index.tsx": () => import("./assets/public-records-DKfHDns2.js"),
	"../pages/admin/rera-changes/index.tsx": () => import("./assets/rera-changes-ClwXRO64.js"),
	"../pages/admin/review/index.tsx": () => import("./assets/review-CghVtH4O.js"),
	"../pages/admin/review/show.tsx": () => import("./assets/show-fO1lbFnC.js"),
	"../pages/admin/staff/index.tsx": () => import("./assets/staff-B79tdyXQ.js"),
	"../pages/auth/forgot-password.tsx": () => import("./assets/forgot-password-dntm7Sra.js"),
	"../pages/auth/login.tsx": () => import("./assets/login-BryzGv7E.js"),
	"../pages/auth/register.tsx": () => import("./assets/register-DFdMc8QY.js"),
	"../pages/auth/reset-password.tsx": () => import("./assets/reset-password-pJ__XZAM.js"),
	"../pages/dev/components.tsx": () => import("./assets/components-LKf4LEG0.js"),
	"../pages/public/compare.tsx": () => import("./assets/compare-DddrIWQb.js"),
	"../pages/public/developer.tsx": () => import("./assets/developer-Bef8uNgi.js"),
	"../pages/public/developers.tsx": () => import("./assets/developers-D5UC1bMH.js"),
	"../pages/public/home.tsx": () => import("./assets/home-OOFtOt5b.js"),
	"../pages/public/page.tsx": () => import("./assets/page-D2gB69yv.js"),
	"../pages/public/project.tsx": () => import("./assets/project-CDEfSBnP.js"),
	"../pages/public/properties.tsx": () => import("./assets/properties-_YVy2AIo.js"),
	"../pages/public/rera.tsx": () => import("./assets/rera-BnA-T_NP.js")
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