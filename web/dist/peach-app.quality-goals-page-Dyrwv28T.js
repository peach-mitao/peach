(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "9faa946f-7056-4e05-8182-325114915c3f", e._sentryDebugIdIdentifier = "sentry-dbid-9faa946f-7056-4e05-8182-325114915c3f");
	} catch {}
})();
import { Button as e, CardTags as t, CatalogViewToggle as n, CloudDownloadDialog as r, EmptyState as i, FilterGlassRows as a, FilterSearch as o, Icon as s, IndexSearch as c, LOC as l, ListLibrary as u, OA as d, OpenDetailsIcon as f, QUALITY_GOALS_KEY as p, QueryErrorNote as m, QueueFilterChips as h, QueueIdentity as g, QueuePicture as _, QueueTable as v, SelectAllButton as y, SelectItemsIcon as b, SelectionDock as x, SortKeys as S, __toESM as C, enterPageSelection as w, exitPageSelection as ee, fetchQualityGoals as te, fmtDur as T, fmtSize as E, hasSelectionModifier as D, joinList as ne, previewUrl as O, providerIcon as re, pv as k, qualityGoalsSkeleton as ie, require_jsx_runtime as A, require_react as j, t as M, useCatalogView as ae, useDense as N, useLibraryTints as P, usePageSelection as oe, useQuery as se, useQueueSort as ce, useRectangleSelection as le, useWorkContextMenu as F } from "./peach-app.js";
import { Page as I } from "./peach-app.page-QAncjzM1.js";
import { JavBatchResources as ue } from "./peach-app.jav-batch-resources-CaAnfQzj.js";
// src/react/quality-goals/quality-goals-page.tsx
var L = /* @__PURE__ */ C(j(), 1), R = A(), z = (e) => (e || "").split(/\s*\/\s*/).map((e) => e.trim()).filter(Boolean);
function B(e, t) {
	return {
		code: e.code,
		title: t,
		origin: `asset:${e.id}`,
		searchReason: e.reason || "",
		duration: e.duration,
		cover: O(e)
	};
}
function V(e, t, n, r, i) {
	let a = [{
		id: "open",
		label: M("manage:hdUpgrades.viewEditions"),
		icon: f,
		run: n
	}, {
		id: "select",
		label: M(t ? "catalog:mediaActions.deselect" : "catalog:mediaActions.select"),
		icon: b,
		run: i
	}];
	return e.code && a.splice(1, 0, {
		id: "search",
		label: M("manage:resourceSearch.searchTorrents"),
		icon: k,
		run: r
	}), a;
}
function de({ item: n, openItem: r, searchResources: i, javTitleHtml: a, javDisplayName: o, srcBadge: c, picked: d, onPick: f, selecting: p }) {
	let m = F(), h = N(), [g, _] = (0, L.useState)(!1), v = () => r(n.id), y = o(n), b = () => i(B(n, y)), x = {
		key: n.id,
		operations: V(n, d, v, b, () => f(!d))
	}, S = P(), C = n.library_id && S.get(n.library_id)?.color ? n.library_id : void 0;
	return /* @__PURE__ */ (0, R.jsxs)("article", {
		"data-media-card": "",
		"data-jav-card": "",
		"data-queue-card": "",
		"data-goal-id": n.id,
		"data-rectangle-key": n.id,
		"data-library": C,
		"data-selected": d ? "" : void 0,
		onContextMenu: (e) => m.onContextMenu(e, x),
		onKeyDown: (e) => m.onKeyDown(e, x),
		onClickCapture: (e) => {
			e.target.closest("[data-work-context-menu]") || (p || D(e)) && (e.preventDefault(), e.stopPropagation(), f(!d));
		},
		children: [
			m.menu,
			/* @__PURE__ */ (0, R.jsxs)("button", {
				type: "button",
				"data-media-pic": "",
				onClick: v,
				"aria-label": M("manage:hdUpgrades.openVideo", { title: y }),
				style: { "--card-ratio": "1.7777777777777777" },
				children: [
					g ? /* @__PURE__ */ (0, R.jsx)("span", {
						"data-media-nopic": "",
						children: M("manage:hdUpgrades.noPreview")
					}) : /* @__PURE__ */ (0, R.jsx)("span", {
						"data-media-art": "thumb",
						children: /* @__PURE__ */ (0, R.jsx)("img", {
							className: "absolute inset-0 size-full object-contain",
							src: O(n),
							alt: "",
							loading: "lazy",
							"data-goal-cover": "",
							onError: () => _(!0)
						})
					}),
					/* @__PURE__ */ (0, R.jsx)("span", {
						"data-media-badge": "",
						dangerouslySetInnerHTML: { __html: c(n.location, n.cost) }
					}),
					Number(n.duration) > 0 ? /* @__PURE__ */ (0, R.jsx)("span", {
						"data-media-duration": "",
						children: T(n.duration)
					}) : null,
					/* @__PURE__ */ (0, R.jsx)("span", {
						"data-media-check": "",
						children: /* @__PURE__ */ (0, R.jsx)(s, { name: "check" })
					})
				]
			}),
			/* @__PURE__ */ (0, R.jsx)("div", {
				"data-media-meta": "",
				children: /* @__PURE__ */ (0, R.jsxs)("div", {
					"data-media-text": "",
					children: [
						/* @__PURE__ */ (0, R.jsx)("button", {
							type: "button",
							"data-media-title": "",
							onClick: v,
							title: y,
							dangerouslySetInnerHTML: { __html: a(n) }
						}),
						/* @__PURE__ */ (0, R.jsxs)("div", {
							"data-media-byline": "",
							children: [/* @__PURE__ */ (0, R.jsx)("span", {
								"data-media-who": "",
								children: n.library_id ? /* @__PURE__ */ (0, R.jsx)(u, { item: n }) : l[n.location] ?? n.location
							}), /* @__PURE__ */ (0, R.jsx)("span", {
								"data-media-facts": "",
								children: /* @__PURE__ */ (0, R.jsxs)("span", {
									"data-media-size": "",
									children: [/* @__PURE__ */ (0, R.jsx)(s, { name: "hard-drive" }), Number(n.size) > 0 ? E(Number(n.size)) : M("manage:hdUpgrades.unknownSize")]
								})
							})]
						}),
						/* @__PURE__ */ (0, R.jsx)(t, {
							tags: z(n.reason),
							label: (e) => e,
							readOnly: !0,
							title: n.reason || void 0
						})
					]
				})
			}),
			/* @__PURE__ */ (0, R.jsxs)("div", {
				"data-jav-actions": "",
				className: "flex flex-wrap gap-2",
				children: [n.code ? /* @__PURE__ */ (0, R.jsx)(e, {
					variant: "secondary",
					size: h ? "small" : "medium",
					onClick: b,
					children: M("manage:resourceSearch.searchTorrents")
				}) : null, /* @__PURE__ */ (0, R.jsx)(e, {
					variant: "secondary",
					size: h ? "small" : "medium",
					onClick: v,
					children: M("manage:hdUpgrades.viewEditions")
				})]
			})
		]
	});
}
function H({ toast: t, ...s }) {
	let [f, b] = (0, L.useState)(null), [C, D] = (0, L.useState)(/* @__PURE__ */ new Map()), k = oe(() => D(/* @__PURE__ */ new Map())), [A, j] = (0, L.useState)(null), N = ae(), [P, F] = (0, L.useState)({}), H = JSON.stringify(P), U = H !== "{}", [W, fe] = (0, L.useState)(""), G = (e) => {
		fe(e), D(/* @__PURE__ */ new Map());
	}, K = se({
		queryKey: U || W ? [
			...p,
			H,
			W
		] : p,
		queryFn: ({ signal: e }) => te(e, U ? P : void 0, W),
		placeholderData: (e) => e
	}), q = ce("quality-goals", {
		size: (e) => Number(e.size || 0),
		dur: (e) => Number(e.duration || 0),
		new: (e) => e.id
	}), J = K.data, Y = q.sort(J?.items || []), X = (e, t) => {
		e.length && w();
		let n = new Set(e);
		D((e) => new Map([...t ? e : [], ...Y.filter((e) => n.has(e.id)).map((e) => [e.id, e])]));
	}, pe = le(!K.isFetching && !K.isError ? (e, t) => X(e.map(Number), t) : void 0, { selecting: k });
	if (K.isPending) return /* @__PURE__ */ (0, R.jsx)(I, { children: /* @__PURE__ */ (0, R.jsx)("div", {
		inert: !0,
		dangerouslySetInnerHTML: { __html: ie(M("shell:spinner.loading")) }
	}) });
	if (!J) return /* @__PURE__ */ (0, R.jsx)(I, { children: /* @__PURE__ */ (0, R.jsx)(m, {
		titleKey: "manage:hdUpgrades.loadFailed",
		query: K
	}) });
	if (!Y.length && N !== "list" && !U && !W) return /* @__PURE__ */ (0, R.jsx)(I, { children: /* @__PURE__ */ (0, R.jsx)(i, {
		icon: d,
		title: M("manage:hdUpgrades.emptyTitle"),
		children: M("manage:hdUpgrades.emptyBody")
	}) });
	let Z = [...C.values()], Q = Z.filter((e) => e.code), me = (e) => {
		K.isFetching || K.isError || (e && w(), D((t) => {
			let n = new Map(t);
			for (let t of Y) e ? n.set(t.id, t) : n.delete(t.id);
			return n;
		}));
	}, $ = (e, t) => {
		t && w(), D((n) => {
			let r = new Map(n), i = Y.find((t) => t.id === e);
			return t && i ? r.set(e, i) : r.delete(e), r;
		});
	};
	return /* @__PURE__ */ (0, R.jsxs)("div", {
		"data-quality-goals": "",
		className: "mx-auto w-full max-w-board",
		children: [
			/* @__PURE__ */ (0, R.jsx)(a, {
				label: M("manage:hdUpgrades.summaryLabel"),
				topLabel: M("manage:hdUpgrades.summaryLabel"),
				top: null,
				attrs: {
					"data-catalog-frame": "",
					"data-filter-frame": ""
				},
				bottomClassName: "min-h-12",
				bottom: /* @__PURE__ */ (0, R.jsxs)(R.Fragment, { children: [/* @__PURE__ */ (0, R.jsxs)("span", {
					"data-catalog-summary": "",
					children: [
						/* @__PURE__ */ (0, R.jsxs)("span", {
							"data-catalog-readout": "",
							role: "status",
							children: [
								M("manage:hdUpgrades.summaryLabel"),
								" · ",
								M("manage:hdUpgrades.videoCount", { count: Number(J.total || 0) })
							]
						}),
						N === "cards" && /* @__PURE__ */ (0, R.jsx)(o, {
							label: M("manage:hdUpgrades.search"),
							value: W,
							onQuery: G
						}),
						/* @__PURE__ */ (0, R.jsx)(y, {
							label: M("manage:hdUpgrades.selectAll"),
							picked: Y.filter((e) => C.has(e.id)).length,
							total: Y.length,
							onChange: me
						})
					]
				}), /* @__PURE__ */ (0, R.jsxs)("span", {
					"data-entity-sorts": "",
					children: [/* @__PURE__ */ (0, R.jsx)(n, {}), /* @__PURE__ */ (0, R.jsx)(S, {
						sorts: q.sorts,
						onReset: (e) => {
							q.setSorting([]), F((t) => {
								let n = { ...t };
								return delete n[e], n;
							});
						},
						onSort: q.onSort
					})]
				})] })
			}),
			N === "cards" && U ? /* @__PURE__ */ (0, R.jsx)("div", {
				className: "mb-4",
				children: /* @__PURE__ */ (0, R.jsx)(h, {
					table: "quality-goals",
					filters: P,
					onChange: F,
					valueLabel: (e, t) => e === "source" ? l[t] ?? t : t
				})
			}) : null,
			N === "list" ? /* @__PURE__ */ (0, R.jsx)(v, {
				table: "quality-goals",
				search: /* @__PURE__ */ (0, R.jsx)(c, {
					fullWidth: !0,
					label: M("manage:hdUpgrades.search"),
					value: W,
					onQuery: G
				}),
				label: M("manage:hdUpgrades.summaryLabel"),
				items: Y,
				selected: new Set(C.keys()),
				selecting: k,
				contextOperations: (e) => V(e, C.has(e.id), () => s.openItem(e.id), () => b(B(e, s.javDisplayName(e))), () => $(e.id, !C.has(e.id))),
				busy: K.isFetching,
				filters: {
					values: P,
					facets: J.column_facets ?? {},
					onChange: F
				},
				filterColumns: {
					size: {
						range: "size",
						value: (e) => e.size
					},
					dur: {
						range: "duration",
						value: (e) => e.duration || null
					},
					source: {
						values: (e) => e.location,
						option: (e) => {
							let t = re(e);
							return {
								label: l[e] || e,
								leading: /* @__PURE__ */ (0, R.jsx)(t, {})
							};
						}
					},
					reason: {
						values: (e) => z(e.reason),
						option: (e) => ({ label: e === "none" ? M("cleanup:shared.none") : e })
					}
				},
				sort: {
					options: q.sorts.map(({ key: e, label: t }) => ({
						id: e,
						label: t
					})),
					sorting: q.sorting,
					onChange: q.setSorting
				},
				rowLabel: (e) => M("manage:hdUpgrades.selectVideo", { title: s.javDisplayName(e) }),
				onPick: (e, t) => $(e.id, t),
				onPickAll: me,
				onRectangle: X,
				cells: {
					name: (e) => /* @__PURE__ */ (0, R.jsx)(g, {
						name: s.javDisplayName(e),
						onOpen: () => s.openItem(e.id),
						picture: /* @__PURE__ */ (0, R.jsx)(_, {
							src: O(e),
							glyph: "film"
						})
					}),
					library: (e) => /* @__PURE__ */ (0, R.jsx)(u, { item: e }),
					source: (e) => /* @__PURE__ */ (0, R.jsxs)("span", {
						className: "inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, R.jsx)("span", {
							className: "contents",
							dangerouslySetInnerHTML: { __html: s.srcBadge(e.location, e.cost) }
						}), l[e.location] ?? e.location]
					}),
					dur: (e) => T(e.duration) || "—",
					size: (e) => Number(e.size) > 0 ? E(Number(e.size)) : "—",
					reason: (e) => e.reason || "—",
					actions: (t) => /* @__PURE__ */ (0, R.jsxs)("span", {
						className: "flex gap-2",
						children: [t.code ? /* @__PURE__ */ (0, R.jsx)(e, {
							variant: "secondary",
							size: "small",
							onClick: () => b(B(t, s.javDisplayName(t))),
							children: M("manage:resourceSearch.searchTorrents")
						}) : null, /* @__PURE__ */ (0, R.jsx)(e, {
							variant: "secondary",
							size: "small",
							onClick: () => s.openItem(t.id),
							children: M("manage:hdUpgrades.viewEditions")
						})]
					})
				}
			}) : Y.length ? /* @__PURE__ */ (0, R.jsx)("div", {
				"data-media-grid": "",
				"data-select-mode": k ? "" : void 0,
				...pe,
				children: Y.map((e) => /* @__PURE__ */ (0, R.jsx)(de, {
					item: e,
					...s,
					searchResources: b,
					picked: C.has(e.id),
					onPick: (t) => $(e.id, t),
					selecting: k
				}, e.id))
			}) : /* @__PURE__ */ (0, R.jsx)(i, {
				icon: d,
				title: M("shell:dataTable.empty"),
				children: null
			}),
			/* @__PURE__ */ (0, R.jsxs)(x, {
				visible: Z.length > 0,
				label: M("manage:hdUpgrades.dockLabel"),
				count: M("manage:hdUpgrades.selectedCount", { count: Z.length }),
				actions: [],
				children: [/* @__PURE__ */ (0, R.jsx)(e, {
					size: "small",
					variant: "secondary",
					disabled: !Q.length,
					onClick: () => j(Q.map((e) => ({
						id: e.id,
						code: e.code,
						title: s.javDisplayName(e),
						studio: e.studio,
						release_date: e.release_date,
						performers: e.performers?.length ? ne(e.performers) : void 0,
						cover: e.has_cover || e.has_thumb ? O(e) : void 0
					}))),
					children: M("manage:resourceSearch.searchTorrents")
				}), /* @__PURE__ */ (0, R.jsx)(e, {
					size: "small",
					variant: "ghost",
					onClick: ee,
					children: M("manage:hdUpgrades.clearSelection")
				})]
			}),
			/* @__PURE__ */ (0, R.jsx)(ue, {
				items: A,
				close: () => j(null),
				readOnly: !1,
				receipt: t
			}),
			K.isError ? /* @__PURE__ */ (0, R.jsx)(m, {
				titleKey: "manage:hdUpgrades.loadFailed",
				query: K
			}) : null,
			Number(J.total || 0) > Y.length ? /* @__PURE__ */ (0, R.jsx)("p", {
				className: "mt-6 text-center text-caption-1-regular text-text-secondary",
				children: M("manage:hdUpgrades.showingFirst", {
					shown: Y.length.toLocaleString(),
					count: Number(J.total)
				})
			}) : null,
			/* @__PURE__ */ (0, R.jsx)(r, {
				prefill: f,
				close: () => b(null),
				receipt: t
			})
		]
	});
}
export { H as QualityGoalsPage };

//# debugId=9faa946f-7056-4e05-8182-325114915c3f