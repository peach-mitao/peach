(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "0681e353-1059-4bec-ace7-0c44c2731315", e._sentryDebugIdIdentifier = "sentry-dbid-0681e353-1059-4bec-ace7-0c44c2731315");
	} catch {}
})();
import { AnimatedNumber as e, BATCH_DELETE_TEXT as t, BC as n, BoardTabs as r, Button as i, ButtonLink as a, CLEANUP_ENTRY as o, CLEANUP_ENTRY_GRID as s, CLEANUP_HASH_REDIRECTS as c, CLEANUP_TOOLS as l, Checkbox as u, Chip as d, ColumnFilterAvatar as f, CountBadge as p, DIRECTORY_TEMPLATE_ERROR as m, DUPLICATES_KEY as h, DataTable as g, DeleteIcon as _, EmptyState as v, Fieldset as y, FieldsetTitle as b, IDLE_REPAIR as x, IconButton as S, ImageWithFallback as C, IndexSearch as w, Input as T, JUNK_KEY as E, LEGACY_AVATAR_IMG as D, LINKS_KEY as O, LINK_CHECK_KEY as k, LINK_KINDS as A, LINK_PRUNE_KEY as j, LOC as ee, LibraryLabel as M, LibraryProcessingCard as N, M6 as P, MEDIA_REPAIR_KEY as F, MEDIA_REPAIR_URL as I, MEDIA_SOURCES_KEY as L, MEDIA_SOURCE_ICONS as R, Note as z, ORGANIZE_KEY as te, ORGANIZE_PARAMETER_HINT as ne, ORGANIZE_SCOPE_HINT as B, ORGANIZE_TEXT as re, ORPHAN_RECORDS_KEY as ie, ORPHAN_RECORDS_TEXT as ae, PERFORMER_DELETE_KEY as oe, Progress as se, QUALITY_GOALS_KEY as ce, QueryErrorNote as V, RECORD_LABELS as le, REPAIR_CARD_TEXT as ue, REPAIR_LIBRARIES_KEY as de, RESOURCE_APPLY_KEY as H, RESOURCE_SCAN_KEY as fe, RESOURCE_SYNC_TEXT as U, REVIEW_COUNTS_KEY as pe, SOURCE_LABELS as me, STAT_STRIP_FIVE as he, SectionHeading as ge, Select as _e, SelectItem as ve, SiteMark as ye, SourceLabel as be, SourceMark as xe, StatButton as Se, StatusLabel as Ce, TRASH_KEY as we, TaskProgress as Te, Wt as Ee, Yt as De, _8 as Oe, __toESM as ke, activityKind as Ae, apiGet as je, apiSend as Me, applyConfirmText as Ne, applyLeftovers as Pe, applyPlanText as Fe, applyText as Ie, attachOrphan as Le, baseName as Re, busyProps as W, candidateText as ze, cardClass as Be, checkLine as Ve, cleanupToolSkeletonHtml as He, codedText as Ue, confirmModal as We, cx as Ge, dZ as Ke, deletePerformerVideos as qe, entityDisplayName as Je, entityFaceImg as Ye, entityPath as Xe, errorMessage as G, esc as Ze, fetchDeletePerformers as Qe, fetchDeletePlan as $e, fetchDuplicates as et, fetchJunkSummary as tt, fetchLinkCheck as nt, fetchLinkPrune as rt, fetchLinkStats as it, fetchMediaRepair as at, fetchMediaSources as ot, fetchOrganize as st, fetchOrganizeExample as ct, fetchOrphanRecords as lt, fetchQualityGoals as ut, fetchRepairLibraries as dt, fetchResourceApply as ft, fetchResourceScan as pt, fetchReviewCounts as mt, fetchTrashSummary as ht, firstGrapheme as gt, fmtSize as _t, hasChanges as vt, hasResourceRoots as yt, hs as bt, jobText as K, junkBreakdown as xt, ks as St, linkLabel as Ct, m7 as wt, missingToolText as Tt, organizeOutcome as Et, peachHistory$1 as Dt, pickOrganizeFolder as Ot, planSummary as kt, previewOrganize as At, pruneText as jt, purgeCount as Mt, purgeOrphan as Nt, queryClient as q, recordsText as Pt, rememberTemplates as Ft, require_jsx_runtime as It, require_react as Lt, reviewSummary as Rt, runBulkAction as zt, scanLine as Bt, serverLabel as Vt, sourceMeta as Ht, spriteGlyph as J, stageText as Ut, startLinkCheck as Wt, startLinkPrune as Gt, startOrganize as Kt, startResourceApply as qt, startResourceScan as Jt, statusLine as Yt, t as Y, useAction as Xt, useBackgroundJob as Zt, useEntityNames as Qt, useMutation as $t, useOrderedLibraries as en, useQuery as X, withOrganizeJob as tn, writeClipboardText as nn, xm as rn } from "./peach-app.js";
import { Page as an } from "./peach-app.page-QAncjzM1.js";
import { SnapshotStat as on } from "./peach-app.snapshot-stat-DUcHhH00.js";
import { ErrorExcerpt as sn } from "./peach-app.error-excerpt-B9W5QtRH.js";
import { FolderSearchIcon as cn } from "./peach-app.folder-rows-DnYZvEtf.js";
import { ConnectionStatus as ln } from "./peach-app.connection-status-C8hVIgjG.js";
// src/react/data-cleanup/library-adoption-card.tsx
var Z = /* @__PURE__ */ ke(Lt(), 1), Q = It(), un = "/api/library-adoption", dn = "/api/library-adoption/preview", fn = "/api/library-processing?directories=1", pn = [
	"metadata",
	"covers",
	"cast",
	"playback",
	"favorites",
	"ratings"
], mn = [
	"playback",
	"favorites",
	"ratings"
], $ = (e) => Number(e || 0).toLocaleString();
function hn() {
	let e = X({
		queryKey: ["library-adoption-directories"],
		queryFn: ({ signal: e }) => je(fn, e)
	}), t = X({
		queryKey: ["library-adoption-status"],
		queryFn: ({ signal: e }) => je(un, e),
		refetchInterval: 2500
	}), [n, r] = (0, Z.useState)(""), o = e.data?.directories ?? [], s = o.some((e) => e.path === n) ? n : o[0]?.path ?? "", [c, l] = (0, Z.useState)([
		"metadata",
		"covers",
		"cast"
	]), [d, f] = (0, Z.useState)(""), [p, m] = (0, Z.useState)(""), [h, g] = (0, Z.useState)(""), [_, v] = (0, Z.useState)(""), [x, S] = (0, Z.useState)(""), [C, w] = (0, Z.useState)(null), [E, D] = (0, Z.useState)(null), O = $t({
		mutationFn: (e) => Me(dn, e),
		onSuccess: (e, t) => {
			w({
				result: e,
				request: t
			}), D(null);
		}
	}), k = $t({
		mutationFn: (e) => Me(un, {
			action: "apply",
			...e
		}),
		onSuccess: () => {
			w(null), t.refetch();
		}
	}), A = $t({
		mutationFn: (e) => Me(un, e),
		onSuccess: (e) => {
			"ok" in e && D(e), t.refetch();
		}
	}), j = () => {
		w(null), O.reset();
	}, ee = (e) => {
		f(e), e || l((e) => e.filter((e) => !mn.includes(e))), j();
	}, M = (e, t) => {
		l((n) => t ? [...n, e] : n.filter((t) => t !== e)), j();
	}, N = () => ({
		directory: s,
		groups: c,
		...d ? { source: {
			kind: d,
			url: p.trim(),
			user_id: h.trim(),
			token: _,
			remote_root: x.trim()
		} } : {}
	}), P = () => {
		s && c.length && O.mutate(N());
	}, F = () => {
		if (!C || !C.result.complete) return;
		let e = C;
		We({
			title: Y("cleanup:libraryAdoption.apply"),
			body: Y("cleanup:libraryAdoption.applyConfirm", { count: $(e.result.counts.videos) }),
			confirmLabel: Y("cleanup:libraryAdoption.apply"),
			onConfirm: () => k.mutateAsync({
				...e.request,
				fingerprint: e.result.fingerprint
			})
		});
	}, I = (e) => void We({
		title: Y("cleanup:libraryAdoption.rollback"),
		body: Y("cleanup:libraryAdoption.rollbackConfirm", { directory: e.directory }),
		confirmLabel: Y("cleanup:libraryAdoption.rollback"),
		onConfirm: () => A.mutateAsync({
			action: "rollback",
			batch_id: e.id
		})
	}), L = O.isPending || k.isPending || A.isPending, R = t.data?.job, te = O.error || k.error || A.error || t.error || e.error;
	return /* @__PURE__ */ (0, Q.jsxs)("section", {
		id: "libraryAdoption",
		className: "scroll-mt-20",
		"aria-labelledby": "library-adoption-title",
		children: [/* @__PURE__ */ (0, Q.jsxs)(y, {
			layout: "stack",
			labelledBy: "library-adoption-title",
			footer: /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, Q.jsx)(i, {
					variant: "secondary",
					disabled: !s || !c.length || L,
					...W(O.isPending),
					onClick: P,
					children: Y("cleanup:libraryAdoption.preview")
				}), /* @__PURE__ */ (0, Q.jsx)(i, {
					disabled: !C?.result.complete || L,
					...W(k.isPending),
					onClick: F,
					children: Y("cleanup:libraryAdoption.apply")
				})]
			}),
			children: [
				/* @__PURE__ */ (0, Q.jsx)(b, {
					id: "library-adoption-title",
					gap: "small",
					children: Y("cleanup:libraryAdoption.title")
				}),
				/* @__PURE__ */ (0, Q.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: Y("cleanup:libraryAdoption.help")
				}),
				!o.length && !e.isPending ? /* @__PURE__ */ (0, Q.jsx)(z, {
					tone: "warning",
					action: /* @__PURE__ */ (0, Q.jsx)(a, {
						href: "/settings/library",
						size: "small",
						variant: "secondary",
						children: Y("cleanup:libraryAdoption.settings")
					}),
					children: Y("cleanup:libraryAdoption.noDirectories")
				}) : null,
				o.length ? /* @__PURE__ */ (0, Q.jsxs)("div", {
					className: "mt-4 flex flex-col gap-4",
					children: [
						/* @__PURE__ */ (0, Q.jsx)(_e, {
							"aria-label": Y("cleanup:libraryAdoption.directory"),
							prefix: Y("cleanup:libraryAdoption.directory"),
							selectedKey: s,
							onSelectionChange: (e) => {
								r(String(e ?? "")), j();
							},
							children: o.map((e) => /* @__PURE__ */ (0, Q.jsx)(ve, {
								id: e.path,
								children: e.name
							}, e.path))
						}),
						/* @__PURE__ */ (0, Q.jsx)("div", {
							className: "flex flex-wrap gap-4",
							role: "group",
							"aria-label": Y("cleanup:libraryAdoption.groups"),
							children: pn.map((e) => /* @__PURE__ */ (0, Q.jsx)(u, {
								isSelected: c.includes(e),
								isDisabled: !d && mn.includes(e),
								onChange: (t) => M(e, t),
								children: Y("cleanup:libraryAdoption.group." + e)
							}, e))
						}),
						/* @__PURE__ */ (0, Q.jsxs)(_e, {
							"aria-label": Y("cleanup:libraryAdoption.source"),
							prefix: Y("cleanup:libraryAdoption.source"),
							selectedKey: d || "none",
							onSelectionChange: (e) => ee(e === "jellyfin" || e === "emby" ? e : ""),
							children: [
								/* @__PURE__ */ (0, Q.jsx)(ve, {
									id: "none",
									children: Y("cleanup:libraryAdoption.localOnly")
								}),
								/* @__PURE__ */ (0, Q.jsx)(ve, {
									id: "jellyfin",
									children: "Jellyfin"
								}),
								/* @__PURE__ */ (0, Q.jsx)(ve, {
									id: "emby",
									children: "Emby"
								})
							]
						}),
						d ? /* @__PURE__ */ (0, Q.jsxs)("div", {
							className: "flex flex-col gap-3 @md:flex-row @md:flex-wrap",
							children: [
								/* @__PURE__ */ (0, Q.jsxs)("label", {
									className: "flex flex-col gap-1 text-body-2-medium",
									children: [Y("cleanup:libraryAdoption.server"), /* @__PURE__ */ (0, Q.jsx)(T, {
										value: p,
										onChange: (e) => {
											m(e), j();
										},
										placeholder: "http://media.example.test:8096"
									})]
								}),
								/* @__PURE__ */ (0, Q.jsxs)("label", {
									className: "flex flex-col gap-1 text-body-2-medium",
									children: [Y("cleanup:libraryAdoption.user"), /* @__PURE__ */ (0, Q.jsx)(T, {
										value: h,
										onChange: (e) => {
											g(e), j();
										}
									})]
								}),
								/* @__PURE__ */ (0, Q.jsxs)("label", {
									className: "flex flex-col gap-1 text-body-2-medium",
									children: [Y("cleanup:libraryAdoption.token"), /* @__PURE__ */ (0, Q.jsx)(T, {
										type: "password",
										value: _,
										onChange: (e) => {
											v(e), j();
										},
										autoComplete: "off"
									})]
								}),
								/* @__PURE__ */ (0, Q.jsxs)("label", {
									className: "flex flex-col gap-1 text-body-2-medium",
									children: [Y("cleanup:libraryAdoption.remoteRoot"), /* @__PURE__ */ (0, Q.jsx)(T, {
										value: x,
										onChange: (e) => {
											S(e), j();
										},
										placeholder: "/media/videos"
									})]
								})
							]
						}) : null
					]
				}) : null
			]
		}), /* @__PURE__ */ (0, Q.jsxs)("div", {
			className: "mt-4 flex flex-col gap-3",
			"aria-live": "polite",
			children: [
				te ? /* @__PURE__ */ (0, Q.jsx)(z, {
					tone: "error",
					children: G(te)
				}) : null,
				C ? /* @__PURE__ */ (0, Q.jsxs)(z, {
					tone: C.result.complete ? "info" : "warning",
					title: Y("cleanup:libraryAdoption.previewResult"),
					children: [
						Y("cleanup:libraryAdoption.previewCounts", {
							videos: $(C.result.counts.videos),
							new: $(C.result.counts.unregistered),
							conflicts: $((C.result.counts.metadata_conflict || 0) + (C.result.counts.remote_metadata_conflict || 0)),
							unmatched: $(C.result.reasons.remote_unmatched)
						}),
						/* @__PURE__ */ (0, Q.jsx)("br", {}),
						Y("cleanup:libraryAdoption.plannedCounts", {
							cast: $(C.result.counts.cast_planned),
							playback: $(C.result.counts.playback_planned),
							favorites: $(C.result.counts.favorites_planned),
							ratings: $(C.result.counts.ratings_planned),
							conflicts: $((C.result.counts.playback_conflict || 0) + (C.result.counts.favorites_conflict || 0) + (C.result.counts.ratings_conflict || 0))
						}),
						C.result.complete ? null : /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsx)("br", {}), Y("cleanup:libraryAdoption.incomplete")] })
					]
				}) : null,
				C?.result.rows.length ? /* @__PURE__ */ (0, Q.jsxs)("ul", {
					className: "max-h-48 overflow-y-auto text-body-2-regular text-text-secondary",
					children: [C.result.rows.slice(0, 8).map((e) => /* @__PURE__ */ (0, Q.jsxs)("li", {
						className: "truncate",
						title: e.path,
						children: [
							e.path,
							" · ",
							Y("cleanup:libraryAdoption.status." + e.status)
						]
					}, e.path)), C.result.truncated ? /* @__PURE__ */ (0, Q.jsx)("li", { children: Y("cleanup:libraryAdoption.moreRows") }) : null]
				}) : null,
				R?.status === "running" ? /* @__PURE__ */ (0, Q.jsx)(z, {
					tone: "info",
					children: Y("cleanup:libraryAdoption.running")
				}) : null,
				R?.status === "failed" ? /* @__PURE__ */ (0, Q.jsx)(z, {
					tone: "error",
					children: R.error || Y("cleanup:libraryAdoption.failed")
				}) : null,
				R?.status === "complete" && R.batch_id ? /* @__PURE__ */ (0, Q.jsx)(z, {
					tone: "success",
					children: Y("cleanup:libraryAdoption.completed", { count: $(R.counts?.created) })
				}) : null,
				E ? /* @__PURE__ */ (0, Q.jsx)(z, {
					tone: E.counts.retained ? "warning" : "success",
					children: Y("cleanup:libraryAdoption.rollbackResult", {
						reverted: $(E.counts.reverted),
						retained: $(E.counts.retained)
					})
				}) : null,
				(t.data?.batches ?? []).filter((e) => e.status !== "reverted").length ? /* @__PURE__ */ (0, Q.jsxs)("div", {
					className: "flex flex-col gap-2",
					children: [/* @__PURE__ */ (0, Q.jsx)("p", {
						className: "text-body-medium",
						children: Y("cleanup:libraryAdoption.batches")
					}), t.data?.batches.filter((e) => e.status !== "reverted").map((e) => /* @__PURE__ */ (0, Q.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-body-2-regular",
						children: [/* @__PURE__ */ (0, Q.jsxs)("span", {
							className: "min-w-0 truncate",
							title: e.directory,
							children: [
								e.directory,
								" · ",
								e.created_at
							]
						}), /* @__PURE__ */ (0, Q.jsxs)("div", {
							className: "flex gap-2",
							children: [e.status === "partial" || e.status === "applying" ? /* @__PURE__ */ (0, Q.jsx)(i, {
								variant: "secondary",
								size: "small",
								disabled: L,
								onClick: () => A.mutate({
									action: "resume",
									batch_id: e.id
								}),
								children: Y("cleanup:libraryAdoption.resume")
							}) : null, /* @__PURE__ */ (0, Q.jsx)(i, {
								variant: "secondary",
								size: "small",
								disabled: L,
								onClick: () => I(e),
								children: Y("cleanup:libraryAdoption.rollback")
							})]
						})]
					}, e.id))]
				}) : null
			]
		})]
	});
}
// src/react/data-cleanup/cleanup-entry-card.tsx
var gn = J("chevron-right");
function _n({ label: e, icon: t, summary: n, detail: r, state: i, attributes: a, onOpen: s }) {
	return /* @__PURE__ */ (0, Q.jsxs)("button", {
		type: "button",
		...a,
		className: o.face,
		onClick: s,
		"data-entry-state": i,
		"aria-busy": i === "loading" || void 0,
		children: [
			/* @__PURE__ */ (0, Q.jsx)("span", {
				"aria-hidden": !0,
				className: o.icon,
				children: /* @__PURE__ */ (0, Q.jsx)(t, {
					"aria-hidden": !0,
					className: "size-5"
				})
			}),
			/* @__PURE__ */ (0, Q.jsxs)("span", {
				className: o.body,
				children: [
					/* @__PURE__ */ (0, Q.jsx)("span", {
						className: o.title,
						children: e
					}),
					i === "error" ? /* @__PURE__ */ (0, Q.jsx)(Ce, {
						tone: "error",
						className: "self-start",
						children: n
					}) : /* @__PURE__ */ (0, Q.jsx)("span", {
						className: o.summary,
						children: n
					}),
					r ? /* @__PURE__ */ (0, Q.jsx)("span", {
						className: o.detail,
						children: r
					}) : null
				]
			}),
			/* @__PURE__ */ (0, Q.jsx)(gn, {
				"aria-hidden": !0,
				className: o.arrow
			})
		]
	});
}
// src/react/media-repair/media-repair-card.tsx
var vn = (e) => R[e] || e, yn = (e) => q.setQueryData(F, e);
function bn({ toast: e = () => {} }) {
	let t = Zt({
		queryKey: F,
		queryFn: ({ signal: e }) => at(e),
		start: (e) => Me(I, {
			library: e,
			restart: !0
		}),
		onFinish: (t) => {
			t.status === "complete" && !t.failed && !t.missing_tool && e(t.repaired ? Y("cleanup:mediaRepair.repaired", { count: t.repaired }) : Y("cleanup:mediaRepair.nothingToRepair"));
		}
	}), n = X({
		queryKey: de,
		queryFn: ({ signal: e }) => dt(e)
	}), [r, a] = (0, Z.useState)(""), o = Xt(), s = t.job ?? x, c = en(n.data ?? [], (e) => e.id), l = s.status === "running", u = c.find((e) => e.id === (l ? s.library : r)) ?? c.find((e) => e.id === s.library) ?? c[0], d = () => {
		u && We({
			title: Y("cleanup:mediaRepair.confirmTitle", { name: u.name }),
			body: [Y("cleanup:mediaRepair.body"), ...u.metered ? [Y("cleanup:mediaRepair.meteredWarning")] : []].join(Y("cleanup:shared.sentenceGap")),
			confirmLabel: Y("cleanup:mediaRepair.confirm"),
			onConfirm: async () => {
				await t.start.mutateAsync(u.id);
			}
		});
	}, f = () => void o.run("stop", (e) => Me(I, { stop: !0 }, "POST", e), yn), p = t.outcome, m = Yt(l ? s : p ?? x), h = o.error || K(p, "error") || (t.query.error ? Y("cleanup:mediaRepair.statusUnavailable") : "");
	return /* @__PURE__ */ (0, Q.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, Q.jsx)(y, {
			layout: "split",
			label: Y("cleanup:tools.mediaRepair"),
			footer: /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsx)(_e, {
				"aria-label": Y("cleanup:mediaRepair.library"),
				prefix: Y("cleanup:mediaRepair.library"),
				className: "w-48",
				selectedKey: u?.id ?? null,
				isDisabled: l || !c.length,
				"aria-busy": n.isPending || void 0,
				onSelectionChange: (e) => {
					e !== null && a(String(e));
				},
				children: c.map((e) => /* @__PURE__ */ (0, Q.jsx)(ve, {
					id: e.id,
					textValue: e.name,
					children: /* @__PURE__ */ (0, Q.jsx)(M, { library: {
						id: e.id,
						name: e.name,
						icon: vn(e.icon)
					} })
				}, e.id))
			}), l ? /* @__PURE__ */ (0, Q.jsx)(i, {
				onClick: f,
				...W(o.busy === "stop"),
				children: Y("cleanup:shared.stop")
			}) : /* @__PURE__ */ (0, Q.jsx)(i, {
				onClick: d,
				disabled: !u,
				children: Y("cleanup:mediaRepair.start")
			})] }),
			children: /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, Q.jsx)(b, { children: Y("cleanup:tools.mediaRepair") }),
					/* @__PURE__ */ (0, Q.jsx)("p", {
						className: "text-body-2-regular text-text-secondary",
						children: ue
					}),
					l && s.total ? /* @__PURE__ */ (0, Q.jsx)(se, {
						label: Y("cleanup:mediaRepair.progress"),
						value: s.checked,
						max: s.total
					}) : null,
					m ? /* @__PURE__ */ (0, Q.jsx)("p", {
						role: "status",
						className: "text-caption-1-regular text-text-secondary",
						children: m
					}) : null
				]
			})
		}), /* @__PURE__ */ (0, Q.jsxs)("div", {
			"aria-live": "polite",
			className: "flex flex-col gap-4 empty:hidden",
			children: [
				p?.status === "complete" && p.missing_tool ? /* @__PURE__ */ (0, Q.jsx)(z, {
					tone: "warning",
					title: Y("cleanup:mediaRepair.missingTool"),
					action: /* @__PURE__ */ (0, Q.jsx)(i, {
						variant: "ghost",
						size: "small",
						onClick: t.dismiss,
						children: Y("cleanup:mediaRepair.dismiss")
					}),
					children: Tt(p)
				}) : null,
				n.isError ? /* @__PURE__ */ (0, Q.jsx)(V, {
					titleKey: "cleanup:mediaRepair.librariesUnavailable",
					query: n
				}) : null,
				h ? /* @__PURE__ */ (0, Q.jsx)(z, {
					tone: "error",
					children: h
				}) : null
			]
		})]
	});
}
// src/react/data-cleanup/link-check-icon.tsx
function xn({ className: e }) {
	return /* @__PURE__ */ (0, Q.jsxs)("svg", {
		"aria-hidden": !0,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 2,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		className: e,
		"data-link-check-icon": "",
		children: [
			/* @__PURE__ */ (0, Q.jsx)("path", { d: "m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71" }),
			/* @__PURE__ */ (0, Q.jsx)("path", { d: "m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71" }),
			/* @__PURE__ */ (0, Q.jsxs)("g", {
				"data-link-check-rays": "",
				children: [
					/* @__PURE__ */ (0, Q.jsx)("path", { d: "M8 2v3" }),
					/* @__PURE__ */ (0, Q.jsx)("path", { d: "M2 8h3" }),
					/* @__PURE__ */ (0, Q.jsx)("path", { d: "M16 19v3" }),
					/* @__PURE__ */ (0, Q.jsx)("path", { d: "M19 16h3" })
				]
			})
		]
	});
}
// src/react/data-cleanup/link-manager.tsx
var Sn = J("rotate-cw"), Cn = Y("cleanup:links.goneHint"), wn = Y("cleanup:links.unclearHint"), Tn = Y("cleanup:links.pruneHint"), En = (e) => Number(e || 0).toLocaleString();
function Dn({ title: e, items: t, hint: r, picked: i, onPick: a, actions: o, controls: s, retry: c, retrying: l, footer: u, confirmed: d = !1 }) {
	if (!t.length) return null;
	let p = [
		{
			id: "entity",
			label: Y("cleanup:links.columnEntry"),
			width: 180,
			min: 128,
			value: (e) => e.entity,
			filter: {
				values: (e) => e.entity,
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, Q.jsx)(f, {
					person: {
						...t.face,
						id: t.entity_id,
						name: e
					},
					kind: t.entity_kind,
					markId: t.entity_kind === "studio" || t.entity_kind === "agency" ? t.id : null
				}) })
			},
			render: (e) => /* @__PURE__ */ (0, Q.jsxs)("a", {
				className: "flex min-w-24 items-center gap-2 text-text-secondary hover:text-text-primary",
				"data-inline-action": e.entity_id && e.entity_kind ? "" : void 0,
				href: e.entity_id && e.entity_kind ? Xe(e.entity_kind, e.entity, e.entity_id) : void 0,
				"data-link-identity": "",
				children: [/* @__PURE__ */ (0, Q.jsx)("span", {
					"data-link-avatar": "",
					className: Ge("relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium text-text-primary", D),
					"aria-hidden": !0,
					dangerouslySetInnerHTML: { __html: `<span>${Ze(gt(e.entity))}</span>` + Ye({
						kind: e.entity_kind,
						id: e.entity_id,
						hasImage: e.face?.has_image,
						version: e.face?.image_version,
						focus: e.face?.avatar_focus,
						thumb: !0,
						mark: e.entity_kind === "studio" || e.entity_kind === "agency" ? e.id : null
					}) }
				}), /* @__PURE__ */ (0, Q.jsx)("span", {
					className: "min-w-0 wrap-anywhere",
					children: e.entity
				})]
			})
		},
		{
			id: "kind",
			label: Y("cleanup:shared.type"),
			width: 128,
			value: (e) => A[e.link_kind] || e.link_kind,
			filter: {
				values: (e) => e.link_kind,
				option: (e) => ({ label: A[e] || e })
			},
			render: (e) => A[e.link_kind] || e.link_kind
		},
		{
			id: "label",
			label: Y("cleanup:links.columnName"),
			min: 128,
			value: (e) => Ct(e.label),
			filter: {
				values: (e) => Ct(e.label) || new URL(e.url).hostname,
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, Q.jsx)(ye, { linkId: t.id }) })
			},
			render: (e) => /* @__PURE__ */ (0, Q.jsx)("span", {
				className: "flex min-w-24 items-center gap-2",
				"data-link-name": "",
				children: /* @__PURE__ */ (0, Q.jsx)("span", {
					className: "min-w-0 wrap-anywhere",
					children: Ct(e.label) || new URL(e.url).hostname
				})
			})
		},
		{
			id: "note",
			label: Y("cleanup:links.columnResult"),
			width: 320,
			min: 192,
			value: (e) => e.note,
			filter: { values: (e) => Vt(e.note_code ?? "", e.note, e.note_params) },
			render: (e) => /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "min-w-0 w-full",
				"data-link-result": d ? "gone" : "unclear",
				children: [/^(?:HTTP\s+)?[1-5]\d{2}$/.test(e.note.trim()) ? /* @__PURE__ */ (0, Q.jsx)(Ce, {
					tone: d || /^(?:HTTP\s+)?5\d{2}$/.test(e.note.trim()) ? "error" : "warning",
					"data-link-code": "",
					children: e.note.trim()
				}) : /* @__PURE__ */ (0, Q.jsxs)("div", {
					className: "flex flex-col items-start gap-1",
					children: [/* @__PURE__ */ (0, Q.jsx)(Ce, {
						tone: d ? "error" : "warning",
						children: Y(d ? "cleanup:links.dead" : "cleanup:links.inconclusive")
					}), /* @__PURE__ */ (0, Q.jsx)(sn, {
						text: Vt(e.note_code ?? "", e.note, e.note_params),
						className: "tabular-nums text-text-secondary"
					})]
				}), !d && e.temporary && e.attempts ? /* @__PURE__ */ (0, Q.jsx)("span", {
					"data-link-rechecked": "",
					className: "mt-1 block text-body-2-regular text-text-secondary",
					children: Y("cleanup:links.rechecked", { count: e.attempts })
				}) : null]
			})
		},
		{
			id: "url",
			label: Y("cleanup:links.columnUrl"),
			width: 360,
			min: 180,
			value: (e) => e.url,
			filter: {
				values: (e) => new URL(e.url).hostname,
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, Q.jsx)(ye, { linkId: t.id }) })
			},
			render: (e) => /* @__PURE__ */ (0, Q.jsxs)("a", {
				href: e.url,
				target: "_blank",
				rel: "noopener noreferrer",
				title: e.url,
				"data-link-address": "",
				className: "flex min-w-0 items-center gap-1 text-text-secondary hover:text-text-primary",
				children: [
					/* @__PURE__ */ (0, Q.jsx)(ye, { linkId: e.id }),
					/* @__PURE__ */ (0, Q.jsx)("span", {
						"data-middle-truncate": !0,
						"data-external-link-label": "",
						className: "min-w-0 truncate",
						children: e.url
					}),
					/* @__PURE__ */ (0, Q.jsx)(Ee, {
						"aria-hidden": !0,
						className: "size-(--icon-inline) shrink-0"
					})
				]
			})
		}
	];
	return /* @__PURE__ */ (0, Q.jsx)("div", {
		className: "min-w-0",
		"data-link-results": d ? "gone" : "unclear",
		children: /* @__PURE__ */ (0, Q.jsx)(g, {
			preferenceId: d ? "links-dead" : "links-unreached",
			label: e,
			items: t,
			columns: p,
			rowId: (e) => String(e.id),
			searchText: (e) => [
				e.entity,
				Ct(e.label),
				e.url
			].join(" "),
			description: r,
			unit: Y("cleanup:links.unit"),
			footerActions: u,
			rowLabel: (e) => Y("cleanup:links.rowLabel", {
				entity: e.entity,
				link: Ct(e.label) || e.url
			}),
			selected: i.map(String),
			onSelected: (e) => a(e.map(Number)),
			contextOperations: (e) => [{
				id: "copy",
				label: Y("cleanup:links.copyLink"),
				icon: n,
				run: () => nn(e.url)
			}, ...c ? [{
				id: "retry",
				label: Y("manage:shared.retryNow"),
				icon: Ke,
				disabled: l,
				run: () => c(e.id)
			}] : []],
			actions: (e) => o?.(e) ?? [],
			controls: () => s
		})
	});
}
function On() {
	let t = X({
		queryKey: O,
		queryFn: ({ signal: e }) => it(e)
	}), [n, o] = (0, Z.useState)(null), [s, c] = (0, Z.useState)([]), [l, u] = (0, Z.useState)([]), f = Zt({
		queryKey: j,
		queryFn: ({ signal: e }) => rt(e),
		start: Gt,
		onFinish: () => {
			q.invalidateQueries({
				queryKey: O,
				exact: !0
			}), q.invalidateQueries({
				queryKey: k,
				exact: !0
			});
		}
	}), m = Zt({
		queryKey: k,
		queryFn: ({ signal: e }) => nt(e),
		start: Wt,
		onStarted: () => {
			f.dismiss(), c([]), u([]);
		}
	}), h = m.job, g = h?.check_id ?? "";
	(0, Z.useEffect)(() => {
		c([]), u([]), o(null);
	}, [g]);
	let y = m.running || m.start.isPending, b = f.running || f.start.isPending, x = f.running ? f.job : void 0, S = !!m.job && !!f.job, C = h?.status === "complete", w = h?.gone ?? [], T = h?.unclear ?? [], E = n ?? (w.length ? "gone" : "unclear"), D = C ? T : [], ee = D.filter((e) => s.includes(e.id)).map((e) => e.id), M = t.data, N = (M?.top_hosts ?? []).slice(0, 3), P = (e) => {
		!S || y || b || e && !e.length || m.start.mutate(e ? {
			retry: e,
			checkId: g
		} : {});
	}, F = (e, t = !1) => ({
		key: t ? "prune-all" : "prune",
		label: e,
		reversal: "irreversible",
		danger: !0,
		holdToConfirm: !0,
		confirm: (e) => ({
			title: Y("cleanup:links.deleteDead"),
			danger: !0,
			body: Y("cleanup:links.deleteDeadBody", { count: e.length })
		}),
		run: async (e) => {
			await f.start.mutateAsync({
				checkId: g,
				ids: t ? void 0 : e.map((e) => e.id)
			});
		},
		receipt: () => ""
	}), I = { receipt: () => {} }, L = () => {
		S && !y && !b && w.length && zt(F(Y("cleanup:links.deleteDead"), !0), w, I);
	}, R = b || f.start.isError ? null : f.outcome, te = m.start.error ?? f.start.error, ne = null, B = null;
	if (R?.status === "failed") B = /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: Y("cleanup:links.pruneIncomplete"),
		action: /* @__PURE__ */ (0, Q.jsx)(a, {
			href: "/tasks",
			size: "small",
			variant: "secondary",
			children: /* @__PURE__ */ (0, Q.jsx)("span", {
				"data-copy-key": "shell.routeTitle.tasks",
				children: Y("shell:routeTitle.tasks")
			})
		}),
		children: K(R, "error") || Y("cleanup:links.checkTaskLog")
	});
	else if (R && !w.length && !T.length) B = /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "success",
		title: Y("cleanup:links.pruneDone"),
		children: jt(R)
	});
	else if (te) B = /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: Y("cleanup:links.checkFailed"),
		children: G(te)
	});
	else if (m.query.isError) B = /* @__PURE__ */ (0, Q.jsx)(V, {
		titleKey: "cleanup:links.checkStatusFailed",
		query: m.query
	});
	else if (h?.status === "failed") B = /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: Y("cleanup:links.checkFailed"),
		action: /* @__PURE__ */ (0, Q.jsx)(a, {
			href: "/tasks",
			size: "small",
			variant: "secondary",
			children: /* @__PURE__ */ (0, Q.jsx)("span", {
				"data-copy-key": "shell.routeTitle.tasks",
				children: Y("shell:routeTitle.tasks")
			})
		}),
		children: K(h, "error") || Y("cleanup:links.checkTaskLog")
	});
	else if (h && h.status !== "idle") {
		let t = Ve(h);
		ne = /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [h.status === "running" ? /* @__PURE__ */ (0, Q.jsx)(Te, {
			embedded: !0,
			kind: Ae("link-check"),
			label: t,
			labelContent: h.total ? /* @__PURE__ */ (0, Q.jsx)(e, { value: t }) : t,
			value: Math.min(h.checked || 0, h.total || 0),
			total: h.total
		}) : null, b ? /* @__PURE__ */ (0, Q.jsx)(Te, {
			embedded: !0,
			kind: Ae("link-prune"),
			label: K(x) || Y("cleanup:links.pruning"),
			value: x?.checked,
			total: x?.total
		}) : null] });
		let n = Y("cleanup:links.retrySelected", { count: ee.length });
		B = C || w.length || T.length ? /* @__PURE__ */ (0, Q.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-3",
			children: [R?.status === "complete" ? /* @__PURE__ */ (0, Q.jsx)(z, {
				tone: "success",
				title: Y("cleanup:links.pruneDone"),
				children: jt(R)
			}) : null, w.length || T.length ? /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [
				/* @__PURE__ */ (0, Q.jsx)(r, {
					label: Y("cleanup:links.columnResult"),
					panelPrefix: "link-results",
					className: "self-start max-w-full",
					value: E,
					onChange: o,
					tabs: [{
						value: "gone",
						label: Y("cleanup:links.dead"),
						badge: /* @__PURE__ */ (0, Q.jsx)(p, {
							className: "ml-1.5",
							value: w.length
						})
					}, {
						value: "unclear",
						label: Y("cleanup:links.unreached"),
						badge: /* @__PURE__ */ (0, Q.jsx)(p, {
							className: "ml-1.5",
							value: T.length
						})
					}]
				}),
				/* @__PURE__ */ (0, Q.jsx)("div", {
					role: "tabpanel",
					id: "link-results-panel-gone",
					"aria-labelledby": "link-results-tab-gone",
					hidden: E !== "gone",
					children: E === "gone" && (w.length ? /* @__PURE__ */ (0, Q.jsx)(Dn, {
						title: Y("cleanup:links.dead"),
						items: w,
						hint: Cn,
						picked: l,
						onPick: u,
						confirmed: !0,
						footer: C && /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsx)("p", {
							className: "mr-auto min-w-0 text-caption-1-regular text-text-secondary",
							children: Tn
						}), /* @__PURE__ */ (0, Q.jsx)(i, {
							variant: "secondary",
							disabled: !S || y,
							...W(b),
							onClick: L,
							children: Y("cleanup:links.deleteDeadCount", { count: w.length })
						})] }),
						actions: (e) => [{
							action: F(Y("cleanup:links.deleteSelected", { count: e.length })),
							items: e,
							host: I,
							disabled: !S || !C || y || b,
							rowAction: {
								label: Y("cleanup:links.deleteDead"),
								icon: _
							}
						}]
					}) : /* @__PURE__ */ (0, Q.jsx)(v, {
						size: "compact",
						icon: wt,
						title: Y("cleanup:links.noDead"),
						children: null
					}))
				}),
				/* @__PURE__ */ (0, Q.jsx)("div", {
					role: "tabpanel",
					id: "link-results-panel-unclear",
					"aria-labelledby": "link-results-tab-unclear",
					hidden: E !== "unclear",
					children: E === "unclear" && (T.length ? /* @__PURE__ */ (0, Q.jsx)(Dn, {
						title: Y("cleanup:links.unreached"),
						items: T,
						hint: wn,
						picked: s,
						onPick: c,
						retry: C ? (e) => P([e]) : void 0,
						retrying: !S || y || b,
						footer: D.length > 0 && /* @__PURE__ */ (0, Q.jsx)(i, {
							variant: "primary",
							leadingIcon: Sn,
							disabled: !S || b,
							...W(y),
							onClick: () => P(D.map((e) => e.id)),
							children: Y("cleanup:links.retryAll", { count: D.length })
						}),
						controls: D.length > 0 && /* @__PURE__ */ (0, Q.jsx)(i, {
							variant: "secondary",
							leadingIcon: Sn,
							disabled: !S || b || !ee.length,
							...W(y),
							onClick: () => P(ee),
							children: n
						})
					}) : /* @__PURE__ */ (0, Q.jsx)(v, {
						size: "compact",
						icon: wt,
						title: Y("cleanup:links.noRetry"),
						children: null
					}))
				})
			] }) : C && !R ? /* @__PURE__ */ (0, Q.jsx)(v, {
				size: "compact",
				icon: h.total ? wt : rn,
				title: h.total ? Y("cleanup:links.checkClear") : Y("cleanup:links.nothingChecked"),
				children: h.total ? Ve(h) : null
			}) : null]
		}) : null;
	}
	return !B && h?.status === "idle" && M && (B = /* @__PURE__ */ (0, Q.jsx)(v, {
		size: "compact",
		icon: rn,
		title: M.total ? Y("cleanup:links.notChecked") : Y("cleanup:links.noLinks"),
		children: M.total ? Y("cleanup:links.notCheckedHint") : null
	})), /* @__PURE__ */ (0, Q.jsxs)("section", {
		id: "link-manager",
		"aria-labelledby": "link-manager-title",
		className: "flex min-w-0 scroll-mt-20 flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, Q.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, Q.jsx)("h2", {
					id: "link-manager-title",
					"data-copy-key": "cleanup.tools.links",
					"data-link-page-heading": "",
					children: Y("cleanup:tools.links")
				}), /* @__PURE__ */ (0, Q.jsx)(i, {
					"data-link-check": "",
					leadingIcon: xn,
					disabled: !S || b || M?.total === 0,
					...W(y),
					onClick: () => P(),
					children: Y(y ? "cleanup:links.checking" : C ? "cleanup:links.checkAgain" : "cleanup:links.checkLinks")
				})]
			}),
			f.query.isError && /* @__PURE__ */ (0, Q.jsx)(V, {
				titleKey: "cleanup:links.pruneStatusFailed",
				query: f.query
			}),
			t.isError ? /* @__PURE__ */ (0, Q.jsx)(V, {
				titleKey: "cleanup:links.statsLoadFailed",
				query: t
			}) : M && /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-3 md:flex-row",
				children: [/* @__PURE__ */ (0, Q.jsx)("div", {
					className: "min-w-0 md:w-1/4 md:min-w-46 md:shrink-0",
					children: /* @__PURE__ */ (0, Q.jsx)(on, {
						icon: rn,
						label: Y("cleanup:links.totalLinks"),
						figure: En(M.total),
						meta: Y("cleanup:links.entitySpread", { count: M.entities })
					})
				}), (Object.keys(M.by_kind).length > 0 || N.length > 0) && /* @__PURE__ */ (0, Q.jsxs)("div", {
					className: Be({ className: "flex min-w-0 flex-1 flex-col justify-center gap-3" }),
					children: [Object.keys(M.by_kind).length > 0 && /* @__PURE__ */ (0, Q.jsxs)("section", { children: [/* @__PURE__ */ (0, Q.jsx)("h3", {
						"data-copy-key": "cleanup.links.types",
						className: "mb-2 text-body-2-medium text-text-secondary",
						children: Y("cleanup:links.types")
					}), /* @__PURE__ */ (0, Q.jsx)("ul", {
						"aria-label": Y("cleanup:links.types"),
						className: "flex flex-wrap gap-x-5 gap-y-2",
						children: Object.entries(M.by_kind).map(([e, t]) => /* @__PURE__ */ (0, Q.jsxs)("li", {
							className: "inline-flex items-center gap-1.5 text-body-2-medium",
							children: [A[e] || e, /* @__PURE__ */ (0, Q.jsx)(d, {
								variant: "caption",
								color: "neutral",
								children: En(t)
							})]
						}, e))
					})] }), N.length > 0 && /* @__PURE__ */ (0, Q.jsxs)("section", { children: [/* @__PURE__ */ (0, Q.jsx)("h3", {
						"data-copy-key": "cleanup.links.topSites",
						className: "mb-2 text-body-2-medium text-text-secondary",
						children: Y("cleanup:links.topSites")
					}), /* @__PURE__ */ (0, Q.jsx)("ul", {
						className: "flex min-w-0 flex-wrap gap-x-5 gap-y-2",
						children: N.map(([e, t]) => /* @__PURE__ */ (0, Q.jsxs)("li", {
							"data-top-host": "",
							className: "inline-flex min-w-0 max-w-full items-center gap-1.5",
							children: [/* @__PURE__ */ (0, Q.jsxs)("a", {
								href: `https://${e}`,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex min-w-0 items-center gap-1.5 text-body-2-medium text-text-primary",
								children: [
									/* @__PURE__ */ (0, Q.jsx)(ye, { linkId: M.top_host_link_ids?.[e] }),
									/* @__PURE__ */ (0, Q.jsx)("span", {
										className: "min-w-0 wrap-anywhere",
										children: e
									}),
									/* @__PURE__ */ (0, Q.jsx)(Ee, {
										"aria-hidden": !0,
										className: "size-(--icon-inline) shrink-0"
									})
								]
							}), /* @__PURE__ */ (0, Q.jsx)(d, {
								variant: "caption",
								color: "neutral",
								children: /* @__PURE__ */ (0, Q.jsx)("span", {
									className: "tabular-nums",
									children: En(t)
								})
							})]
						}, e))
					})] })]
				})]
			}),
			/* @__PURE__ */ (0, Q.jsx)("div", {
				"aria-live": "polite",
				className: "flex flex-col gap-3 empty:hidden",
				children: ne
			}),
			/* @__PURE__ */ (0, Q.jsx)("div", {
				className: "min-w-0 empty:hidden",
				children: B
			})
		]
	});
}
// src/react/data-cleanup/organize-card.tsx
var kn = (e, t) => t ? Y("cleanup:organize.applyBodyPath", {
	name: e,
	path: t
}) : Y("cleanup:organize.applyBodyAll", { name: e }), An = Y("cleanup:organize.rollbackBody"), jn = 8;
function Mn({ plan: e }) {
	return /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsx)("ol", {
		className: "mt-2 flex min-w-0 flex-col gap-1",
		children: e.rows.slice(0, jn).map((e) => /* @__PURE__ */ (0, Q.jsxs)("li", {
			className: "flex min-w-0 items-center gap-2 text-caption-1-regular text-text-secondary",
			children: [
				/* @__PURE__ */ (0, Q.jsx)("span", {
					"data-middle-truncate": !0,
					title: e.current_path,
					className: "min-w-0 truncate",
					children: Re(e.current_path)
				}),
				/* @__PURE__ */ (0, Q.jsx)("span", {
					"aria-hidden": !0,
					children: "→"
				}),
				/* @__PURE__ */ (0, Q.jsx)("span", {
					"data-middle-truncate": !0,
					title: e.target_path,
					className: "min-w-0 truncate text-text-primary",
					children: Re(e.target_path)
				})
			]
		}, e.current_path))
	}), e.truncated || e.rows.length > jn ? /* @__PURE__ */ (0, Q.jsx)("p", {
		className: "text-caption-1-regular text-text-secondary",
		children: Y("cleanup:organize.planTruncated")
	}) : null] });
}
function Nn({ toast: e, failure: t }) {
	let n = X({
		queryKey: te,
		queryFn: ({ signal: e }) => st(e)
	}).data, r = n?.locations ?? [], [a, o] = (0, Z.useState)(""), s = r.some((e) => e.location === a) ? a : r[0]?.location ?? "", c = n?.templates?.[s], [l, u] = (0, Z.useState)(null), d = l?.location === s ? l : {
		location: s,
		file: c?.file ?? "",
		dir: c?.dir ?? ""
	}, f = (e) => {
		u({
			...d,
			...e
		}), N.reset();
	}, [p, h] = (0, Z.useState)({
		location: "",
		path: ""
	}), g = p.location === s ? p.path : "", _ = (0, Z.useRef)({
		location: s,
		path: g
	});
	_.current = {
		location: s,
		path: g
	};
	let [v, x] = (0, Z.useState)(null), C = (0, Z.useRef)(null), w = (0, Z.useRef)(null), E = (0, Z.useRef)(null), D = X({
		queryKey: [
			"organize-example",
			d.file,
			d.dir
		],
		queryFn: ({ signal: e }) => ct(d.file, d.dir, e),
		enabled: !!n
	}), [O, k] = (0, Z.useState)("file"), A = (0, Z.useRef)(!1), j = (0, Z.useRef)(null);
	(0, Z.useLayoutEffect)(() => {
		let e = j.current;
		if (!e) return;
		j.current = null;
		let t = (e.field === "file" ? C : w).current;
		t?.focus(), t?.setSelectionRange(e.caret, e.caret);
	});
	let M = () => ({
		location: s,
		path: g.trim(),
		file_template: d.file.trim(),
		dir_template: d.dir.trim()
	}), N = $t({
		mutationFn: At,
		onError: (e) => {
			let t = /整理路径/.test(G(e)) ? "path" : m.test(G(e)) ? "dir" : "file";
			x(t), (t === "path" ? E : t === "dir" ? w : C).current?.focus();
		}
	}), P = $t({
		mutationFn: ({ initial: e }) => Ot(e),
		onSuccess: (e, t) => {
			e.path && t.location === _.current.location && t.path === _.current.path && (h({
				location: t.location,
				path: e.path
			}), x(null), N.reset(), E.current?.focus());
		}
	}), F = Zt({
		queryKey: te,
		queryFn: ({ signal: e }) => st(e),
		start: Kt,
		jobOf: (e) => e,
		withJob: tn,
		onStarted: () => N.reset(),
		onFinish: (n) => {
			if (q.invalidateQueries({
				queryKey: te,
				exact: !0
			}), n.status !== "complete") return;
			let { text: r, failed: i } = Et(n);
			i ? t(Y("cleanup:tools.organize"), Error(Y("cleanup:organize.rowsFailed", { count: i }))) : e(r.replace(/。$/, ""));
		}
	}), I = F.running || F.start.isPending, L = F.query.error, ie = JSON.stringify(N.variables) === JSON.stringify(M()), ae = ie ? N.data : void 0, oe = Number(ae?.counts?.change || 0), se = ee[s] || s, ce = (e) => {
		f(e), x(null), N.reset();
	}, V = (e) => {
		let t = (O === "file" ? C : w).current, n = d[O], r = A.current ? t?.selectionStart ?? n.length : n.length, i = A.current ? t?.selectionEnd ?? r : r, a = `{${e}}`;
		j.current = {
			field: O,
			caret: r + a.length
		}, ce({ [O]: n.slice(0, r) + a + n.slice(i) });
	}, le = () => {
		N.isPending || I || !s || (F.dismiss(), F.start.reset(), x(null), N.mutate(M()));
	}, ue = () => {
		let e = N.variables;
		e && ae && oe && We({
			title: Y("cleanup:tools.organize"),
			body: kn(se, e.path),
			confirmLabel: Y("cleanup:tools.organize"),
			onConfirm: async () => {
				await F.start.mutateAsync({
					kind: "apply",
					request: e
				}), Ft({
					...n?.templates ?? {},
					[e.location]: {
						file: e.file_template,
						dir: e.dir_template
					}
				});
			}
		});
	}, de = () => void We({
		title: Y("cleanup:organize.rollbackTitle"),
		body: An,
		confirmLabel: Y("cleanup:organize.rollbackConfirm"),
		onConfirm: () => F.start.mutateAsync({ kind: "rollback" })
	}), H = null, fe = !!oe && !I && !F.outcome && !L, U = F.job, pe = F.outcome;
	if (L) H = /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: /* @__PURE__ */ (0, Q.jsx)("span", {
			"data-copy-key": "cleanup.organize.statusUnavailable",
			children: Y("cleanup:organize.statusUnavailable")
		}),
		action: /* @__PURE__ */ (0, Q.jsx)(i, {
			size: "small",
			variant: "secondary",
			disabled: F.query.isFetching,
			onClick: () => void F.query.refetch(),
			children: Y("cleanup:shared.retry")
		}),
		children: G(L)
	});
	else if (U?.status === "running") {
		let e = K(U) || Ut(U) || Y("cleanup:organize.running");
		H = /* @__PURE__ */ (0, Q.jsx)(Te, {
			embedded: !0,
			kind: Ae("organize", U.stage_code),
			label: e,
			value: Math.min(U.checked || 0, U.total || 0),
			total: U.total
		});
	} else if (pe?.status === "failed") H = /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: Y("cleanup:organize.incomplete"),
		children: K(pe, "error") || Y("cleanup:shared.checkTaskLogFiles")
	});
	else if (pe) {
		let { text: e, failed: t } = Et(pe);
		H = /* @__PURE__ */ (0, Q.jsx)(z, {
			tone: t ? "warning" : "success",
			title: Y(t ? "cleanup:shared.partiallyCompleted" : "cleanup:organize.result"),
			children: e
		});
	} else F.start.isError ? H = /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: Y("cleanup:organize.failed"),
		children: G(F.start.error)
	}) : N.isPending ? H = /* @__PURE__ */ (0, Q.jsx)(Te, {
		embedded: !0,
		kind: Ae("organize", "organize.checkingPlan"),
		label: Y("cleanup:organize.checkingPlan")
	}) : N.isError && ie ? H = /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: Y("cleanup:organize.previewFailed"),
		children: G(N.error)
	}) : ae && (H = /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "neutral",
		title: Y("cleanup:organize.previewResult"),
		children: kt(ae)
	}), oe ? /* @__PURE__ */ (0, Q.jsx)(Mn, { plan: ae }) : null] }));
	return /* @__PURE__ */ (0, Q.jsxs)(y, {
		layout: "stack",
		id: "organize",
		labelledBy: "cleanup-organize-title",
		attributes: { "data-cleanup-organize": "" },
		footer: /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [
			n?.last_batch ? /* @__PURE__ */ (0, Q.jsx)(i, {
				variant: "secondary",
				disabled: !!L,
				...W(I),
				onClick: de,
				children: Y("cleanup:organize.rollbackLastBatch")
			}) : null,
			/* @__PURE__ */ (0, Q.jsx)(i, {
				variant: fe ? "secondary" : "primary",
				disabled: !r.length || I || !!L,
				...W(N.isPending),
				onClick: le,
				children: Y("cleanup:organize.preview")
			}),
			fe ? /* @__PURE__ */ (0, Q.jsx)(i, {
				variant: "primary",
				onClick: ue,
				children: Y("cleanup:organize.apply")
			}) : null
		] }),
		children: [
			/* @__PURE__ */ (0, Q.jsx)(b, {
				id: "cleanup-organize-title",
				gap: "medium",
				children: Y("cleanup:organize.title")
			}),
			/* @__PURE__ */ (0, Q.jsx)("p", {
				className: "text-body-regular text-text-secondary",
				children: re
			}),
			/* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "mt-3 flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, Q.jsxs)("div", {
						"data-organize-scope": !0,
						className: "flex min-w-0 flex-wrap items-start gap-2",
						children: [r.length ? /* @__PURE__ */ (0, Q.jsx)(_e, {
							"aria-label": Y("cleanup:organize.storageLabel"),
							prefix: Y("cleanup:organize.storagePrefix"),
							className: "w-fit min-w-25",
							selectedKey: s || null,
							onSelectionChange: (e) => {
								e !== null && (o(String(e)), h({
									location: String(e),
									path: ""
								}), x(null), N.reset(), P.reset(), A.current = !1);
							},
							children: r.map((e) => /* @__PURE__ */ (0, Q.jsxs)(ve, {
								id: e.location,
								textValue: ee[e.location] || e.location,
								children: [/* @__PURE__ */ (0, Q.jsx)(xe, { mark: R[e.location] || "database" }), ee[e.location] || e.location]
							}, e.location))
						}) : null, /* @__PURE__ */ (0, Q.jsxs)("div", {
							className: "flex min-w-0 basis-64 flex-1 items-start gap-2",
							children: [/* @__PURE__ */ (0, Q.jsx)(T, {
								"aria-label": Y("cleanup:organize.pathLabel"),
								className: "min-w-0 flex-1",
								placeholder: Y("cleanup:organize.pathPlaceholder"),
								name: "organize-path",
								autoComplete: "off",
								spellCheck: "false",
								value: g,
								ref: E,
								isInvalid: v === "path",
								onChange: (e) => {
									h({
										location: s,
										path: e
									}), x(null), N.reset(), P.reset();
								}
							}), /* @__PURE__ */ (0, Q.jsx)(S, {
								icon: cn,
								"aria-label": Y("cleanup:organize.choosePath"),
								...W(P.isPending),
								onClick: () => P.mutate({
									initial: g || r.find((e) => e.location === s)?.roots[0] || "",
									location: s,
									path: g
								})
							})]
						})]
					}),
					/* @__PURE__ */ (0, Q.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						children: B
					}),
					P.isError ? /* @__PURE__ */ (0, Q.jsxs)(z, {
						tone: "error",
						title: Y("cleanup:organize.pickerFailed"),
						children: [G(P.error), Y("cleanup:organize.pickerFallback")]
					}) : null,
					/* @__PURE__ */ (0, Q.jsx)(T, {
						label: Y("cleanup:organize.fileTemplate"),
						placeholder: "{code}[ {title}]",
						value: d.file,
						ref: C,
						spellCheck: "false",
						isInvalid: v === "file",
						onFocus: () => {
							k("file"), A.current = !0;
						},
						onChange: (e) => ce({ file: e })
					}),
					/* @__PURE__ */ (0, Q.jsx)(T, {
						label: Y("cleanup:organize.dirTemplate"),
						placeholder: Y("cleanup:organize.dirTemplatePlaceholder"),
						value: d.dir,
						ref: w,
						spellCheck: "false",
						isInvalid: v === "dir",
						onFocus: () => {
							k("dir"), A.current = !0;
						},
						onChange: (e) => ce({ dir: e })
					}),
					n?.presets?.length ? /* @__PURE__ */ (0, Q.jsxs)("div", {
						className: "flex flex-col gap-2",
						role: "group",
						"aria-label": Y("cleanup:organize.applyPreset"),
						children: [/* @__PURE__ */ (0, Q.jsx)("p", {
							className: "text-caption-1-medium text-text-secondary",
							children: Y("cleanup:organize.applyPreset")
						}), /* @__PURE__ */ (0, Q.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: n.presets.map((e) => {
								let t = Ue(e, "label");
								return /* @__PURE__ */ (0, Q.jsx)(i, {
									variant: "secondary",
									size: "small",
									title: e.example || t,
									className: "max-w-full [&>span]:min-w-0 [&>span]:shrink",
									onClick: () => {
										ce({
											file: e.file,
											dir: e.dir
										}), A.current = !1;
									},
									children: /* @__PURE__ */ (0, Q.jsx)("span", {
										className: "truncate",
										children: t
									})
								}, e.id || e.label);
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, Q.jsxs)("p", {
						"aria-live": "polite",
						"aria-busy": D.isFetching,
						"data-organize-example": "",
						className: "text-caption-1-regular text-text-secondary",
						children: [Y("cleanup:organize.examplePath"), /* @__PURE__ */ (0, Q.jsx)("code", {
							className: "wrap-anywhere",
							children: D.data?.example || D.data?.error || (D.isError ? G(D.error) : Y("cleanup:organize.previewLoading"))
						})]
					}),
					n?.placeholders?.length ? /* @__PURE__ */ (0, Q.jsxs)("div", {
						className: "flex flex-col gap-2",
						role: "group",
						"aria-label": Y("cleanup:organize.insertParameter"),
						children: [/* @__PURE__ */ (0, Q.jsxs)("p", {
							className: "text-caption-1-regular text-text-secondary",
							"aria-live": "polite",
							children: [/* @__PURE__ */ (0, Q.jsx)("strong", {
								className: "text-caption-1-semibold text-text-primary",
								children: Y("cleanup:organize.insertParameter")
							}), Y("cleanup:organize.insertTarget", { target: Y(O === "file" ? "cleanup:organize.fileTemplate" : "cleanup:organize.dirTemplate") })]
						}), /* @__PURE__ */ (0, Q.jsx)("div", {
							className: "flex flex-wrap gap-1",
							children: n.placeholders.map((e) => {
								let t = Vt(`labels.organizeTemplates.placeholder.${e.key}`, e.label);
								return /* @__PURE__ */ (0, Q.jsx)(i, {
									variant: "ghost",
									size: "small",
									"aria-label": `${t} {${e.key}}`,
									onClick: () => V(e.key),
									children: /* @__PURE__ */ (0, Q.jsxs)("span", {
										className: "inline-flex flex-wrap items-center gap-x-1.5",
										children: [/* @__PURE__ */ (0, Q.jsx)("code", { children: `{${e.key}}` }), /* @__PURE__ */ (0, Q.jsx)("span", {
											className: "text-text-secondary",
											children: t
										})]
									})
								}, e.key);
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, Q.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						children: ne
					})
				]
			}),
			/* @__PURE__ */ (0, Q.jsx)("div", {
				"aria-live": "polite",
				className: "mt-3 flex flex-col gap-2 empty:hidden",
				children: H
			})
		]
	});
}
// src/react/data-cleanup/orphan-records-card.tsx
var Pn = J("play"), Fn = Object.fromEntries([
	...le,
	["rating", Y("catalog:shared.rating")],
	["play_count", Y("catalog:catalogList.plays")],
	["last_played", Y("catalog:catalogList.lastWatched")],
	["o_count", Y("catalog:catalogList.climaxCount")]
]), In = () => q.invalidateQueries({
	queryKey: ie,
	exact: !0
});
function Ln(e, t) {
	return We({
		title: Y("cleanup:orphans.deleteRecord"),
		holdToConfirm: !0,
		body: Pt(e.records) ? Y("cleanup:orphans.deleteBodyWithActivity", {
			name: e.name,
			records: Pt(e.records)
		}) : Y("cleanup:orphans.deleteBody", { name: e.name }),
		confirmLabel: Y("cleanup:orphans.deleteRecord"),
		danger: !0,
		onConfirm: t
	});
}
async function Rn(e, t) {
	t((await Nt(e.id)).blocked.length ? Y("cleanup:orphans.fileRestored", { name: e.name }) : Y("cleanup:orphans.recordDeleted", { name: e.name })), In();
}
function zn({ item: e, toast: t }) {
	let [n, r] = (0, Z.useState)(e.candidates[0]?.id ?? null), a = $t({
		mutationFn: () => Le(e.id, Number(n)),
		onSuccess: () => {
			let r = e.candidates.find((e) => e.id === n);
			t(Y("cleanup:orphans.attached", {
				name: e.name,
				target: r?.name ?? Y("cleanup:orphans.selectedFile")
			})), In();
		},
		onError: (e) => t(G(e))
	}), o = $t({ mutationFn: () => Rn(e, t) }), s = () => {
		Ln(e, () => o.mutateAsync());
	}, c = a.isPending || o.isPending;
	return /* @__PURE__ */ (0, Q.jsxs)("span", {
		className: "flex min-w-0 flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, Q.jsx)(i, {
				variant: "secondary",
				size: "small",
				...W(c),
				onClick: s,
				children: Y("cleanup:orphans.deleteRecord")
			}),
			e.candidates.length ? /* @__PURE__ */ (0, Q.jsx)(_e, {
				"data-orphan-target": "",
				"aria-label": Y("cleanup:orphans.targetLabel", { name: e.name }),
				prefix: Y("cleanup:orphans.targetPrefix"),
				className: "w-52",
				selectedKey: n,
				onSelectionChange: (e) => {
					e !== null && r(Number(e));
				},
				children: e.candidates.map((e) => /* @__PURE__ */ (0, Q.jsx)(ve, {
					id: e.id,
					textValue: ze(e),
					children: ze(e)
				}, e.id))
			}) : null,
			e.candidates.length ? /* @__PURE__ */ (0, Q.jsx)(i, {
				variant: "primary",
				size: "small",
				disabled: n === null,
				...W(c),
				onClick: () => a.mutate(),
				children: Y("cleanup:orphans.moveActivity")
			}) : null
		]
	});
}
function Bn({ item: e }) {
	return /* @__PURE__ */ (0, Q.jsxs)("span", {
		className: "flex min-w-0 items-center gap-3",
		children: [/* @__PURE__ */ (0, Q.jsxs)("span", {
			className: "relative inline-grid aspect-16/10 w-24 flex-none place-items-center max-cleanup-tight:hidden overflow-hidden rounded-lg border border-separator-border bg-media-placeholder text-text-tertiary",
			children: [/* @__PURE__ */ (0, Q.jsx)(Pn, {
				"aria-hidden": !0,
				className: "size-5"
			}), e.has_thumb ? /* @__PURE__ */ (0, Q.jsx)(C, {
				src: `/thumb?id=${e.id}&c=4`,
				alt: "",
				loading: "lazy",
				className: "absolute inset-0 size-full object-contain"
			}) : null]
		}), /* @__PURE__ */ (0, Q.jsxs)("span", {
			className: "flex min-w-0 flex-1 flex-col gap-0.5",
			children: [/* @__PURE__ */ (0, Q.jsx)("span", {
				title: e.name,
				className: "truncate text-body-regular text-text-primary",
				children: e.name
			}), /* @__PURE__ */ (0, Q.jsxs)("small", {
				className: "flex min-w-0 items-center gap-1.5 text-caption-1-regular text-text-secondary",
				children: [
					e.code ? /* @__PURE__ */ (0, Q.jsx)("span", {
						className: "shrink-0",
						children: e.code
					}) : null,
					e.code && e.location ? /* @__PURE__ */ (0, Q.jsx)("span", {
						"aria-hidden": "true",
						children: "·"
					}) : null,
					e.location ? /* @__PURE__ */ (0, Q.jsx)(be, {
						source: e.location,
						label: ee[e.location] || e.location
					}) : null
				]
			})]
		})]
	});
}
function Vn({ toast: e }) {
	let [t, n] = (0, Z.useState)([]), r = X({
		queryKey: ie,
		queryFn: ({ signal: e }) => lt(e)
	}), i = r.data?.items ?? [], a = { receipt: e }, o = (t) => {
		let n = [{
			id: "delete",
			label: Y("cleanup:orphans.deleteRecord"),
			icon: _,
			danger: !0,
			run: () => {
				Ln(t, () => Rn(t, e));
			}
		}];
		return t.candidates.length && n.unshift({
			id: "target",
			label: Y("cleanup:orphans.targetLabel", { name: t.name }),
			icon: St,
			run: (e) => {
				e.querySelector("[data-orphan-target] button")?.click();
			}
		}), n;
	}, s = (e) => {
		let t = null;
		return {
			key: "purge",
			label: Y("cleanup:orphans.deleteSelectedCount", { count: e }),
			reversal: "irreversible",
			danger: !0,
			holdToConfirm: !0,
			confirm: (e) => ({
				title: Y("cleanup:orphans.deleteSelectedTitle"),
				danger: !0,
				body: Y("cleanup:orphans.deleteSelectedBody", { count: e.length }),
				items: e.map((e) => e.name)
			}),
			run: async (e) => {
				t = await Nt(e.map((e) => e.id));
			},
			receipt: () => t ? Y("cleanup:orphans.purged", { count: t.purged }) + (t.blocked.length ? Y("cleanup:orphans.purgedBlocked", { count: t.blocked.length }) : "") : ""
		};
	}, c = [
		{
			id: "item",
			label: Y("cleanup:shared.video"),
			width: 480,
			min: 320,
			value: (e) => e.name,
			render: (e) => /* @__PURE__ */ (0, Q.jsx)(Bn, { item: e })
		},
		{
			id: "records",
			label: Y("cleanup:orphans.columnActivity"),
			width: 176,
			min: 144,
			value: (e) => Pt(e.records),
			filter: {
				values: (e) => Object.keys(e.records).filter((t) => e.records[t]),
				option: (e) => ({ label: Fn[e] || e })
			},
			render: (e) => /* @__PURE__ */ (0, Q.jsx)("span", {
				className: "block min-w-0 whitespace-normal wrap-anywhere",
				children: Pt(e.records) || Y("cleanup:shared.none")
			})
		},
		{
			id: "target",
			label: Y("cleanup:shared.actions"),
			width: i.some((e) => e.candidates.length) ? 360 : 128,
			min: 128,
			value: (e) => e.candidates.length,
			render: (t) => /* @__PURE__ */ (0, Q.jsx)(zn, {
				item: t,
				toast: e
			})
		}
	];
	return /* @__PURE__ */ (0, Q.jsx)("section", {
		id: "orphan-records",
		"aria-labelledby": "orphan-records-title",
		className: "flex scroll-mt-20 flex-col gap-4",
		children: r.isError ? /* @__PURE__ */ (0, Q.jsxs)(y, {
			layout: "stack",
			labelledBy: "orphan-records-title",
			children: [/* @__PURE__ */ (0, Q.jsx)(b, {
				id: "orphan-records-title",
				children: Y("cleanup:tools.orphanRecords")
			}), /* @__PURE__ */ (0, Q.jsx)(V, {
				titleKey: "cleanup:orphans.loadFailed",
				query: r
			})]
		}) : /* @__PURE__ */ (0, Q.jsx)(g, {
			preferenceId: "orphan-records",
			label: Y("cleanup:orphans.tableLabel"),
			items: i,
			columns: c,
			contextOperations: o,
			title: Y("cleanup:tools.orphanRecords"),
			titleId: "orphan-records-title",
			unit: Y("cleanup:orphans.unit"),
			description: ae,
			rowId: (e) => String(e.id),
			rowLabel: (e) => e.name,
			searchText: (e) => [
				e.name,
				e.code,
				...e.candidates.map((e) => e.name)
			].join(" "),
			selected: t,
			onSelected: n,
			actions: (e) => [{
				items: e,
				host: a,
				action: s(e.length),
				done: () => {
					n([]), In();
				}
			}]
		})
	});
}
// src/react/data-cleanup/performer-delete-card.tsx
function Hn({ person: e }) {
	let t = Je("performer", e.k, e.entity_id);
	return /* @__PURE__ */ (0, Q.jsxs)("a", {
		href: Xe("performer", e.k, e.entity_id),
		title: t,
		className: "flex min-w-0 items-center gap-3 text-text-primary",
		children: [/* @__PURE__ */ (0, Q.jsx)("span", {
			"aria-hidden": !0,
			className: Ge("relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium", D),
			dangerouslySetInnerHTML: { __html: `<span>${Ze(gt(t))}</span>` + Ye({
				kind: "performer",
				id: e.entity_id,
				hasImage: e.has_image,
				version: e.image_version,
				focus: e.avatar_focus,
				thumb: !0
			}) }
		}), /* @__PURE__ */ (0, Q.jsx)("span", {
			className: "min-w-0 wrap-anywhere",
			children: t
		})]
	});
}
function Un(e, t, n) {
	let r = (e) => e.slice(0, 5).join(Y("cleanup:shared.listSeparator")), i = e.length > 5 ? Y("cleanup:performerDelete.moreNames", {
		names: r(e),
		total: e.length
	}) : r(e), a = t.length > 5 ? Y("cleanup:performerDelete.moreExamples", {
		examples: r(t),
		total: t.length
	}) : r(t);
	return [
		Y("cleanup:performerDelete.bodyScope", {
			names: i,
			count: n.total,
			size: _t(n.bytes)
		}),
		Y("cleanup:performerDelete.bodyWarning"),
		...n.shared ? [Y("cleanup:performerDelete.sharedFiles", { count: n.shared })] : [],
		Y("cleanup:performerDelete.bodyExamples", { examples: a })
	].join(Y("cleanup:shared.sentenceGap"));
}
function Wn({ toast: e }) {
	Qt();
	let n = X({
		queryKey: oe,
		queryFn: ({ signal: e }) => Qe(e)
	}), [r, a] = (0, Z.useState)([]), [o, s] = (0, Z.useState)(""), [c, l] = (0, Z.useState)(null), [u, d] = (0, Z.useState)(""), p = {
		receipt: e,
		failure: (e) => d(G(e))
	}, m = (0, Z.useMemo)(() => [
		{
			id: "name",
			label: Y("cleanup:shared.actress"),
			width: 280,
			min: 160,
			value: (e) => e.k,
			filter: {
				values: (e) => e.k,
				option: (e, t) => ({
					label: Je("performer", e, t?.entity_id),
					searchTerms: t?.aliases,
					leading: t && /* @__PURE__ */ (0, Q.jsx)(f, { person: {
						...t,
						id: t.entity_id,
						name: e
					} })
				})
			},
			render: (e) => /* @__PURE__ */ (0, Q.jsx)(Hn, { person: e })
		},
		{
			id: "works",
			label: Y("cleanup:shared.videos"),
			width: 104,
			min: 80,
			value: (e) => e.n,
			filter: {
				range: "count",
				value: (e) => e.n
			},
			render: (e) => Y("cleanup:performerDelete.videoCount", { count: e.n })
		},
		{
			id: "files",
			label: Y("cleanup:shared.files"),
			width: 104,
			min: 80,
			value: (e) => e.file_count,
			filter: {
				range: "count",
				value: (e) => e.file_count
			},
			render: (e) => Y("cleanup:performerDelete.fileCount", { count: e.file_count })
		},
		{
			id: "bytes",
			label: Y("cleanup:performerDelete.columnSize"),
			width: 136,
			min: 104,
			value: (e) => e.bytes,
			filter: {
				range: "size",
				value: (e) => e.bytes
			},
			render: (e) => _t(e.bytes)
		}
	], []), h = o.toLocaleLowerCase(), v = (n.data?.items || []).filter((e) => !h || [
		e.k,
		Je("performer", e.k, e.entity_id),
		...e.aliases
	].some((e) => e.toLocaleLowerCase().includes(h))), x = () => {
		let e = null, t = null;
		return {
			key: "performer-delete",
			label: Y("cleanup:performerDelete.deleteSelected"),
			reversal: "irreversible",
			danger: !0,
			holdToConfirm: !0,
			confirm: async (t) => {
				d("");
				let n = await $e(t.map((e) => e.entity_id));
				if (!n.total) throw Error(Y("cleanup:performerDelete.nothingToDelete"));
				e = n;
				let r = n.performers.map((e) => Je("performer", e.name, e.id)), i = [...new Set(n.items.map((e) => e.code || e.name || `#${e.id}`))];
				return {
					title: Y("cleanup:performerDelete.confirmTitle"),
					confirmLabel: Y("cleanup:performerDelete.confirm"),
					danger: !0,
					body: Un(r, i, n)
				};
			},
			run: async () => {
				t = await qe(e), l(t), await Promise.all([q.invalidateQueries({
					queryKey: oe,
					exact: !0
				}), q.invalidateQueries({
					queryKey: we,
					exact: !0
				})]);
			},
			receipt: () => t ? Y("cleanup:performerDelete.purged", { count: t.purged }) + (t.blocked.length ? Y("cleanup:performerDelete.doneBlocked", { count: t.blocked.length }) : "") : ""
		};
	}, S = c ? [
		...c.blocked.map((e) => ({
			path: e.path,
			reason: Vt(e.reason_code ?? "", e.reason, e.reason_params)
		})),
		...c.cleanup_pending,
		...c.cache_blocked.map((e) => ({
			path: e.name,
			reason: e.reason
		}))
	] : [];
	return /* @__PURE__ */ (0, Q.jsxs)("section", {
		id: "batch-delete",
		className: "flex min-w-0 scroll-mt-20 flex-col gap-3",
		"aria-label": Y("cleanup:tools.bulkDelete"),
		children: [
			n.isPending ? /* @__PURE__ */ (0, Q.jsx)("div", { dangerouslySetInnerHTML: { __html: He("batch-delete") } }) : n.isError ? /* @__PURE__ */ (0, Q.jsxs)(y, {
				layout: "stack",
				labelledBy: "batch-delete-title",
				children: [/* @__PURE__ */ (0, Q.jsx)(b, {
					id: "batch-delete-title",
					children: Y("cleanup:tools.bulkDelete")
				}), /* @__PURE__ */ (0, Q.jsx)(z, {
					tone: "error",
					title: Y("cleanup:performerDelete.loadFailed"),
					action: /* @__PURE__ */ (0, Q.jsx)(i, {
						variant: "secondary",
						size: "small",
						onClick: () => void n.refetch(),
						children: Y("cleanup:shared.retry")
					}),
					children: G(n.error)
				})]
			}) : /* @__PURE__ */ (0, Q.jsx)(g, {
				preferenceId: "performer-delete",
				label: Y("cleanup:performerDelete.tableLabel"),
				title: Y("cleanup:tools.bulkDelete"),
				titleId: "batch-delete-title",
				unit: Y("cleanup:performerDelete.unit"),
				description: t,
				items: v,
				columns: m,
				rowId: (e) => String(e.entity_id),
				rowLabel: (e) => Je("performer", e.k, e.entity_id),
				selected: r,
				onSelected: a,
				toolbarActions: /* @__PURE__ */ (0, Q.jsx)(w, {
					label: Y("cleanup:performerDelete.search"),
					value: o,
					onQuery: (e) => {
						s(e), a([]);
					}
				}),
				actions: (e, t) => [{
					action: x(),
					items: e,
					host: p,
					done: t,
					rowAction: {
						label: Y("cleanup:performerDelete.deleteVideosForRow"),
						icon: _
					}
				}]
			}),
			u ? /* @__PURE__ */ (0, Q.jsx)(z, {
				tone: "error",
				title: Y("cleanup:performerDelete.planFailed"),
				children: u
			}) : null,
			c ? /* @__PURE__ */ (0, Q.jsx)(z, {
				tone: S.length ? "warning" : "info",
				title: Y("cleanup:performerDelete.purged", { count: c.purged }),
				extra: S.length ? /* @__PURE__ */ (0, Q.jsx)("div", {
					className: "flex flex-col gap-2 text-body-2-regular wrap-anywhere",
					children: S.slice(0, 5).map((e, t) => /* @__PURE__ */ (0, Q.jsx)("p", { children: Y("shell:format.withNote", {
						text: e.path,
						note: e.reason
					}) }, t))
				}) : null,
				children: S.length ? Y("cleanup:performerDelete.partialFailure", {
					count: c.blocked.length,
					quarantined: c.cleanup_pending.length,
					cacheFiles: c.cache_blocked.length
				}) : Y("cleanup:performerDelete.done")
			}) : null
		]
	});
}
// src/react/data-cleanup/resource-sync-card.tsx
var Gn = J("git-compare"), Kn = J("rotate-cw"), qn = Y("cleanup:resourceSync.cleanUpDead"), Jn = "px-6 py-3", Yn = "inline-grid w-full grid-flow-col auto-cols-fr gap-4 max-plain-stat-pair:grid-flow-row max-plain-stat-pair:grid-cols-2 max-plain-stat-single:grid-cols-1", Xn = (e) => Number(e || 0).toLocaleString();
function Zn({ scan: e, partial: t = !1 }) {
	let n = e.cache ?? {
		files: 0,
		bytes: 0
	};
	return /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsx)("div", {
		className: Yn,
		children: (e.sources ?? []).map((e) => {
			let t = e.online ? "cleanup:resourceSync.online" : "cleanup:resourceSync.offline";
			return /* @__PURE__ */ (0, Q.jsxs)(on, {
				label: me[e.location] || Y("cleanup:resourceSync.storageFallback"),
				icon: () => /* @__PURE__ */ (0, Q.jsx)(xe, { mark: R[e.location] ?? "database" }),
				figure: e.online ? Y("cleanup:resourceSync.missingCount", { count: Number(e.missing || 0) }) : "—",
				meta: e.online ? Ht(e) : Y("cleanup:resourceSync.skipped", { summary: Ht(e) }),
				children: [/* @__PURE__ */ (0, Q.jsx)("div", {
					className: "absolute end-4 top-4",
					children: /* @__PURE__ */ (0, Q.jsx)(ln, {
						online: e.online,
						children: /* @__PURE__ */ (0, Q.jsx)("span", {
							"data-copy-key": t.replace(":", "."),
							children: Y(t)
						})
					})
				}), e.online && e.unreadable > 0 && /* @__PURE__ */ (0, Q.jsx)("div", {
					"data-snapshot-status": "",
					children: /* @__PURE__ */ (0, Q.jsxs)(Ce, {
						tone: "warning",
						children: [
							Xn(e.unreadable),
							" ",
							Y("cleanup:resourceSync.unreadableDirs")
						]
					})
				})]
			}, e.location);
		})
	}), !t && /* @__PURE__ */ (0, Q.jsxs)("div", {
		className: Yn,
		children: [
			/* @__PURE__ */ (0, Q.jsx)(on, {
				icon: P,
				accent: 0,
				label: Y("cleanup:resourceSync.toPurge"),
				figure: Y("cleanup:resourceSync.purgeCount", { count: Number(Mt(e) || 0) }),
				meta: Y("cleanup:resourceSync.purgeHint")
			}),
			/* @__PURE__ */ (0, Q.jsx)(on, {
				icon: De,
				accent: 1,
				label: Y("cleanup:resourceSync.toVanish"),
				figure: Y("cleanup:resourceSync.vanishCount", { count: Number(e.vanish || 0) }),
				meta: Y("cleanup:resourceSync.vanishHint")
			}),
			/* @__PURE__ */ (0, Q.jsx)(on, {
				icon: bt,
				accent: 2,
				label: Y("cleanup:resourceSync.emptyDirs"),
				figure: Y("cleanup:resourceSync.emptyDirCount", { count: Number(e.empty || 0) }),
				meta: Y("cleanup:resourceSync.emptyDirsHint")
			}),
			/* @__PURE__ */ (0, Q.jsx)(on, {
				icon: Oe,
				accent: 3,
				label: Y("cleanup:resourceSync.cache"),
				figure: Y("cleanup:resourceSync.cacheCount", { count: Number(n.files || 0) }),
				meta: n.files ? _t(n.bytes) : ""
			})
		]
	})] });
}
function Qn({ toast: t, writeAccess: n }) {
	let r = Zt({
		queryKey: H,
		queryFn: ({ signal: e }) => ft(e),
		start: qt,
		onFinish: (e) => {
			if (q.invalidateQueries({
				queryKey: we,
				exact: !0
			}), q.invalidateQueries({
				queryKey: fe,
				exact: !0
			}), e.status !== "complete") return;
			let { done: n, left: r } = Pe(e);
			r ? t(Y("cleanup:resourceSync.applyLeftovers", {
				done: Xn(n),
				count: Number(r || 0)
			}), { warning: !0 }) : t(Y("cleanup:resourceSync.cleaned"));
		}
	}), o = Zt({
		queryKey: fe,
		queryFn: ({ signal: e }) => pt(e),
		start: Jt,
		onStarted: () => r.dismiss()
	}), s = o.start.isPending ? void 0 : o.job, c = o.running || o.start.isPending, l = r.running || r.start.isPending, u = !!o.job && !!r.job, d = u && n?.readOnly === !1, f = s?.status === "complete" || s?.status === "failed", p = Y(c ? "cleanup:resourceSync.scanning" : f ? "cleanup:resourceSync.scanAgain" : "cleanup:resourceSync.checkFiles"), m = (e) => void We({
		holdToConfirm: !0,
		title: qn,
		body: Ne(e),
		confirmLabel: qn,
		danger: !0,
		onConfirm: () => r.start.mutateAsync(e.scan_id || "")
	}), h = o.start.isPending || o.start.isError ? null : r.outcome, g = (e) => {
		let t = Pe(e).left > 0;
		return /* @__PURE__ */ (0, Q.jsx)(z, {
			tone: t ? "warning" : "success",
			title: Y(t ? "cleanup:shared.partiallyCompleted" : "cleanup:resourceSync.cleanupResult"),
			children: Ie(e, _t)
		});
	}, _ = null, v = null;
	if (h?.status === "failed") v = /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: Y("cleanup:resourceSync.cleanupIncomplete"),
		action: /* @__PURE__ */ (0, Q.jsx)(a, {
			href: "/tasks",
			size: "small",
			variant: "secondary",
			children: /* @__PURE__ */ (0, Q.jsx)("span", {
				"data-copy-key": "shell.routeTitle.tasks",
				children: Y("shell:routeTitle.tasks")
			})
		}),
		children: K(h, "error") || Y("cleanup:shared.checkTaskLogFiles")
	});
	else if (h) v = g(h);
	else if (r.running) _ = /* @__PURE__ */ (0, Q.jsx)(Te, {
		embedded: !0,
		kind: Ae("resource-apply"),
		label: K(r.job) || Y("cleanup:resourceSync.applying")
	});
	else if (o.start.isError) v = /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: Y("cleanup:resourceSync.scanFailed"),
		children: G(o.start.error)
	});
	else if (o.query.isError && s) v = /* @__PURE__ */ (0, Q.jsx)(V, {
		titleKey: "cleanup:resourceSync.scanStatusUnavailable",
		query: o.query,
		className: Jn
	});
	else if (s?.status === "running") {
		let t = Bt(s);
		_ = /* @__PURE__ */ (0, Q.jsx)(Te, {
			embedded: !0,
			kind: Ae("resource-scan"),
			label: t,
			labelContent: s.total_sources ? /* @__PURE__ */ (0, Q.jsx)(e, { value: t }) : t,
			value: s.completed_sources,
			total: s.total_sources
		}), s.sources?.length && (v = /* @__PURE__ */ (0, Q.jsx)(Zn, {
			scan: s,
			partial: !0
		}));
	} else if (s?.status === "failed") v = /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [s.sources?.length ? /* @__PURE__ */ (0, Q.jsx)(Zn, {
		scan: s,
		partial: !0
	}) : null, /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: Y("cleanup:resourceSync.scanFailed"),
		children: K(s, "error") || Y("cleanup:resourceSync.backgroundScanFailed")
	})] });
	else if (s?.status === "complete" && s.applied) v = r.job?.status === "complete" ? g(r.job) : /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "neutral",
		title: Y("cleanup:resourceSync.cleanupResult"),
		children: Y("cleanup:resourceSync.alreadyCleaned")
	});
	else if (s?.status === "complete") {
		let e = vt(s);
		v = /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsx)(Zn, { scan: s }), e ? /* @__PURE__ */ (0, Q.jsx)(z, {
			tone: "neutral",
			title: Y("cleanup:resourceSync.toClean"),
			action: /* @__PURE__ */ (0, Q.jsx)(i, {
				variant: "secondary",
				disabled: !d,
				...W(l),
				onClick: () => {
					d && m(s);
				},
				children: l ? Y("cleanup:resourceSync.applyingButton") : qn
			}),
			children: Fe(s)
		}) : /* @__PURE__ */ (0, Q.jsx)("p", {
			className: "mr-auto text-body-regular text-notification-success-foreground",
			children: Y("cleanup:resourceSync.nothingToClean")
		})] });
	}
	return r.start.isError && !h && (v = /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [v, /* @__PURE__ */ (0, Q.jsx)(z, {
		tone: "error",
		title: Y("cleanup:resourceSync.cleanupFailed"),
		children: G(r.start.error)
	})] })), /* @__PURE__ */ (0, Q.jsxs)("section", {
		id: "resource-sync",
		"aria-labelledby": "resource-sync-title",
		className: "flex scroll-mt-20 flex-col gap-4",
		children: [
			n?.readOnly ? /* @__PURE__ */ (0, Q.jsx)(z, {
				tone: "warning",
				action: n.writerUrl ? /* @__PURE__ */ (0, Q.jsx)(a, {
					variant: "secondary",
					size: "small",
					href: n.writerUrl,
					children: /* @__PURE__ */ (0, Q.jsx)("span", {
						"data-copy-key": "cleanup.resourceSync.goToPrimary",
						children: Y("cleanup:resourceSync.goToPrimary")
					})
				}) : void 0,
				children: n.readOnlyMessage
			}) : null,
			/* @__PURE__ */ (0, Q.jsxs)(y, {
				layout: "split",
				labelledBy: "resource-sync-title",
				footer: /* @__PURE__ */ (0, Q.jsx)(i, {
					"data-resource-scan": !0,
					leadingIcon: f && !c ? Kn : Gn,
					disabled: !u,
					...W(c),
					onClick: () => {
						u && !c && o.start.mutate();
					},
					children: p
				}),
				children: [
					/* @__PURE__ */ (0, Q.jsx)(b, {
						id: "resource-sync-title",
						gap: "small",
						children: Y("cleanup:tools.resourceSync")
					}),
					/* @__PURE__ */ (0, Q.jsx)("p", {
						className: "max-w-190 text-body-2-regular text-text-secondary",
						children: U
					}),
					/* @__PURE__ */ (0, Q.jsxs)("div", {
						"aria-live": "polite",
						className: "mt-4 flex flex-col gap-2 empty:hidden",
						children: [o.query.isPending || r.query.isPending ? /* @__PURE__ */ (0, Q.jsx)("div", {
							role: "status",
							"aria-label": Y("cleanup:resourceSync.statusLoading"),
							"data-skeleton": "",
							className: "skeleton-sheen h-6 rounded-md"
						}) : null, _]
					})
				]
			}),
			/* @__PURE__ */ (0, Q.jsxs)("div", {
				"aria-live": "polite",
				className: "flex flex-col gap-4 empty:hidden",
				children: [
					!o.job && o.query.isError ? /* @__PURE__ */ (0, Q.jsx)(V, {
						titleKey: "cleanup:resourceSync.scanStatusUnavailable",
						query: o.query,
						className: Jn
					}) : null,
					r.query.isError ? /* @__PURE__ */ (0, Q.jsx)(V, {
						titleKey: "cleanup:resourceSync.applyStatusUnavailable",
						query: r.query,
						className: Jn
					}) : null,
					v
				]
			})
		]
	});
}
// src/react/data-cleanup/data-cleanup-tool-page.tsx
function $n({ toast: e, writeAccess: t }) {
	let n = X({
		queryKey: L,
		queryFn: ({ signal: e }) => ot(e)
	});
	return n.isError ? /* @__PURE__ */ (0, Q.jsx)(V, {
		titleKey: "cleanup:resourceSync.storageLoadFailed",
		query: n
	}) : n.isPending ? /* @__PURE__ */ (0, Q.jsx)("p", {
		role: "status",
		children: Y("cleanup:resourceSync.storageLoading")
	}) : yt(n.data) ? /* @__PURE__ */ (0, Q.jsx)(Qn, {
		toast: e,
		writeAccess: t
	}) : /* @__PURE__ */ (0, Q.jsxs)(y, {
		layout: "stack",
		label: Y("cleanup:tools.resourceSync"),
		children: [
			/* @__PURE__ */ (0, Q.jsx)(b, { children: Y("cleanup:tools.resourceSync") }),
			/* @__PURE__ */ (0, Q.jsx)("p", {
				className: "text-body-regular text-text-secondary",
				children: Y("cleanup:resourceSync.noDirectories")
			}),
			/* @__PURE__ */ (0, Q.jsx)("a", {
				href: "/settings/library",
				className: "text-body-medium text-accent-600 underline",
				children: Y("cleanup:resourceSync.setUpLibrary")
			})
		]
	});
}
function er({ tool: e, toast: t, failure: n, writeAccess: r }) {
	let i = (e) => t(e), a;
	switch (e) {
		case "organize":
			a = /* @__PURE__ */ (0, Q.jsx)(Nn, {
				toast: i,
				failure: n
			});
			break;
		case "resource-sync":
			a = /* @__PURE__ */ (0, Q.jsx)($n, {
				toast: t,
				writeAccess: r
			});
			break;
		case "orphan-records":
			a = /* @__PURE__ */ (0, Q.jsx)(Vn, { toast: i });
			break;
		case "media-repair":
			a = /* @__PURE__ */ (0, Q.jsx)(bn, { toast: i });
			break;
		case "links":
			a = /* @__PURE__ */ (0, Q.jsx)(On, {});
			break;
		case "batch-delete": a = /* @__PURE__ */ (0, Q.jsx)(Wn, { toast: i });
	}
	return /* @__PURE__ */ (0, Q.jsx)(an, { children: a });
}
// src/react/data-cleanup/data-cleanup-page.tsx
function tr(e, t) {
	return e.data === void 0 ? e.isError ? {
		figure: Y("cleanup:overview.loadFailed"),
		state: "error"
	} : {
		figure: Y("cleanup:overview.loading"),
		state: "loading"
	} : t(e.data);
}
function nr({ section: e, label: t, icon: n, accent: r, value: i, open: a }) {
	return /* @__PURE__ */ (0, Q.jsx)(Se, {
		onPress: () => a(e),
		busy: i.state === "loading",
		attrs: {
			"data-cleanup-go": e,
			"data-entry-state": i.state
		},
		children: /* @__PURE__ */ (0, Q.jsx)(on, {
			label: t,
			icon: n,
			accent: r,
			figure: i.figure,
			meta: i.meta
		})
	});
}
function rr({ tool: e, navigate: t }) {
	let n = J(e.icon);
	return /* @__PURE__ */ (0, Q.jsx)(_n, {
		label: e.title,
		icon: n,
		summary: e.description,
		attributes: { "data-cleanup-tool": e.key },
		onOpen: () => t(e.path + location.search)
	});
}
var ir = J("square-check-big"), ar = J("sparkles"), or = J("file-stack"), sr = J("file-archive"), cr = J("trash"), lr = () => {
	for (let e of [
		pe,
		ce,
		h,
		E
	]) q.invalidateQueries({
		queryKey: e,
		exact: !0
	});
};
function ur({ toast: e, open: t, navigate: n }) {
	let r = X({
		queryKey: pe,
		queryFn: ({ signal: e }) => mt(e)
	}), i = X({
		queryKey: ce,
		queryFn: ({ signal: e }) => ut(e)
	}), a = X({
		queryKey: h,
		queryFn: ({ signal: e }) => et(e)
	}), o = X({
		queryKey: E,
		queryFn: ({ signal: e }) => tt(e)
	}), u = X({
		queryKey: we,
		queryFn: ({ signal: e }) => ht(e)
	});
	return (0, Z.useEffect)(() => {
		let e = c[location.hash];
		e && Dt.replace(e + location.search);
	}, []), /* @__PURE__ */ (0, Q.jsxs)(an, { children: [
		/* @__PURE__ */ (0, Q.jsxs)("section", {
			"aria-labelledby": "cleanup-pending",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, Q.jsx)(ge, {
				id: "cleanup-pending",
				children: Y("cleanup:overview.needsAttention")
			}), /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: he,
				children: [
					/* @__PURE__ */ (0, Q.jsx)(nr, {
						section: "review",
						label: Y("cleanup:overview.review"),
						icon: ir,
						accent: 0,
						open: t,
						value: tr(r, Rt)
					}),
					/* @__PURE__ */ (0, Q.jsx)(nr, {
						section: "duplicates",
						label: Y("cleanup:overview.duplicates"),
						icon: or,
						accent: 1,
						open: t,
						value: tr(a, (e) => Number(e.total || 0) ? {
							figure: Y("cleanup:overview.duplicateGroups", { count: Number(e.total) }),
							meta: [Y("cleanup:overview.duplicateFiles", { files: Number(e.files || 0).toLocaleString() }), Y("cleanup:overview.reclaimable", { size: _t(e.reclaimable || 0) })].join(" · ")
						} : {
							figure: Y("cleanup:overview.duplicateGroups", { count: 0 }),
							meta: Y("cleanup:overview.noDuplicates")
						})
					}),
					/* @__PURE__ */ (0, Q.jsx)(nr, {
						section: "ads",
						label: Y("cleanup:overview.junkFiles"),
						icon: sr,
						accent: 2,
						open: t,
						value: tr(o, (e) => ({
							figure: Y("cleanup:overview.junkUndecided", { count: Number(e.pending_total || 0) }),
							meta: xt(e)
						}))
					}),
					/* @__PURE__ */ (0, Q.jsx)(nr, {
						section: "quality",
						label: Y("cleanup:overview.hdUpgrades"),
						icon: ar,
						accent: 3,
						open: t,
						value: tr(i, (e) => ({ figure: Y("cleanup:overview.upgradesPending", { count: Number(e.total || 0) }) }))
					}),
					/* @__PURE__ */ (0, Q.jsx)(nr, {
						section: "trash",
						label: Y("cleanup:overview.trash"),
						icon: cr,
						accent: 4,
						open: t,
						value: tr(u, (e) => ({
							figure: Y("cleanup:overview.trashCount", { count: Number(e.total || 0) }),
							meta: e.total ? Y("cleanup:overview.trashSize", { size: _t(e.bytes || 0) }) : Y("cleanup:overview.trashEmptyHint")
						}))
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, Q.jsx)("div", {
			id: "libraryProcessing",
			className: "scroll-mt-20",
			children: /* @__PURE__ */ (0, Q.jsx)(N, {
				toast: (t) => e(t),
				onComplete: lr
			})
		}),
		/* @__PURE__ */ (0, Q.jsx)(hn, {}),
		/* @__PURE__ */ (0, Q.jsxs)("section", {
			"aria-labelledby": "cleanup-maintenance",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, Q.jsx)(ge, {
				id: "cleanup-maintenance",
				children: Y("cleanup:overview.maintenanceSection")
			}), /* @__PURE__ */ (0, Q.jsx)("div", {
				className: s,
				children: l.filter((e) => e.key !== "batch-delete").map((e) => /* @__PURE__ */ (0, Q.jsx)(rr, {
					tool: e,
					navigate: n
				}, e.key))
			})]
		}),
		/* @__PURE__ */ (0, Q.jsxs)("section", {
			"aria-labelledby": "cleanup-deletion",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, Q.jsx)(ge, {
				id: "cleanup-deletion",
				children: Y("cleanup:overview.deletionSection")
			}), /* @__PURE__ */ (0, Q.jsx)("div", {
				className: s,
				children: l.filter((e) => e.key === "batch-delete").map((e) => /* @__PURE__ */ (0, Q.jsx)(rr, {
					tool: e,
					navigate: n
				}, e.key))
			})]
		})
	] });
}
export { ur as DataCleanupPage, er as DataCleanupToolPage };

//# debugId=0681e353-1059-4bec-ace7-0c44c2731315