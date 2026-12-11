(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "1828f925-c493-4483-b166-02c1b2c098de", e._sentryDebugIdIdentifier = "sentry-dbid-1828f925-c493-4483-b166-02c1b2c098de");
	} catch {}
})();
import { Button as e, CatalogAssignment as t, EmptyState as n, ModalFrame as r, ModalHeader as i, Note as a, __toESM as o, apiGet as s, apiSend as c, busyProps as l, errorMessage as u, require_jsx_runtime as d, require_react as f, spriteGlyph as p, t as m, useAction as h, useQuery as g } from "./peach-app.js";
// src/react/index/catalog-suggestions.tsx
var _ = /* @__PURE__ */ o(f(), 1), v = d(), y = (e, t = {}) => m(`catalog:classification.${e}`, t), b = p("search");
function x({ folder: o, recursive: d, close: f }) {
	let [p, x] = (0, _.useState)(null), [S, C] = (0, _.useState)(0), w = h(), T = g({
		queryKey: [
			"catalog-assignment-suggestions",
			o,
			d
		],
		queryFn: ({ signal: e }) => s(`/api/catalog-membership/suggestions?${new URLSearchParams({
			folder: o,
			recursive: d ? "1" : "0"
		})}`, e)
	}), E = (e) => {
		e.id ? x({
			group: e,
			target: {
				id: e.id,
				name: e.name
			}
		}) : w.run("create", (t) => c("/api/catalog-membership", {
			operation: "create",
			kind: e.kind,
			name: e.name
		}, "POST", t), (t) => x({
			group: e,
			target: t
		}));
	};
	if (p) return /* @__PURE__ */ (0, v.jsx)(t, {
		kind: p.group.kind,
		targets: [p.target],
		initialVideos: p.group.assets,
		close: () => x(null),
		onAdded: () => {
			x(null), T.refetch();
		}
	});
	let D = T.data?.groups || [], O = D.slice(S * 20, (S + 1) * 20);
	return /* @__PURE__ */ (0, v.jsx)(r, {
		isOpen: !0,
		onOpenChange: (e) => {
			!e && !w.busy && f();
		},
		width: "form",
		fitVisualViewport: !0,
		children: /* @__PURE__ */ (0, v.jsxs)("div", {
			className: "peach-react flex min-h-0 flex-col",
			children: [
				/* @__PURE__ */ (0, v.jsx)(i, {
					title: y("title"),
					description: y("description"),
					onClose: f,
					closeDisabled: !!w.busy
				}),
				/* @__PURE__ */ (0, v.jsxs)("div", {
					"data-modal-body": "footer",
					"data-modal-content": "",
					className: "flex flex-col gap-3 overflow-y-auto",
					children: [
						T.isPending ? /* @__PURE__ */ (0, v.jsx)("p", {
							role: "status",
							children: y("loading")
						}) : null,
						T.isError ? /* @__PURE__ */ (0, v.jsx)(a, {
							tone: "error",
							action: /* @__PURE__ */ (0, v.jsx)(e, {
								size: "small",
								variant: "secondary",
								onClick: () => void T.refetch(),
								children: m("catalog:shared.retryNow")
							}),
							children: u(T.error)
						}) : null,
						T.data ? /* @__PURE__ */ (0, v.jsxs)(v.Fragment, { children: [
							/* @__PURE__ */ (0, v.jsx)("p", {
								className: "text-body-2-regular text-text-secondary",
								children: y("summary", {
									count: T.data.checked,
									groups: D.length
								})
							}),
							T.data.truncated ? /* @__PURE__ */ (0, v.jsx)(a, {
								tone: "warning",
								children: y("truncated")
							}) : null,
							D.length ? null : /* @__PURE__ */ (0, v.jsx)(n, {
								icon: b,
								title: y("empty"),
								size: "compact",
								framed: !1,
								children: y("emptyHint")
							}),
							/* @__PURE__ */ (0, v.jsx)("ul", {
								className: "flex min-w-0 flex-col gap-4",
								children: O.map((t) => /* @__PURE__ */ (0, v.jsxs)("li", {
									className: "flex min-w-0 flex-col gap-2",
									children: [
										/* @__PURE__ */ (0, v.jsxs)("p", {
											className: "wrap-anywhere text-body-medium",
											children: [
												y(t.kind),
												" · ",
												t.name
											]
										}),
										/* @__PURE__ */ (0, v.jsxs)("p", {
											className: "text-caption-1-regular text-text-secondary",
											children: [y("videos", { count: t.assets.length }), t.tentative ? ` · ${y("tentative")}` : ""]
										}),
										/* @__PURE__ */ (0, v.jsx)("ul", {
											className: "flex min-w-0 flex-col gap-1 text-caption-1-regular text-text-secondary",
											children: t.assets.slice(0, 6).map((e) => /* @__PURE__ */ (0, v.jsxs)("li", {
												className: "wrap-anywhere",
												children: [/* @__PURE__ */ (0, v.jsx)("span", { children: e.name }), /* @__PURE__ */ (0, v.jsxs)("span", { children: [" — ", e.evidence.map((e) => `${y(e.source)}: ${e.value}`).join(" · ")] })]
											}, e.id))
										}),
										t.assets.length > 6 ? /* @__PURE__ */ (0, v.jsx)("p", {
											className: "text-caption-1-regular text-text-secondary",
											children: y("more", { count: t.assets.length - 6 })
										}) : null,
										/* @__PURE__ */ (0, v.jsx)(e, {
											variant: "secondary",
											size: "small",
											disabled: !!w.busy,
											onClick: () => E(t),
											...l(!!w.busy),
											children: y(t.id ? "select" : "createAndSelect")
										})
									]
								}, `${t.kind}:${t.id || t.name}`))
							}),
							S || D.length > 20 ? /* @__PURE__ */ (0, v.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, v.jsx)(e, {
									variant: "secondary",
									size: "small",
									disabled: !S,
									onClick: () => C(S - 1),
									children: m("catalog:membership.previous")
								}), /* @__PURE__ */ (0, v.jsx)(e, {
									variant: "secondary",
									size: "small",
									disabled: (S + 1) * 20 >= D.length,
									onClick: () => C(S + 1),
									children: m("catalog:membership.next")
								})]
							}) : null
						] }) : null,
						w.error ? /* @__PURE__ */ (0, v.jsx)(a, {
							tone: "error",
							children: w.error
						}) : null
					]
				}),
				/* @__PURE__ */ (0, v.jsx)("footer", {
					"data-modal-footer": "actions",
					children: /* @__PURE__ */ (0, v.jsx)(e, {
						variant: "secondary",
						disabled: !!w.busy,
						onClick: f,
						children: m("catalog:shared.close")
					})
				})
			]
		})
	});
}
export { x as CatalogSuggestions };

//# debugId=1828f925-c493-4483-b166-02c1b2c098de