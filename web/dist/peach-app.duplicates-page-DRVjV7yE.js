(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "ddd608dc-8fed-476f-9ccc-555412b91944", e._sentryDebugIdIdentifier = "sentry-dbid-ddd608dc-8fed-476f-9ccc-555412b91944");
	} catch {}
})();
import { Button as e, Checkbox as t, DUPLICATES_KEY as n, DeleteIcon as r, EmptyState as i, FilterActionButton as a, FilterGlassRows as o, FilterSearch as s, ImageWithFallback as ee, JZ as c, KEEP_LABELS as l, KEPT_DUPLICATES_KEY as u, LOC as d, MEDIA_SOURCES_KEY as f, MEDIA_SOURCE_ICONS as p, Note as m, OpenDetailsIcon as h, QueryErrorNote as g, SelectAllButton as te, SelectItemsIcon as ne, SelectionDock as re, SortKeys as ie, SourceLabel as ae, SourceMark as _, TRASH_KEY as v, __toESM as oe, batchOperate as y, bulkCloudPreferences as se, busyProps as ce, cardClass as b, cloudLocations as le, confirmModal as ue, coverUrl as de, cx as x, duplicateVictims as fe, duplicatesSkeleton as pe, enterPageSelection as me, errorMessage as he, exitPageSelection as ge, fetchDuplicates as _e, fetchKeptDuplicates as ve, fetchMediaSources as ye, fmtDur as be, fmtSize as S, groupKey as C, keepGroup as xe, keepGroups as w, mixedCloudPreferences as Se, queryClient as Ce, qx as we, require_jsx_runtime as T, require_react as E, runBulkAction as Te, selectedKeepPlan as Ee, selectedTrashPlan as De, spriteGlyph as D, t as O, useMutation as Oe, usePageSelection as ke, useQuery as Ae, useQueueSort as je, useRectangleSelection as Me, useWorkContextMenu as Ne, victimBytes as k } from "./peach-app.js";
import { ComparisonText as A } from "./peach-app.comparison-text-CyF--PA8.js";
// src/react/components/filename-comparison.tsx
var j = /* @__PURE__ */ oe(E(), 1), M = T();
function N({ value: e, reference: t, onOpen: n }) {
	return /* @__PURE__ */ (0, M.jsx)("button", {
		type: "button",
		onClick: n,
		title: e,
		"aria-label": e,
		"data-duplicate-filename": "",
		onCopy: (t) => {
			t.clipboardData.setData("text/plain", e), t.preventDefault();
		},
		className: "min-w-0 cursor-pointer rounded-lg py-0.5 wrap-anywhere text-left text-body-regular underline-offset-4 hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring",
		children: /* @__PURE__ */ (0, M.jsx)(A, {
			value: e,
			reference: t
		})
	});
}
// src/react/duplicates/duplicates-page.tsx
var P = D("play"), Pe = D("file-stack"), Fe = x(b({
	padding: "none",
	radius: "surface",
	className: "mb-6 overflow-hidden"
}), "bg-group-surface"), F = "inline-flex h-6 items-center rounded-sm px-1.5 text-caption-1-regular", I = "rounded-sm px-2 py-0.5 text-caption-1-regular", L = "font-mono text-caption-1-regular text-text-secondary", R = () => {
	Ce.invalidateQueries({ queryKey: n }), Ce.invalidateQueries({
		queryKey: v,
		exact: !0
	});
}, z = (e) => e.reduce((e, t) => e + t.files.length, 0);
function B(e, t) {
	let n = [];
	return {
		key: `keep-${e}`,
		label: t,
		reversal: "undo",
		danger: e === "all",
		holdToConfirm: !0,
		confirm: (t) => {
			let n = fe(t, e);
			return {
				title: O("cleanup:duplicates.moveToTrash"),
				danger: e === "all",
				body: O("cleanup:duplicates.trashBody", {
					count: n.length,
					groups: t.length,
					keep: l[e] ?? l.largest,
					size: S(k(t, n))
				})
			};
		},
		run: async (t) => (n = fe(t, e), await y(n, "dispose"), R(), async () => {
			await y(n, "restore"), R();
		}),
		receipt: () => O("cleanup:duplicates.movedToTrash", { count: n.length })
	};
}
var Ie = (e) => ({
	key: "keep-all",
	label: e,
	reversal: "undo",
	confirm: (e) => ({
		title: O("cleanup:duplicates.markKeepAll"),
		body: O("cleanup:duplicates.keepAllBody", {
			count: e.length,
			files: z(e)
		}),
		recovery: O("cleanup:duplicates.keepAllRecovery")
	}),
	run: async (e) => (await w(e, !0), R(), async () => {
		await w(e, !1), R();
	}),
	receipt: (e) => O("cleanup:duplicates.keptGroups", { count: e.length })
}), Le = (e) => ({
	key: "unkeep",
	label: e,
	reversal: "undo",
	confirm: (e) => ({
		title: O("cleanup:duplicates.unkeep"),
		body: O("cleanup:duplicates.unkeepBody", { count: e.length })
	}),
	run: async (e) => (await w(e, !1), R(), async () => {
		await w(e, !0), R();
	}),
	receipt: (e) => O("cleanup:duplicates.unkeptGroups", { count: e.length })
});
function Re(e, t) {
	let n = [];
	return {
		key: "keep-selected-files",
		label: t,
		reversal: "undo",
		holdToConfirm: !0,
		confirm: (t) => {
			let n = Ee(t, e);
			return {
				title: O("cleanup:duplicates.keepSelectedOnly"),
				body: O("cleanup:duplicates.keepSelectedBody", {
					kept: n.kept,
					groups: n.groups,
					count: n.victims.length,
					size: S(k(t, n.victims))
				})
			};
		},
		run: async (t) => (n = Ee(t, e).victims, await y(n, "dispose"), R(), async () => {
			await y(n, "restore"), R();
		}),
		receipt: () => O("cleanup:duplicates.movedToTrash", { count: n.length })
	};
}
function ze(e, t) {
	let n = [];
	return {
		key: "trash-selected-files",
		label: t,
		reversal: "undo",
		holdToConfirm: !0,
		confirm: (t) => {
			let n = De(t, e);
			return {
				title: O("cleanup:duplicates.moveToTrash"),
				danger: n.emptiesGroup,
				body: O("cleanup:duplicates.selectedTrashBody", {
					count: n.victims.length,
					size: S(k(t, n.victims)),
					remaining: n.remaining
				})
			};
		},
		run: async (t) => (n = De(t, e).victims, await y(n, "dispose"), R(), async () => {
			await y(n, "restore"), R();
		}),
		receipt: () => O("cleanup:duplicates.movedToTrash", { count: n.length })
	};
}
function Be(e) {
	return e.identical ? /* @__PURE__ */ (0, M.jsx)("span", {
		className: x(I, "text-notification-success-foreground"),
		children: O("cleanup:duplicates.sha1Match")
	}) : /* @__PURE__ */ (0, M.jsx)("span", {
		className: x(I, "text-text-secondary"),
		children: e.evidence === "same_code_short_copy" ? O("cleanup:duplicates.sameCodeShorter") : O("cleanup:duplicates.byDuration")
	});
}
function Ve({ file: n, reference: i, openItem: a, selected: o, onSelect: s, onKeep: c, onTrash: l, busy: u }) {
	let f = Ne(), m = () => a(n.id), g = [{
		id: "open",
		label: O("catalog:mediaActions.open"),
		icon: h,
		run: m
	}];
	s && g.push({
		id: "select",
		label: O(o ? "catalog:mediaActions.deselect" : "catalog:mediaActions.select"),
		icon: ne,
		run: () => s(!o)
	}), c && g.push({
		id: "keep",
		label: O("cleanup:duplicates.keepThisFile"),
		icon: we,
		disabled: u,
		run: c
	}), l && g.push({
		id: "trash",
		label: O("cleanup:duplicates.moveToTrash"),
		icon: r,
		danger: !0,
		disabled: u,
		run: l
	});
	let te = {
		key: n.id,
		operations: g
	}, re = d[n.location] || n.location || n.drive, ie = `/thumb?id=${n.id}&c=4`;
	return /* @__PURE__ */ (0, M.jsxs)("div", {
		"data-duplicate-file": n.id,
		"data-rectangle-key": n.id,
		className: "duplicate-row items-center gap-3 border-t border-separator-border px-5 py-4 max-compact:p-4",
		onContextMenu: (e) => f.onContextMenu(e, te),
		onKeyDown: (e) => f.onKeyDown(e, te),
		children: [
			f.menu,
			/* @__PURE__ */ (0, M.jsxs)("button", {
				type: "button",
				onClick: m,
				"aria-label": O("cleanup:duplicates.previewFile", { name: n.name }),
				className: "relative row-span-2 inline-grid aspect-16/10 w-full cursor-pointer place-items-center overflow-hidden rounded-2lg bg-media-placeholder text-text-secondary",
				children: [/* @__PURE__ */ (0, M.jsx)(P, {
					"aria-hidden": !0,
					className: "size-6"
				}), /* @__PURE__ */ (0, M.jsx)(ee, {
					src: n.has_cover ? de(n, 2) : ie,
					alt: "",
					loading: "lazy",
					fallbacks: n.has_cover ? [ie] : void 0,
					className: "absolute inset-0 size-full object-contain"
				})]
			}),
			/* @__PURE__ */ (0, M.jsxs)("span", {
				className: "flex min-w-0 items-start gap-2 max-duplicate-narrow:col-start-2 max-duplicate-narrow:-col-end-1",
				children: [s ? /* @__PURE__ */ (0, M.jsx)("span", {
					className: "flex h-6 shrink-0 items-center",
					children: /* @__PURE__ */ (0, M.jsx)(t, {
						slot: null,
						"aria-label": O("cleanup:duplicates.selectFile", { name: n.name }),
						isSelected: o,
						onChange: s
					})
				}) : null, /* @__PURE__ */ (0, M.jsxs)("span", {
					className: "flex min-h-6 min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1",
					children: [
						/* @__PURE__ */ (0, M.jsx)(N, {
							value: n.name,
							reference: i?.name,
							onOpen: m
						}),
						n.is_largest || n.is_longest || n.is_new ? /* @__PURE__ */ (0, M.jsxs)("span", {
							className: "flex max-w-full flex-wrap gap-1",
							children: [
								n.is_new ? /* @__PURE__ */ (0, M.jsx)("i", {
									className: x(F, "not-italic bg-background-primary-hover text-text-primary"),
									children: O("cleanup:duplicates.newCopy")
								}) : null,
								n.is_largest ? /* @__PURE__ */ (0, M.jsx)("i", {
									className: x(F, "not-italic bg-background-primary-hover text-text-secondary"),
									children: O("cleanup:duplicates.largest")
								}) : null,
								n.is_longest ? /* @__PURE__ */ (0, M.jsx)("i", {
									className: x(F, "not-italic bg-notification-success-background text-notification-success-foreground"),
									children: O("cleanup:duplicates.longest")
								}) : null
							]
						}) : null,
						c ? /* @__PURE__ */ (0, M.jsx)(e, {
							size: "xs",
							variant: "secondary",
							className: "shrink-0",
							"data-duplicate-keep-file": "",
							"data-copy-interact": "",
							disabled: u,
							onClick: c,
							"aria-label": O("cleanup:duplicates.keepNamedFile", { name: n.name }),
							children: /* @__PURE__ */ (0, M.jsx)("span", {
								className: "text-caption-1-regular",
								"data-copy-key": "cleanup.duplicates.keepThisFile",
								children: O("cleanup:duplicates.keepThisFile")
							})
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, M.jsxs)("span", {
				className: x(L, "flex min-w-0 items-center gap-1.5"),
				children: [/* @__PURE__ */ (0, M.jsx)(_, { mark: p[n.location] || "database" }), /* @__PURE__ */ (0, M.jsx)("span", {
					title: re,
					className: "min-w-0 truncate",
					children: re
				})]
			}),
			/* @__PURE__ */ (0, M.jsx)("span", {
				className: L,
				children: S(n.size || 0)
			}),
			/* @__PURE__ */ (0, M.jsx)("span", {
				className: L,
				children: be(n.duration)
			}),
			/* @__PURE__ */ (0, M.jsx)("span", {
				className: x(L, "col-start-2 -col-end-1 min-w-0 pt-0.5 wrap-anywhere max-duplicate-narrow:col-span-full"),
				children: /* @__PURE__ */ (0, M.jsx)(A, {
					value: n.path ?? "",
					reference: i?.path ?? void 0
				})
			})
		]
	});
}
function He({ children: e, commit: t, selecting: n }) {
	let r = Me(t, {
		selecting: n,
		items: "[data-duplicate-file][data-rectangle-key]"
	});
	return /* @__PURE__ */ (0, M.jsx)("div", {
		...r,
		children: e
	});
}
function V({ openItem: ee, toast: p, failure: h }) {
	let _ = Ne(), [v, oe] = (0, j.useState)("pending"), [b, de] = (0, j.useState)(""), be = Ae({
		queryKey: b ? [...n, b] : n,
		queryFn: ({ signal: e }) => _e(e, b),
		placeholderData: (e) => e
	}), w = Ae({
		queryKey: b ? [...u, b] : u,
		queryFn: ({ signal: e }) => ve(e, b),
		enabled: v === "kept",
		placeholderData: (e) => e
	}), Ce = Ae({
		queryKey: f,
		queryFn: ({ signal: e }) => ye(e)
	}), [T, E] = (0, j.useState)(""), [D, A] = (0, j.useState)(/* @__PURE__ */ new Set()), [N, P] = (0, j.useState)(/* @__PURE__ */ new Set()), F = ke(() => {
		A(/* @__PURE__ */ new Set()), P(/* @__PURE__ */ new Set());
	}), L = Me(T ? void 0 : (e, t) => {
		P(/* @__PURE__ */ new Set()), A((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e]));
	}, {
		selecting: F,
		items: "[data-duplicate-group-tools][data-rectangle-key]"
	}), z = {
		receipt: p,
		failure: (e) => h(O("cleanup:duplicates.bulkFailed"), e)
	}, V = Oe({
		mutationFn: (e) => y(e, "dispose"),
		onSuccess: (e, t) => {
			P((e) => new Set([...e].filter((e) => !t.includes(e)))), R(), p(O("cleanup:duplicates.movedToTrash", { count: t.length }), { undo: async () => {
				try {
					await y(t, "restore");
				} catch (e) {
					h(O("cleanup:duplicates.undoTrash"), e);
				} finally {
					R();
				}
			} });
		},
		onSettled: () => E("")
	}), Ue = Oe({
		mutationFn: ({ group: e, on: t }) => xe(e.files.map((e) => e.id), t),
		onSuccess: (e, { group: t, on: n }) => {
			R(), p(O(n ? "cleanup:duplicates.keptAll" : "cleanup:duplicates.unkeptOne", { code: t.code }), { undo: async () => {
				try {
					await xe(t.files.map((e) => e.id), !n);
				} catch (e) {
					h(O("cleanup:duplicates.undoKeepAll"), e);
				} finally {
					R();
				}
			} });
		},
		onError: (e) => h(O("cleanup:duplicates.markKeepAll"), e),
		onSettled: () => E("")
	}), We = je("duplicates", { size: (e) => Number(e.reclaimable || 0) }), H = v === "kept", U = H ? w : be, W = U.data;
	if (!W) return U.isPending ? /* @__PURE__ */ (0, M.jsx)("div", {
		role: "status",
		"aria-label": O("shell:spinner.loading"),
		"aria-busy": "true",
		children: /* @__PURE__ */ (0, M.jsx)("div", {
			"aria-hidden": "true",
			inert: !0,
			dangerouslySetInnerHTML: { __html: pe(v) }
		})
	}) : /* @__PURE__ */ (0, M.jsx)("div", {
		className: "mx-auto w-full max-w-board",
		children: /* @__PURE__ */ (0, M.jsx)(g, {
			titleKey: "cleanup:duplicates.loadFailed",
			query: U
		})
	});
	let G = We.sort(W.groups ?? []), Ge = Number(be.data?.kept ?? W.kept ?? 0), K = le(Ce.data), q = G.filter((e) => D.has(C(e))), Ke = (e) => {
		A(/* @__PURE__ */ new Set()), P(/* @__PURE__ */ new Set()), oe(e);
	}, qe = (e, t) => {
		t && (me(), P(/* @__PURE__ */ new Set())), A((n) => {
			let r = new Set(n);
			return t ? r.add(C(e)) : r.delete(C(e)), r;
		});
	}, J = (e, t) => {
		T || (E(t), Te(e, G, z).catch(z.failure).finally(() => E("")));
	}, Y = ({ groups: e, keep: t, key: n }) => {
		if (V.isPending) return;
		let r = fe(e, t);
		r.length && ue({
			title: O("cleanup:duplicates.moveToTrash"),
			body: O("cleanup:duplicates.trashBody", {
				count: r.length,
				groups: e.length,
				keep: l[t] ?? l.largest,
				size: S(k(e, r))
			}) + O("shell:bulkAction.canUndo"),
			confirmLabel: O("cleanup:duplicates.moveToTrash"),
			danger: t === "all",
			holdToConfirm: !0,
			onConfirm: () => (E(n), V.mutateAsync(r))
		});
	}, Je = (e, t) => {
		t && (me(), A(/* @__PURE__ */ new Set())), P((n) => {
			let r = new Set(n);
			return t ? r.add(e) : r.delete(e), r;
		});
	}, X = (e, t, { files: n = N, keeper: r, keepSelected: i = !1 } = {}) => {
		if (T) return;
		let a = e.files.filter((e) => r ? e.id !== r.id : i ? !n.has(e.id) : n.has(e.id)).map((e) => e.id);
		if (!a.length) return;
		let o = {
			count: a.length,
			size: S(k([e], a))
		}, s = r ? O("cleanup:duplicates.keepThisFileBody", {
			...o,
			name: r.name
		}) : i ? O("cleanup:duplicates.keepSelectedBody", {
			...o,
			kept: e.files.length - a.length,
			groups: 1
		}) : O("cleanup:duplicates.selectedTrashBody", {
			...o,
			remaining: e.files.length - a.length
		});
		ue({
			title: O(r ? "cleanup:duplicates.keepThisFile" : i ? "cleanup:duplicates.keepSelectedOnly" : "cleanup:duplicates.moveToTrash"),
			body: s + O("shell:bulkAction.canUndo"),
			confirmLabel: O("cleanup:duplicates.moveToTrash"),
			danger: a.length === e.files.length,
			holdToConfirm: !0,
			onConfirm: () => (E(t), V.mutateAsync(a))
		});
	}, Z = (e) => ce(T === e && (V.isPending || Ue.isPending)), Ye = (e, t, n) => {
		Ue.isPending || V.isPending || (E(t), Ue.mutate({
			group: e,
			on: n
		}));
	}, Xe = /* @__PURE__ */ (0, M.jsx)(te, {
		label: O("cleanup:duplicates.selectPage"),
		picked: q.length,
		total: G.length,
		onChange: (e) => {
			e && (me(), P(/* @__PURE__ */ new Set())), A(e ? new Set(G.map(C)) : /* @__PURE__ */ new Set());
		}
	}), Ze = new Set(G.flatMap((e) => e.files.map((e) => e.id))), Q = new Set([...N].filter((e) => Ze.has(e))), $ = !H && Q.size > 0, Qe = $ ? Ee(G, Q) : null, $e = $ ? De(G, Q) : null, et = H ? [Le(O("cleanup:duplicates.unkeep"))] : [
		B("largest", O("cleanup:duplicates.keepLargest")),
		B("longest", O("cleanup:duplicates.keepLongest")),
		...se(q, K).map((e) => B(e, O("cleanup:duplicates.keepStorage", { storage: d[e] || e }))),
		Ie(O("cleanup:duplicates.keepAll")),
		B("all", O("cleanup:duplicates.trashGroup"))
	], tt = $ ? [{
		action: Re(Q, O("cleanup:duplicates.keepSelectedOnly")),
		items: G,
		host: z,
		variant: "primary",
		disabled: !Qe || Qe.victims.length === 0,
		done: () => P(/* @__PURE__ */ new Set())
	}, {
		action: ze(Q, O("cleanup:duplicates.trashSelectedOnly")),
		items: G,
		host: z,
		disabled: !$e || $e.victims.length === 0,
		done: () => P(/* @__PURE__ */ new Set())
	}] : et.map((e) => ({
		action: e,
		items: q,
		host: z,
		done: () => A(/* @__PURE__ */ new Set())
	}));
	return /* @__PURE__ */ (0, M.jsxs)("div", {
		className: "mx-auto w-full max-w-board pb-10.5",
		children: [
			_.menu,
			U.error ? /* @__PURE__ */ (0, M.jsx)(g, {
				titleKey: "cleanup:duplicates.loadFailed",
				query: U
			}) : null,
			/* @__PURE__ */ (0, M.jsx)(o, {
				label: O(H ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.bulkKeep"),
				topLabel: O(H ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.bulkKeep"),
				attrs: {
					"data-catalog-frame": "",
					"data-filter-frame": "",
					"data-duplicates-frame": ""
				},
				bottomClassName: "min-h-12",
				top: H ? /* @__PURE__ */ (0, M.jsxs)(M.Fragment, { children: [
					G.length ? /* @__PURE__ */ (0, M.jsx)(a, {
						busy: T === "all:unkeep",
						onPress: () => J(Le(O("cleanup:duplicates.allUnkeep")), "all:unkeep"),
						children: O("cleanup:duplicates.allUnkeep")
					}) : null,
					/* @__PURE__ */ (0, M.jsx)("span", { className: "ml-auto" }),
					/* @__PURE__ */ (0, M.jsx)(a, {
						onPress: () => Ke("pending"),
						children: O("cleanup:duplicates.backToPending")
					})
				] }) : /* @__PURE__ */ (0, M.jsxs)(M.Fragment, { children: [
					G.length ? /* @__PURE__ */ (0, M.jsxs)(M.Fragment, { children: [
						/* @__PURE__ */ (0, M.jsx)(a, {
							busy: T === "all:largest",
							onPress: () => J(B("largest", ""), "all:largest"),
							children: O("cleanup:duplicates.allKeepLargest")
						}),
						/* @__PURE__ */ (0, M.jsx)(a, {
							busy: T === "all:longest",
							onPress: () => J(B("longest", ""), "all:longest"),
							children: O("cleanup:duplicates.allKeepLongest")
						}),
						se(G, K).map((e) => /* @__PURE__ */ (0, M.jsx)(a, {
							busy: T === `all:${e}`,
							onPress: () => J(B(e, ""), `all:${e}`),
							children: /* @__PURE__ */ (0, M.jsx)(ae, {
								source: e,
								label: O("cleanup:duplicates.allPreferStorage", { storage: d[e] || e })
							})
						}, e)),
						/* @__PURE__ */ (0, M.jsx)(a, {
							busy: T === "all:keep",
							onPress: () => J(Ie(""), "all:keep"),
							children: O("cleanup:duplicates.allKeepAll")
						})
					] }) : null,
					/* @__PURE__ */ (0, M.jsx)("span", { className: "ml-auto" }),
					/* @__PURE__ */ (0, M.jsx)(a, {
						onPress: () => Ke("kept"),
						children: O("cleanup:duplicates.viewKept", { count: Ge })
					})
				] }),
				bottom: /* @__PURE__ */ (0, M.jsxs)(M.Fragment, { children: [/* @__PURE__ */ (0, M.jsxs)("span", {
					"data-catalog-summary": "",
					children: [
						/* @__PURE__ */ (0, M.jsxs)("span", {
							"data-catalog-readout": "",
							role: "status",
							children: [
								O(H ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.summaryLabel"),
								" · ",
								O("cleanup:duplicates.groupCount", { count: Number(W.total || 0) }),
								" · ",
								H ? O("cleanup:duplicates.keptDetail", { count: Number(W.files || 0) }) : O("cleanup:duplicates.summaryDetail", {
									count: Number(W.files || 0),
									size: S(W.reclaimable)
								})
							]
						}),
						/* @__PURE__ */ (0, M.jsx)(s, {
							label: O("cleanup:duplicates.search"),
							value: b,
							onQuery: (e) => {
								de(e), A(/* @__PURE__ */ new Set()), P(/* @__PURE__ */ new Set());
							}
						}),
						G.length ? Xe : null
					]
				}), /* @__PURE__ */ (0, M.jsx)("span", {
					"data-entity-sorts": "",
					children: /* @__PURE__ */ (0, M.jsx)(ie, {
						sorts: We.sorts,
						onSort: We.onSort
					})
				})] })
			}),
			/* @__PURE__ */ (0, M.jsx)(re, {
				label: O($ ? "cleanup:duplicates.fileDockLabel" : "cleanup:duplicates.dockLabel"),
				visible: $ || q.length > 0,
				count: $ ? O("cleanup:duplicates.selectedFiles", { count: Q.size }) : O("cleanup:duplicates.selectedGroups", { count: q.length }),
				actions: tt,
				children: /* @__PURE__ */ (0, M.jsx)(e, {
					variant: "ghost",
					size: "small",
					onClick: ge,
					children: O("cleanup:duplicates.clearSelection")
				})
			}),
			V.isError ? /* @__PURE__ */ (0, M.jsx)("div", {
				className: "mb-5",
				children: /* @__PURE__ */ (0, M.jsx)(m, {
					tone: "error",
					title: O("cleanup:duplicates.trashFailed"),
					children: he(V.error)
				})
			}) : null,
			G.length ? /* @__PURE__ */ (0, M.jsx)("div", {
				"data-rectangle-gutter": "",
				className: "flow-root",
				...L,
				children: G.map((n, i) => {
					let a = [n], o = (e) => `${i}:${e}`, s = D.has(C(n)), l = () => {
						let e = [{
							id: "select",
							label: s ? O("catalog:mediaActions.deselect") : O("cleanup:duplicates.selectGroup", { code: n.code }),
							icon: ne,
							run: () => qe(n, !s)
						}, {
							id: "keep",
							label: O(H ? "cleanup:duplicates.unkeep" : "cleanup:duplicates.keepAll"),
							icon: H ? c : we,
							disabled: !!T,
							run: () => Ye(n, o("keep"), !H)
						}];
						if (!H) {
							let t = [
								["largest", O("cleanup:duplicates.keepLargest")],
								["longest", O("cleanup:duplicates.keepLongest")],
								...Se(n.files, K).map((e) => [e, O("cleanup:duplicates.keepStorage", { storage: d[e] || e })]),
								["all", O("cleanup:duplicates.trashGroup")]
							];
							for (let [n, i] of t) e.push({
								id: n,
								label: i,
								icon: n === "all" ? r : we,
								danger: n === "all",
								disabled: !!T,
								run: () => Y({
									groups: a,
									keep: n,
									key: o(n)
								})
							});
						}
						return {
							key: C(n),
							operations: e
						};
					};
					return /* @__PURE__ */ (0, M.jsxs)("section", {
						"aria-label": n.code,
						className: Fe,
						"data-board-selected": D.has(C(n)) || void 0,
						children: [/* @__PURE__ */ (0, M.jsxs)("div", {
							"data-duplicate-group-tools": "",
							"data-rectangle-key": C(n),
							className: "flex flex-wrap items-center gap-3 bg-group-header p-5 max-compact:p-4",
							onContextMenu: (e) => _.onContextMenu(e, l()),
							onKeyDown: (e) => {
								(e.key === "ContextMenu" || e.shiftKey && e.key === "F10") && _.onKeyDown(e, l());
							},
							children: [
								/* @__PURE__ */ (0, M.jsx)(t, {
									slot: null,
									"aria-label": O("cleanup:duplicates.selectGroup", { code: n.code }),
									isSelected: D.has(C(n)),
									onChange: (e) => qe(n, e)
								}),
								/* @__PURE__ */ (0, M.jsx)("b", {
									className: "text-title-2-medium text-text-primary",
									children: n.code
								}),
								/* @__PURE__ */ (0, M.jsx)("span", {
									className: "font-mono text-caption-1-regular text-text-primary",
									children: O("cleanup:duplicates.groupDetail", {
										count: Number(n.count || 0),
										size: S(n.reclaimable)
									})
								}),
								Be(n),
								n.new_files ? /* @__PURE__ */ (0, M.jsx)("span", {
									className: x(I, "text-text-primary"),
									children: O("cleanup:duplicates.newFiles", { count: n.new_files })
								}) : null,
								n.cross_drive ? /* @__PURE__ */ (0, M.jsx)("span", {
									className: x(I, "text-text-secondary"),
									children: O("cleanup:duplicates.crossDrive", { drives: n.drives.join(" ") })
								}) : null,
								/* @__PURE__ */ (0, M.jsx)("span", {
									className: "ml-auto flex flex-wrap gap-2 max-compact:ml-0 max-compact:w-full",
									children: H ? /* @__PURE__ */ (0, M.jsx)(e, {
										variant: "secondary",
										size: "small",
										...Z(o("unkeep")),
										onClick: () => Ye(n, o("unkeep"), !1),
										children: O("cleanup:duplicates.unkeep")
									}) : /* @__PURE__ */ (0, M.jsxs)(M.Fragment, { children: [
										/* @__PURE__ */ (0, M.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Z(o("keep-selected")),
											disabled: T !== "" || !n.files.some((e) => N.has(e.id)) || n.files.every((e) => N.has(e.id)),
											onClick: () => X(n, o("keep-selected"), { keepSelected: !0 }),
											children: O("cleanup:duplicates.keepSelectedFiles", { count: n.files.filter((e) => N.has(e.id)).length })
										}),
										/* @__PURE__ */ (0, M.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Z(o("files")),
											disabled: T !== "" || !n.files.some((e) => N.has(e.id)),
											onClick: () => X(n, o("files")),
											children: O("cleanup:duplicates.trashSelectedFiles", { count: n.files.filter((e) => N.has(e.id)).length })
										}),
										/* @__PURE__ */ (0, M.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Z(o("largest")),
											onClick: () => Y({
												groups: a,
												keep: "largest",
												key: o("largest")
											}),
											children: O("cleanup:duplicates.keepLargest")
										}),
										/* @__PURE__ */ (0, M.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Z(o("longest")),
											onClick: () => Y({
												groups: a,
												keep: "longest",
												key: o("longest")
											}),
											children: O("cleanup:duplicates.keepLongest")
										}),
										Se(n.files, K).map((t) => /* @__PURE__ */ (0, M.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Z(o(t)),
											onClick: () => Y({
												groups: a,
												keep: t,
												key: o(t)
											}),
											children: /* @__PURE__ */ (0, M.jsx)(ae, {
												source: t,
												label: O("cleanup:duplicates.keepStorage", { storage: d[t] || t })
											})
										}, t)),
										/* @__PURE__ */ (0, M.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Z(o("keep")),
											onClick: () => Ye(n, o("keep"), !0),
											children: O("cleanup:duplicates.keepAll")
										}),
										/* @__PURE__ */ (0, M.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Z(o("all")),
											onClick: () => Y({
												groups: a,
												keep: "all",
												key: o("all")
											}),
											children: O("cleanup:duplicates.trashGroup")
										})
									] })
								})
							]
						}), /* @__PURE__ */ (0, M.jsx)(He, {
							selecting: F,
							commit: !T && !H ? (e, t) => {
								A(/* @__PURE__ */ new Set()), P((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e.map(Number)]));
							} : void 0,
							children: n.files.map((e) => /* @__PURE__ */ (0, M.jsx)(Ve, {
								file: e,
								reference: n.files.find((t) => t.id !== e.id),
								openItem: ee,
								selected: N.has(e.id),
								onSelect: H ? void 0 : (t) => Je(e.id, t),
								busy: !!T,
								onKeep: H || n.files.length < 2 ? void 0 : () => X(n, o("keep-file"), { keeper: e }),
								onTrash: H ? void 0 : () => X(n, o("files"), { files: /* @__PURE__ */ new Set([e.id]) })
							}, e.id))
						})]
					}, C(n));
				})
			}) : b ? /* @__PURE__ */ (0, M.jsx)(i, {
				icon: Pe,
				title: O("cleanup:duplicates.noMatches"),
				actions: /* @__PURE__ */ (0, M.jsx)(e, {
					size: "small",
					onClick: () => de(""),
					children: O("catalog:shared.clearFilters")
				}),
				children: null
			}) : H ? /* @__PURE__ */ (0, M.jsx)(i, {
				icon: Pe,
				title: O("cleanup:duplicates.keptEmptyTitle")
			}) : /* @__PURE__ */ (0, M.jsx)(i, {
				icon: Pe,
				title: O("cleanup:duplicates.emptyTitle"),
				children: O("cleanup:duplicates.emptyBody")
			}),
			G.length > 0 && W.total > G.length ? /* @__PURE__ */ (0, M.jsx)("p", {
				className: "text-center text-caption-1-regular text-text-secondary",
				children: O("cleanup:duplicates.topGroups", {
					shown: G.length.toLocaleString(),
					count: Number(W.total)
				})
			}) : null
		]
	});
}
export { V as DuplicatesPage };

//# debugId=ddd608dc-8fed-476f-9ccc-555412b91944