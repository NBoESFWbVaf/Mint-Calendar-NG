import React from 'react';
import * as import_jsx_runtime from 'react/jsx-runtime';
import { WeatherIconKind } from '../types/calendar';

export interface WeatherIconProps {
  kind: WeatherIconKind;
  className?: string;
}

/**
* Custom multi-tone SVG weather icon set matching the bundled
* icons/weather-*.svg files exported into the Cinnamon applet archive 1:1.
*/
export const WeatherIcon: React.FC<WeatherIconProps> = ({ kind, className = "w-5 h-5" }) => {
	switch (kind) {
		case "clear-day": return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
				cx: "12",
				cy: "12",
				r: "5",
				fill: "#FBBF24",
				stroke: "#D97706",
				strokeWidth: "1.3"
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
				stroke: "#F59E0B",
				strokeWidth: "1.8",
				strokeLinecap: "round",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "12",
						y1: "2.2",
						x2: "12",
						y2: "4.4"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "12",
						y1: "19.6",
						x2: "12",
						y2: "21.8"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "2.2",
						y1: "12",
						x2: "4.4",
						y2: "12"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "19.6",
						y1: "12",
						x2: "21.8",
						y2: "12"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "5.07",
						y1: "5.07",
						x2: "6.63",
						y2: "6.63"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "17.37",
						y1: "17.37",
						x2: "18.93",
						y2: "18.93"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "18.93",
						y1: "5.07",
						x2: "17.37",
						y2: "6.63"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "6.63",
						y1: "17.37",
						x2: "5.07",
						y2: "18.93"
					})
				]
			})]
		});
		case "clear-night": return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className,
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M19.2 14.7A7.4 7.4 0 0 1 9.3 4.8a7.4 7.4 0 1 0 9.9 9.9Z",
					fill: "#818CF8",
					stroke: "#4F46E5",
					strokeWidth: "1.3",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "17.5",
					cy: "5.5",
					r: "1.1",
					fill: "#FCD34D"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "20.2",
					cy: "9.2",
					r: "0.8",
					fill: "#FDE68A"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "14.5",
					cy: "3.6",
					r: "0.7",
					fill: "#FDE68A"
				})
			]
		});
		case "partly-cloudy-day": return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className,
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "9.2",
					cy: "9.2",
					r: "3.8",
					fill: "#FBBF24",
					stroke: "#D97706",
					strokeWidth: "1.2"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("g", {
					stroke: "#F59E0B",
					strokeWidth: "1.5",
					strokeLinecap: "round",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("line", {
							x1: "9.2",
							y1: "2.4",
							x2: "9.2",
							y2: "3.9"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("line", {
							x1: "2.4",
							y1: "9.2",
							x2: "3.9",
							y2: "9.2"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("line", {
							x1: "4.4",
							y1: "4.4",
							x2: "5.5",
							y2: "5.5"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("line", {
							x1: "14",
							y1: "4.4",
							x2: "12.9",
							y2: "5.5"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("line", {
							x1: "4.4",
							y1: "14",
							x2: "5.5",
							y2: "12.9"
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M8.5 19.2h9.2a3.6 3.6 0 0 0 .5-7.16A5.2 5.2 0 0 0 8.1 11a4.1 4.1 0 0 0 .4 8.2Z",
					fill: "#E2E8F0",
					stroke: "#64748B",
					strokeWidth: "1.3",
					strokeLinejoin: "round"
				})
			]
		});
		case "partly-cloudy-night": return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className,
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M12.9 10.6A4.8 4.8 0 0 1 6.6 4.3a4.8 4.8 0 1 0 6.3 6.3Z",
					fill: "#818CF8",
					stroke: "#4F46E5",
					strokeWidth: "1.2",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "14.6",
					cy: "4.4",
					r: "0.9",
					fill: "#FCD34D"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M8.5 19.2h9.2a3.6 3.6 0 0 0 .5-7.16A5.2 5.2 0 0 0 8.1 11a4.1 4.1 0 0 0 .4 8.2Z",
					fill: "#CBD5E1",
					stroke: "#64748B",
					strokeWidth: "1.3",
					strokeLinejoin: "round"
				})
			]
		});
		case "fog": return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("path", {
				d: "M6.6 13.4h10.8a3.2 3.2 0 0 0 .45-6.36A4.9 4.9 0 0 0 8.2 6.1a3.7 3.7 0 0 0-1.6 7.3Z",
				fill: "#CBD5E1",
				stroke: "#64748B",
				strokeWidth: "1.3",
				strokeLinejoin: "round"
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
				stroke: "#64748B",
				strokeWidth: "1.7",
				strokeLinecap: "round",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("line", {
					x1: "4.2",
					y1: "16.4",
					x2: "19.8",
					y2: "16.4"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("line", {
					x1: "6",
					y1: "19.4",
					x2: "18",
					y2: "19.4",
					stroke: "#94A3B8"
				})]
			})]
		});
		case "drizzle": return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("path", {
				d: "M6.8 14.2h10.4a3.3 3.3 0 0 0 .46-6.56A5 5 0 0 0 7.9 6.7a3.8 3.8 0 0 0-1.1 7.5Z",
				fill: "#CBD5E1",
				stroke: "#64748B",
				strokeWidth: "1.3",
				strokeLinejoin: "round"
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
				stroke: "#38BDF8",
				strokeWidth: "1.7",
				strokeLinecap: "round",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "8.4",
						y1: "17",
						x2: "7.5",
						y2: "19.4"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "12.6",
						y1: "17",
						x2: "11.7",
						y2: "19.4"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "16.8",
						y1: "17",
						x2: "15.9",
						y2: "19.4"
					})
				]
			})]
		});
		case "rain": return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("path", {
				d: "M6.6 13.8h10.8a3.3 3.3 0 0 0 .46-6.56A5 5 0 0 0 7.8 6.3a3.8 3.8 0 0 0-1.2 7.5Z",
				fill: "#94A3B8",
				stroke: "#475569",
				strokeWidth: "1.3",
				strokeLinejoin: "round"
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
				stroke: "#0EA5E9",
				strokeWidth: "1.8",
				strokeLinecap: "round",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "8",
						y1: "16.4",
						x2: "6.6",
						y2: "20.6"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "12.4",
						y1: "16.4",
						x2: "11",
						y2: "20.6"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("line", {
						x1: "16.8",
						y1: "16.4",
						x2: "15.4",
						y2: "20.6"
					})
				]
			})]
		});
		case "snow": return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("path", {
				d: "M6.8 13.8h10.4a3.3 3.3 0 0 0 .46-6.56A5 5 0 0 0 7.9 6.3a3.8 3.8 0 0 0-1.1 7.5Z",
				fill: "#E2E8F0",
				stroke: "#64748B",
				strokeWidth: "1.3",
				strokeLinejoin: "round"
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("g", {
				fill: "#38BDF8",
				stroke: "#0284C7",
				strokeWidth: "0.6",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "8",
						cy: "17.2",
						r: "1.2"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "12",
						cy: "19.4",
						r: "1.2"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "16",
						cy: "17.2",
						r: "1.2"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "10",
						cy: "21",
						r: "0.9"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
						cx: "14.2",
						cy: "21",
						r: "0.9"
					})
				]
			})]
		});
		case "storm": return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className,
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("path", {
					d: "M6.4 13.6h11.2a3.2 3.2 0 0 0 .45-6.36A4.9 4.9 0 0 0 8 6.2a3.7 3.7 0 0 0-1.6 7.4Z",
					fill: "#64748B",
					stroke: "#334155",
					strokeWidth: "1.3",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("polygon", {
					points: "12.8,11.8 9.2,17.2 12.1,17.2 10.9,21.6 15.6,15.6 12.6,15.6",
					fill: "#FACC15",
					stroke: "#CA8A04",
					strokeWidth: "0.9",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("line", {
					x1: "6.8",
					y1: "16.4",
					x2: "5.8",
					y2: "19.2",
					stroke: "#38BDF8",
					strokeWidth: "1.6",
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("line", {
					x1: "17.8",
					y1: "16.4",
					x2: "16.8",
					y2: "19.2",
					stroke: "#38BDF8",
					strokeWidth: "1.6",
					strokeLinecap: "round"
				})
			]
		});
		default: return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("path", {
				d: "M10.2 14.5h8.2a3.1 3.1 0 0 0 .4-6.17A4.4 4.4 0 0 0 10.3 7.5a3.5 3.5 0 0 0-.1 7Z",
				fill: "#94A3B8",
				stroke: "#475569",
				strokeWidth: "1.2",
				strokeLinejoin: "round"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("path", {
				d: "M6.8 18.8h10a3.7 3.7 0 0 0 .5-7.36A5.3 5.3 0 0 0 7 10.4a4.2 4.2 0 0 0-.2 8.4Z",
				fill: "#E2E8F0",
				stroke: "#64748B",
				strokeWidth: "1.3",
				strokeLinejoin: "round"
			})]
		});
	}
};
