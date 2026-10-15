import { n as cn } from "./utils-Dwg57jGR.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region resources/js/components/public/architecture-art.tsx
/**
* Quiet architectural illustration shown where a project has no photograph yet (the homepage
* design's photo slots). Decorative only; real photos replace it as soon as the team uploads them.
*/
function ArchitectureArt({ variant = "tower", className }) {
	const svg = "block size-full";
	if (variant === "courtyard") return /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 520 600",
		preserveAspectRatio: "xMidYMid slice",
		className: cn(svg, className),
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ jsx("rect", {
				width: "520",
				height: "600",
				fill: "#DCCFB8"
			}),
			/* @__PURE__ */ jsx("rect", {
				width: "520",
				height: "260",
				fill: "#EADFC9"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "40",
				y: "90",
				width: "180",
				height: "360",
				fill: "#CDBEA2"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "250",
				y: "40",
				width: "230",
				height: "410",
				fill: "#D6C8AE"
			}),
			/* @__PURE__ */ jsxs("g", {
				fill: "#5B6A55",
				opacity: ".5",
				children: [[
					120,
					180,
					240
				].map((y) => /* @__PURE__ */ jsx("rect", {
					x: "60",
					y,
					width: "140",
					height: "30",
					rx: "3"
				}, y)), [
					80,
					146,
					212,
					278
				].map((y) => /* @__PURE__ */ jsx("rect", {
					x: "270",
					y,
					width: "190",
					height: "34",
					rx: "3"
				}, y))]
			}),
			/* @__PURE__ */ jsx("rect", {
				y: "450",
				width: "520",
				height: "150",
				fill: "#B9C2A4"
			}),
			/* @__PURE__ */ jsxs("g", {
				fill: "#33503A",
				children: [
					/* @__PURE__ */ jsx("circle", {
						cx: "90",
						cy: "470",
						r: "48"
					}),
					/* @__PURE__ */ jsx("circle", {
						cx: "420",
						cy: "480",
						r: "58"
					}),
					/* @__PURE__ */ jsx("circle", {
						cx: "250",
						cy: "500",
						r: "40"
					})
				]
			})
		]
	});
	if (variant === "row") return /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 700 560",
		preserveAspectRatio: "xMidYMid slice",
		className: cn(svg, className),
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ jsx("rect", {
				width: "700",
				height: "560",
				fill: "#CFC0A3"
			}),
			/* @__PURE__ */ jsx("rect", {
				width: "700",
				height: "300",
				fill: "#E5D6BA"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "80",
				y: "70",
				width: "170",
				height: "400",
				fill: "#E9E0CE"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "290",
				y: "30",
				width: "170",
				height: "440",
				fill: "#DED2BC"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "500",
				y: "100",
				width: "150",
				height: "370",
				fill: "#E4DAC6"
			}),
			/* @__PURE__ */ jsxs("g", {
				fill: "#4D5C4A",
				opacity: ".45",
				children: [
					[
						100,
						150,
						200,
						250
					].map((y) => /* @__PURE__ */ jsx("rect", {
						x: "96",
						y,
						width: "138",
						height: "24"
					}, `a${y}`)),
					[
						60,
						110,
						160,
						210
					].map((y) => /* @__PURE__ */ jsx("rect", {
						x: "306",
						y,
						width: "138",
						height: "24"
					}, `b${y}`)),
					[130, 180].map((y) => /* @__PURE__ */ jsx("rect", {
						x: "516",
						y,
						width: "118",
						height: "24"
					}, `c${y}`))
				]
			}),
			/* @__PURE__ */ jsx("rect", {
				y: "440",
				width: "700",
				height: "120",
				fill: "#3A5240"
			})
		]
	});
	if (variant === "arch") return /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 520 270",
		preserveAspectRatio: "xMidYMid slice",
		className: cn(svg, className),
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ jsx("rect", {
				width: "520",
				height: "270",
				fill: "#E4D9C4"
			}),
			/* @__PURE__ */ jsx("path", {
				d: "M300 270V90q60-70 140 0v180z",
				fill: "#D2C4A8"
			}),
			/* @__PURE__ */ jsx("path", {
				d: "M330 270V110q40-40 80 0v160z",
				fill: "#5B6B57",
				opacity: ".35"
			})
		]
	});
	return /* @__PURE__ */ jsxs("svg", {
		viewBox: "0 0 520 680",
		preserveAspectRatio: "xMidYMid slice",
		className: cn(svg, className),
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ jsxs("defs", { children: [/* @__PURE__ */ jsxs("linearGradient", {
				id: "art-sky",
				x1: "0",
				y1: "0",
				x2: "0",
				y2: "1",
				children: [
					/* @__PURE__ */ jsx("stop", {
						offset: "0",
						stopColor: "#E9D9BD"
					}),
					/* @__PURE__ */ jsx("stop", {
						offset: ".55",
						stopColor: "#F1E4CC"
					}),
					/* @__PURE__ */ jsx("stop", {
						offset: "1",
						stopColor: "#D9C7A6"
					})
				]
			}), /* @__PURE__ */ jsxs("linearGradient", {
				id: "art-tower",
				x1: "0",
				y1: "0",
				x2: "1",
				y2: "0",
				children: [/* @__PURE__ */ jsx("stop", {
					offset: "0",
					stopColor: "#EDE5D6"
				}), /* @__PURE__ */ jsx("stop", {
					offset: "1",
					stopColor: "#CFC3AE"
				})]
			})] }),
			/* @__PURE__ */ jsx("rect", {
				width: "520",
				height: "680",
				fill: "url(#art-sky)"
			}),
			/* @__PURE__ */ jsx("circle", {
				cx: "392",
				cy: "196",
				r: "54",
				fill: "#F6E7C8"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "150",
				y: "150",
				width: "210",
				height: "530",
				fill: "url(#art-tower)"
			}),
			/* @__PURE__ */ jsx("g", {
				fill: "#B9AB92",
				children: [
					190,
					250,
					310,
					370,
					430,
					490,
					550
				].map((y) => /* @__PURE__ */ jsx("rect", {
					x: "150",
					y,
					width: "210",
					height: "6"
				}, y))
			}),
			/* @__PURE__ */ jsx("g", {
				fill: "#3E4A3F",
				opacity: ".55",
				children: [
					204,
					264,
					324,
					384,
					444
				].map((y, i) => /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("rect", {
					x: "166",
					y,
					width: i % 2 ? 104 : 60,
					height: "38",
					rx: "2"
				}), /* @__PURE__ */ jsx("rect", {
					x: i % 2 ? 284 : 240,
					y,
					width: i % 2 ? 60 : 104,
					height: "38",
					rx: "2"
				})] }, y))
			}),
			/* @__PURE__ */ jsxs("g", {
				fill: "#E8B87A",
				opacity: ".75",
				children: [
					/* @__PURE__ */ jsx("rect", {
						x: "240",
						y: "204",
						width: "40",
						height: "38",
						rx: "2"
					}),
					/* @__PURE__ */ jsx("rect", {
						x: "166",
						y: "384",
						width: "40",
						height: "38",
						rx: "2"
					}),
					/* @__PURE__ */ jsx("rect", {
						x: "296",
						y: "444",
						width: "48",
						height: "38",
						rx: "2"
					})
				]
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "40",
				y: "380",
				width: "110",
				height: "300",
				fill: "#DCD0BA"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "360",
				y: "330",
				width: "130",
				height: "350",
				fill: "#D3C5AC"
			}),
			/* @__PURE__ */ jsxs("g", {
				fill: "#2F4A37",
				children: [
					/* @__PURE__ */ jsx("ellipse", {
						cx: "70",
						cy: "600",
						rx: "70",
						ry: "64"
					}),
					/* @__PURE__ */ jsx("ellipse", {
						cx: "470",
						cy: "610",
						rx: "80",
						ry: "70"
					}),
					/* @__PURE__ */ jsx("ellipse", {
						cx: "250",
						cy: "650",
						rx: "140",
						ry: "50"
					})
				]
			}),
			/* @__PURE__ */ jsxs("g", {
				fill: "#3F5E46",
				children: [/* @__PURE__ */ jsx("ellipse", {
					cx: "120",
					cy: "630",
					rx: "50",
					ry: "40"
				}), /* @__PURE__ */ jsx("ellipse", {
					cx: "410",
					cy: "640",
					rx: "56",
					ry: "40"
				})]
			})
		]
	});
}
//#endregion
export { ArchitectureArt as t };

//# sourceMappingURL=architecture-art-D0wC53_R.js.map