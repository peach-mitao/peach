(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "0449b60a-b252-4be0-89a9-0bc2792a2ecb", e._sentryDebugIdIdentifier = "sentry-dbid-0449b60a-b252-4be0-89a9-0bc2792a2ecb");
	} catch {}
})();
import { AnimatedNumber as e, BATCH_DELETE_TEXT as t, BC as n, Button as r, ButtonLink as i, CLEANUP_ENTRY as a, CLEANUP_ENTRY_GRID as o, CLEANUP_HASH_REDIRECTS as s, CLEANUP_TOOLS as c, Chip as l, ColumnFilterAvatar as u, DIRECTORY_TEMPLATE_ERROR as d, DUPLICATES_KEY as f, DataTable as p, Fieldset as m, FieldsetTitle as h, IDLE_REPAIR as g, IconButton as _, ImageWithFallback as v, IndexSearch as y, Input as b, JUNK_KEY as x, LEGACY_AVATAR_IMG as S, LINKS_KEY as ee, LINK_CHECK_KEY as te, LINK_KINDS as C, LINK_PRUNE_KEY as ne, LOC as w, LibraryLabel as T, LibraryProcessingCard as E, M6 as D, MEDIA_REPAIR_KEY as O, MEDIA_REPAIR_URL as k, MEDIA_SOURCES_KEY as re, MEDIA_SOURCE_ICONS as ie, Note as A, ORGANIZE_KEY as j, ORGANIZE_PARAMETER_HINT as ae, ORGANIZE_SCOPE_HINT as oe, ORGANIZE_TEXT as M, ORPHAN_RECORDS_KEY as N, ORPHAN_RECORDS_TEXT as P, PERFORMER_DELETE_KEY as se, PLAIN_STAT_STRIP as F, PlainStat as I, Progress as ce, QUALITY_GOALS_KEY as L, QueryErrorNote as R, RECORD_LABELS as le, REPAIR_CARD_TEXT as z, REPAIR_LIBRARIES_KEY as ue, RESOURCE_APPLY_KEY as B, RESOURCE_SCAN_KEY as de, RESOURCE_SYNC_TEXT as V, RESULT_PANEL as fe, RESULT_SECTION as pe, REVIEW_COUNTS_KEY as H, SOURCE_LABELS as me, SectionHeading as he, Select as ge, SelectItem as _e, SiteMark as ve, SourceLabel as ye, SourceMark as be, StatusLabel as U, TRASH_KEY as xe, TaskProgress as Se, Wt as W, __toESM as Ce, activityKind as we, apiSend as Te, applyConfirmText as Ee, applyLeftovers as De, applyPlanText as Oe, applyText as ke, attachOrphan as Ae, baseName as je, busyProps as G, candidateText as Me, checkLine as Ne, cleanupToolSkeletonHtml as Pe, codedText as Fe, confirmModal as Ie, cx as Le, dZ as Re, deletePerformerVideos as ze, entityDisplayName as Be, entityFaceImg as Ve, entityPath as He, errorMessage as K, esc as Ue, fetchDeletePerformers as We, fetchDeletePlan as Ge, fetchDuplicates as Ke, fetchJunkSummary as qe, fetchLinkCheck as Je, fetchLinkPrune as Ye, fetchLinkStats as Xe, fetchMediaRepair as Ze, fetchMediaSources as Qe, fetchOrganize as $e, fetchOrganizeExample as et, fetchOrphanRecords as tt, fetchQualityGoals as nt, fetchRepairLibraries as rt, fetchResourceApply as it, fetchResourceScan as at, fetchReviewCounts as ot, fetchTrashSummary as st, firstGrapheme as ct, fmtSize as lt, hasChanges as ut, hasResourceRoots as dt, jobText as q, junkBreakdown as ft, ks as pt, linkLabel as mt, missingToolText as ht, organizeOutcome as gt, peachHistory$1 as _t, pickOrganizeFolder as vt, plainStatClass as yt, planSummary as bt, previewOrganize as xt, pruneText as St, purgeCount as Ct, purgeOrphan as wt, queryClient as J, recordsText as Tt, rememberTemplates as Et, require_jsx_runtime as Dt, require_react as Ot, reviewSummary as kt, runBulkAction as At, scanLine as jt, serverLabel as Mt, sourceMeta as Nt, spriteGlyph as Y, stageText as Pt, startLinkCheck as Ft, startLinkPrune as It, startOrganize as Lt, startResourceApply as Rt, startResourceScan as zt, statusLine as Bt, t as X, useAction as Vt, useBackgroundJob as Ht, useEntityNames as Ut, useMutation as Wt, useOrderedLibraries as Gt, useQuery as Z, withOrganizeJob as Kt } from "./peach-app.js";
import { Page as qt } from "./peach-app.page-QAncjzM1.js";
import { ErrorExcerpt as Jt } from "./peach-app.error-excerpt-Ugft6I5o.js";
import { FolderSearchIcon as Yt } from "./peach-app.folder-rows-CDuIppaT.js";
import { ConnectionStatus as Xt } from "./peach-app.connection-status-BrXhLGSm.js";
// src/react/data-cleanup/cleanup-entry-card.tsx
var Q = /* @__PURE__ */ Ce(Ot(), 1), $ = Dt(), Zt = Y("chevron-right");
function Qt({ label: e, icon: t, summary: n, detail: r, state: i, attributes: o, onOpen: s }) {
	return /* @__PURE__ */ (0, $.jsxs)("button", {
		type: "button",
		...o,
		className: a.face,
		onClick: s,
		"data-entry-state": i,
		"aria-busy": i === "loading" || void 0,
		children: [
			/* @__PURE__ */ (0, $.jsx)("span", {
				"aria-hidden": !0,
				className: a.icon,
				children: /* @__PURE__ */ (0, $.jsx)(t, {
					"aria-hidden": !0,
					className: "size-5"
				})
			}),
			/* @__PURE__ */ (0, $.jsxs)("span", {
				className: a.body,
				children: [
					/* @__PURE__ */ (0, $.jsx)("span", {
						className: a.title,
						children: e
					}),
					/* @__PURE__ */ (0, $.jsx)("span", {
						className: Le(a.summary, i === "error" && "text-text-error-primary"),
						children: n
					}),
					r ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: a.detail,
						children: r
					}) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(Zt, {
				"aria-hidden": !0,
				className: a.arrow
			})
		]
	});
}
// src/react/media-repair/media-repair-card.tsx
var $t = (e) => ie[e] || e, en = (e) => J.setQueryData(O, e);
function tn({ toast: e = () => {} }) {
	let t = Ht({
		queryKey: O,
		queryFn: ({ signal: e }) => Ze(e),
		start: (e) => Te(k, {
			library: e,
			restart: !0
		}),
		onFinish: (t) => {
			t.status === "complete" && !t.failed && !t.missing_tool && e(t.repaired ? X("cleanup:mediaRepair.repaired", { count: t.repaired }) : X("cleanup:mediaRepair.nothingToRepair"));
		}
	}), n = Z({
		queryKey: ue,
		queryFn: ({ signal: e }) => rt(e)
	}), [i, a] = (0, Q.useState)(""), o = Vt(), s = t.job ?? g, c = Gt(n.data ?? [], (e) => e.id), l = s.status === "running", u = c.find((e) => e.id === (l ? s.library : i)) ?? c.find((e) => e.id === s.library) ?? c[0], d = () => {
		u && Ie({
			title: X("cleanup:mediaRepair.confirmTitle", { name: u.name }),
			body: [X("cleanup:mediaRepair.body"), ...u.metered ? [X("cleanup:mediaRepair.meteredWarning")] : []].join(X("cleanup:shared.sentenceGap")),
			confirmLabel: X("cleanup:mediaRepair.confirm"),
			onConfirm: async () => {
				await t.start.mutateAsync(u.id);
			}
		});
	}, f = () => void o.run("stop", (e) => Te(k, { stop: !0 }, "POST", e), en), p = t.outcome, _ = Bt(l ? s : p ?? g), v = o.error || q(p, "error") || (t.query.error ? X("cleanup:mediaRepair.statusUnavailable") : "");
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, $.jsx)(m, {
			layout: "split",
			label: X("cleanup:tools.mediaRepair"),
			footer: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(ge, {
				"aria-label": X("cleanup:mediaRepair.library"),
				prefix: X("cleanup:mediaRepair.library"),
				className: "w-48",
				selectedKey: u?.id ?? null,
				isDisabled: l || !c.length,
				"aria-busy": n.isPending || void 0,
				onSelectionChange: (e) => {
					e !== null && a(String(e));
				},
				children: c.map((e) => /* @__PURE__ */ (0, $.jsx)(_e, {
					id: e.id,
					textValue: e.name,
					children: /* @__PURE__ */ (0, $.jsx)(T, { library: {
						id: e.id,
						name: e.name,
						icon: $t(e.icon)
					} })
				}, e.id))
			}), l ? /* @__PURE__ */ (0, $.jsx)(r, {
				onClick: f,
				...G(o.busy === "stop"),
				children: X("cleanup:shared.stop")
			}) : /* @__PURE__ */ (0, $.jsx)(r, {
				onClick: d,
				disabled: !u,
				children: X("cleanup:mediaRepair.start")
			})] }),
			children: /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, $.jsx)(h, { children: X("cleanup:tools.mediaRepair") }),
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-2-regular text-text-secondary",
						children: z
					}),
					l && s.total ? /* @__PURE__ */ (0, $.jsx)(ce, {
						label: X("cleanup:mediaRepair.progress"),
						value: s.checked,
						max: s.total
					}) : null,
					_ ? /* @__PURE__ */ (0, $.jsx)("p", {
						role: "status",
						className: "text-caption-1-regular text-text-secondary",
						children: _
					}) : null
				]
			})
		}), /* @__PURE__ */ (0, $.jsxs)("div", {
			"aria-live": "polite",
			className: "flex flex-col gap-4 empty:hidden",
			children: [
				p?.status === "complete" && p.missing_tool ? /* @__PURE__ */ (0, $.jsx)(A, {
					tone: "warning",
					title: X("cleanup:mediaRepair.missingTool"),
					action: /* @__PURE__ */ (0, $.jsx)(r, {
						variant: "ghost",
						size: "small",
						onClick: t.dismiss,
						children: X("cleanup:mediaRepair.dismiss")
					}),
					children: ht(p)
				}) : null,
				n.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
					titleKey: "cleanup:mediaRepair.librariesUnavailable",
					query: n
				}) : null,
				v ? /* @__PURE__ */ (0, $.jsx)(A, {
					tone: "error",
					children: v
				}) : null
			]
		})]
	});
}
// src/react/data-cleanup/link-check-icon.tsx
function nn({ className: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("svg", {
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
			/* @__PURE__ */ (0, $.jsx)("path", { d: "m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71" }),
			/* @__PURE__ */ (0, $.jsx)("path", { d: "m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71" }),
			/* @__PURE__ */ (0, $.jsxs)("g", {
				"data-link-check-rays": "",
				children: [
					/* @__PURE__ */ (0, $.jsx)("path", { d: "M8 2v3" }),
					/* @__PURE__ */ (0, $.jsx)("path", { d: "M2 8h3" }),
					/* @__PURE__ */ (0, $.jsx)("path", { d: "M16 19v3" }),
					/* @__PURE__ */ (0, $.jsx)("path", { d: "M19 16h3" })
				]
			})
		]
	});
}
// src/react/data-cleanup/link-manager.tsx
var rn = Y("rotate-cw"), an = X("cleanup:links.goneHint"), on = X("cleanup:links.unclearHint"), sn = X("cleanup:links.pruneHint"), cn = (e) => Number(e || 0).toLocaleString();
function ln({ label: e, value: t, note: n }) {
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-0.5",
		children: [
			/* @__PURE__ */ (0, $.jsx)("span", {
				className: "text-caption-1-regular leading-5 text-text-secondary",
				children: e
			}),
			/* @__PURE__ */ (0, $.jsx)("b", {
				className: "text-title-2-semibold font-bold leading-5 tabular-nums text-text-primary",
				children: t
			}),
			n ? /* @__PURE__ */ (0, $.jsx)("small", {
				className: "text-caption-1-regular leading-5 text-text-secondary",
				children: n
			}) : null
		]
	});
}
function un({ title: e, items: t, hint: r, picked: i, onPick: a, actions: o, controls: s, retry: c, retrying: l, footer: d, confirmed: f = !1 }) {
	if (!t.length) return null;
	let m = [
		{
			id: "entity",
			label: X("cleanup:links.columnEntry"),
			width: 180,
			min: 128,
			value: (e) => e.entity,
			filter: {
				values: (e) => e.entity,
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, $.jsx)(u, {
					person: {
						...t.face,
						id: t.entity_id,
						name: e
					},
					kind: t.entity_kind,
					markId: t.entity_kind === "studio" || t.entity_kind === "agency" ? t.id : null
				}) })
			},
			render: (e) => /* @__PURE__ */ (0, $.jsxs)("a", {
				className: "flex min-w-24 items-center gap-2 text-text-secondary hover:text-text-primary",
				"data-inline-action": e.entity_id && e.entity_kind ? "" : void 0,
				href: e.entity_id && e.entity_kind ? He(e.entity_kind, e.entity, e.entity_id) : void 0,
				"data-link-identity": "",
				children: [/* @__PURE__ */ (0, $.jsx)("span", {
					"data-link-avatar": "",
					className: `relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium text-text-primary ${S}`,
					"aria-hidden": !0,
					dangerouslySetInnerHTML: { __html: `<span>${Ue(ct(e.entity))}</span>` + Ve({
						kind: e.entity_kind,
						id: e.entity_id,
						hasImage: e.face?.has_image,
						version: e.face?.image_version,
						focus: e.face?.avatar_focus,
						thumb: !0,
						mark: e.entity_kind === "studio" || e.entity_kind === "agency" ? e.id : null
					}) }
				}), /* @__PURE__ */ (0, $.jsx)("span", {
					className: "min-w-0 wrap-anywhere",
					children: e.entity
				})]
			})
		},
		{
			id: "kind",
			label: X("cleanup:shared.type"),
			width: 128,
			value: (e) => C[e.link_kind] || e.link_kind,
			filter: {
				values: (e) => e.link_kind,
				option: (e) => ({ label: C[e] || e })
			},
			render: (e) => C[e.link_kind] || e.link_kind
		},
		{
			id: "label",
			label: X("cleanup:links.columnName"),
			min: 128,
			value: (e) => mt(e.label),
			filter: {
				values: (e) => mt(e.label) || new URL(e.url).hostname,
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, $.jsx)(ve, { linkId: t.id }) })
			},
			render: (e) => /* @__PURE__ */ (0, $.jsx)("span", {
				className: "flex min-w-24 items-center gap-2",
				"data-link-name": "",
				children: /* @__PURE__ */ (0, $.jsx)("span", {
					className: "min-w-0 wrap-anywhere",
					children: mt(e.label) || new URL(e.url).hostname
				})
			})
		},
		{
			id: "note",
			label: X("cleanup:links.columnResult"),
			width: 320,
			min: 192,
			value: (e) => e.note,
			filter: { values: (e) => Mt(e.note_code ?? "", e.note, e.note_params) },
			render: (e) => /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "min-w-0 w-full",
				"data-link-result": f ? "gone" : "unclear",
				children: [/^(?:HTTP\s+)?[1-5]\d{2}$/.test(e.note.trim()) ? /* @__PURE__ */ (0, $.jsx)(U, {
					tone: f || /^(?:HTTP\s+)?5\d{2}$/.test(e.note.trim()) ? "error" : "warning",
					"data-link-code": "",
					children: e.note.trim()
				}) : /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-col items-start gap-1",
					children: [/* @__PURE__ */ (0, $.jsx)(U, {
						tone: f ? "error" : "warning",
						children: X(f ? "cleanup:links.dead" : "cleanup:links.inconclusive")
					}), /* @__PURE__ */ (0, $.jsx)(Jt, {
						text: Mt(e.note_code ?? "", e.note, e.note_params),
						className: "tabular-nums text-text-secondary"
					})]
				}), !f && e.temporary && e.attempts ? /* @__PURE__ */ (0, $.jsx)("span", {
					"data-link-rechecked": "",
					className: "mt-1 block text-body-2-regular text-text-secondary",
					children: X("cleanup:links.rechecked", { count: e.attempts })
				}) : null]
			})
		},
		{
			id: "url",
			label: X("cleanup:links.columnUrl"),
			width: 360,
			min: 180,
			value: (e) => e.url,
			filter: {
				values: (e) => new URL(e.url).hostname,
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, $.jsx)(ve, { linkId: t.id }) })
			},
			render: (e) => /* @__PURE__ */ (0, $.jsxs)("a", {
				href: e.url,
				target: "_blank",
				rel: "noopener noreferrer",
				title: e.url,
				"data-link-address": "",
				className: "flex min-w-0 items-center gap-1 text-text-secondary hover:text-text-primary",
				children: [
					/* @__PURE__ */ (0, $.jsx)(ve, { linkId: e.id }),
					/* @__PURE__ */ (0, $.jsx)("span", {
						"data-middle-truncate": !0,
						"data-external-link-label": "",
						className: "min-w-0 truncate",
						children: e.url
					}),
					/* @__PURE__ */ (0, $.jsx)(W, {
						"aria-hidden": !0,
						className: "size-(--icon-inline) shrink-0"
					})
				]
			})
		}
	];
	return /* @__PURE__ */ (0, $.jsx)("div", {
		className: pe,
		"data-link-results": f ? "gone" : "unclear",
		children: /* @__PURE__ */ (0, $.jsx)(p, {
			preferenceId: f ? "links-dead" : "links-unreached",
			label: e,
			items: t,
			columns: m,
			rowId: (e) => String(e.id),
			description: r,
			unit: X("cleanup:links.unit"),
			panel: !1,
			footerActions: d,
			rowLabel: (e) => X("cleanup:links.rowLabel", {
				entity: e.entity,
				link: mt(e.label) || e.url
			}),
			selected: i.map(String),
			onSelected: (e) => a(e.map(Number)),
			contextOperations: (e) => [{
				id: "copy",
				label: X("cleanup:links.copyLink"),
				icon: n,
				run: () => navigator.clipboard.writeText(e.url)
			}, ...c ? [{
				id: "retry",
				label: X("manage:shared.retryNow"),
				icon: Re,
				disabled: l,
				run: () => c(e.id)
			}] : []],
			actions: (e) => o?.(e) ?? [],
			controls: () => s
		})
	});
}
function dn() {
	let t = Z({
		queryKey: ee,
		queryFn: ({ signal: e }) => Xe(e)
	}), [n, a] = (0, Q.useState)([]), [o, s] = (0, Q.useState)([]), c = Ht({
		queryKey: ne,
		queryFn: ({ signal: e }) => Ye(e),
		start: It,
		onFinish: () => {
			J.invalidateQueries({
				queryKey: ee,
				exact: !0
			}), J.invalidateQueries({
				queryKey: te,
				exact: !0
			});
		}
	}), u = Ht({
		queryKey: te,
		queryFn: ({ signal: e }) => Je(e),
		start: Ft,
		onStarted: () => {
			c.dismiss(), a([]), s([]);
		}
	}), d = u.job, f = d?.check_id ?? "";
	(0, Q.useEffect)(() => {
		a([]), s([]);
	}, [f]);
	let p = u.running || u.start.isPending, g = c.running || c.start.isPending, _ = c.running ? c.job : void 0, v = !!u.job && !!c.job, y = d?.status === "complete", b = d?.gone ?? [], x = d?.unclear ?? [], S = y ? x : [], w = S.filter((e) => n.includes(e.id)).map((e) => e.id), T = t.data, E = (T?.top_hosts ?? []).slice(0, 3), O = (e) => {
		!v || p || e && !e.length || u.start.mutate(e ? {
			retry: e,
			checkId: f
		} : {});
	}, k = (e, t = !1) => ({
		key: t ? "prune-all" : "prune",
		label: e,
		reversal: "irreversible",
		danger: !0,
		holdToConfirm: !0,
		confirm: (e) => ({
			title: X("cleanup:links.deleteDead"),
			danger: !0,
			body: X("cleanup:links.deleteDeadBody", { count: e.length })
		}),
		run: async (e) => {
			await c.start.mutateAsync({
				checkId: f,
				ids: t ? void 0 : e.map((e) => e.id)
			});
		},
		receipt: () => ""
	}), re = { receipt: () => {} }, ie = () => {
		v && !g && b.length && At(k(X("cleanup:links.deleteDead"), !0), b, re);
	}, j = g || c.start.isError ? null : c.outcome, ae = u.start.error ?? c.start.error, oe = null, M = null;
	if (j?.status === "failed") M = /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: X("cleanup:links.pruneIncomplete"),
		action: /* @__PURE__ */ (0, $.jsx)(i, {
			href: "/tasks",
			size: "small",
			variant: "secondary",
			children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": "shell.routeTitle.tasks",
				children: X("shell:routeTitle.tasks")
			})
		}),
		children: q(j, "error") || X("cleanup:links.checkTaskLog")
	});
	else if (j && !b.length && !x.length) M = /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "success",
		title: X("cleanup:links.pruneDone"),
		children: St(j)
	});
	else if (ae) M = /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: X("cleanup:links.checkFailed"),
		children: K(ae)
	});
	else if (u.query.isError) M = /* @__PURE__ */ (0, $.jsx)(R, {
		titleKey: "cleanup:links.checkStatusFailed",
		query: u.query
	});
	else if (d?.status === "failed") M = /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: X("cleanup:links.checkFailed"),
		action: /* @__PURE__ */ (0, $.jsx)(i, {
			href: "/tasks",
			size: "small",
			variant: "secondary",
			children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": "shell.routeTitle.tasks",
				children: X("shell:routeTitle.tasks")
			})
		}),
		children: q(d, "error") || X("cleanup:links.checkTaskLog")
	});
	else if (d && d.status !== "idle") {
		let t = Ne(d);
		oe = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [d.status === "running" ? /* @__PURE__ */ (0, $.jsx)(Se, {
			embedded: !0,
			kind: we("link-check"),
			label: t,
			labelContent: d.total ? /* @__PURE__ */ (0, $.jsx)(e, { value: t }) : t,
			value: Math.min(d.checked || 0, d.total || 0),
			total: d.total
		}) : null, g ? /* @__PURE__ */ (0, $.jsx)(Se, {
			embedded: !0,
			kind: we("link-prune"),
			label: q(_) || X("cleanup:links.pruning"),
			value: _?.checked,
			total: _?.total
		}) : null] });
		let i = X("cleanup:links.retrySelected", { count: w.length });
		M = y || b.length || x.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
			className: fe,
			children: [
				j?.status === "complete" ? /* @__PURE__ */ (0, $.jsx)(A, {
					tone: "success",
					title: X("cleanup:links.pruneDone"),
					children: St(j)
				}) : null,
				/* @__PURE__ */ (0, $.jsx)(un, {
					title: X("cleanup:links.dead"),
					items: b,
					hint: an,
					picked: o,
					onPick: s,
					confirmed: !0,
					footer: y && b.length ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("p", {
						className: "mr-auto min-w-0 text-caption-1-regular text-text-secondary",
						children: sn
					}), /* @__PURE__ */ (0, $.jsx)(r, {
						variant: "secondary",
						...G(g),
						onClick: ie,
						children: X("cleanup:links.deleteDeadCount", { count: b.length })
					})] }) : null,
					actions: (e) => [{
						action: k(X("cleanup:links.deleteSelected", { count: e.length })),
						items: e,
						host: re,
						disabled: !y || g,
						rowAction: {
							label: X("cleanup:links.deleteDead"),
							icon: D
						}
					}]
				}),
				/* @__PURE__ */ (0, $.jsx)(un, {
					title: X("cleanup:links.unreached"),
					items: x,
					hint: on,
					picked: n,
					onPick: a,
					retry: y ? (e) => O([e]) : void 0,
					retrying: p,
					footer: S.length ? /* @__PURE__ */ (0, $.jsx)(r, {
						variant: "primary",
						leadingIcon: rn,
						...G(p),
						onClick: () => O(S.map((e) => e.id)),
						children: X("cleanup:links.retryAll", { count: S.length })
					}) : null,
					controls: S.length ? /* @__PURE__ */ (0, $.jsx)(r, {
						variant: "secondary",
						leadingIcon: rn,
						disabled: !w.length,
						...G(p),
						onClick: () => O(w),
						children: i
					}) : null
				}),
				y && !b.length && !x.length ? /* @__PURE__ */ (0, $.jsx)("p", {
					className: `${pe} text-body-regular text-notification-success-foreground`,
					children: X("cleanup:links.allReachable")
				}) : null
			]
		}) : null;
	}
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		id: "link-manager",
		"aria-labelledby": "link-manager-title",
		className: "flex scroll-mt-20 flex-col gap-4",
		children: [/* @__PURE__ */ (0, $.jsxs)(m, {
			layout: "stack",
			labelledBy: "link-manager-title",
			footer: /* @__PURE__ */ (0, $.jsx)(r, {
				"data-link-check": "",
				leadingIcon: nn,
				disabled: !v,
				...G(p),
				onClick: () => O(),
				children: X(p ? "cleanup:links.checking" : y ? "cleanup:links.checkAgain" : "cleanup:links.checkLinks")
			}),
			children: [
				/* @__PURE__ */ (0, $.jsx)(h, {
					id: "link-manager-title",
					gap: "small",
					children: X("cleanup:tools.links")
				}),
				c.query.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
					titleKey: "cleanup:links.pruneStatusFailed",
					query: c.query
				}) : null,
				t.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
					titleKey: "cleanup:links.statsLoadFailed",
					query: t
				}) : T ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "link-stat-grid mt-4 gap-x-8 gap-y-3",
					children: [/* @__PURE__ */ (0, $.jsx)(ln, {
						label: X("cleanup:links.totalLinks"),
						value: cn(T.total),
						note: X("cleanup:links.entitySpread", { count: Number(T.entities || 0) })
					}), Object.entries(T.by_kind ?? {}).map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(ln, {
						label: C[e] || e,
						value: cn(t)
					}, e))]
				}), E.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "mt-4 flex min-w-0 flex-col gap-0.5",
					children: [/* @__PURE__ */ (0, $.jsx)("span", {
						className: "text-caption-1-regular text-text-secondary",
						children: X("cleanup:links.topSites")
					}), /* @__PURE__ */ (0, $.jsx)("div", {
						className: "flex min-w-0 flex-wrap gap-x-5 gap-y-2",
						children: E.map(([e, t]) => /* @__PURE__ */ (0, $.jsxs)("span", {
							"data-top-host": "",
							className: "inline-flex min-w-0 max-w-full items-center gap-1.5",
							children: [/* @__PURE__ */ (0, $.jsxs)("a", {
								href: `https://${e}`,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex min-w-0 items-center gap-1.5 text-body-2-medium text-text-primary",
								children: [
									/* @__PURE__ */ (0, $.jsx)(ve, { linkId: T.top_host_link_ids?.[e] }),
									/* @__PURE__ */ (0, $.jsx)("span", {
										className: "min-w-0 wrap-anywhere",
										children: e
									}),
									/* @__PURE__ */ (0, $.jsx)(W, {
										"aria-hidden": !0,
										className: "size-(--icon-inline) shrink-0"
									})
								]
							}), /* @__PURE__ */ (0, $.jsx)(l, {
								variant: "caption",
								color: "neutral",
								children: /* @__PURE__ */ (0, $.jsx)("span", {
									className: "tabular-nums",
									children: cn(t)
								})
							})]
						}, e))
					})]
				}) : null] }) : null,
				/* @__PURE__ */ (0, $.jsx)("div", {
					"aria-live": "polite",
					className: "mt-4 flex flex-col gap-3 empty:hidden",
					children: oe
				})
			]
		}), /* @__PURE__ */ (0, $.jsx)("div", {
			"aria-live": "polite",
			className: "empty:hidden",
			children: M
		})]
	});
}
// src/react/data-cleanup/organize-card.tsx
var fn = (e, t) => t ? X("cleanup:organize.applyBodyPath", {
	name: e,
	path: t
}) : X("cleanup:organize.applyBodyAll", { name: e }), pn = X("cleanup:organize.rollbackBody"), mn = 8;
function hn({ plan: e }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("ol", {
		className: "mt-2 flex min-w-0 flex-col gap-1",
		children: e.rows.slice(0, mn).map((e) => /* @__PURE__ */ (0, $.jsxs)("li", {
			className: "flex min-w-0 items-center gap-2 text-caption-1-regular text-text-secondary",
			children: [
				/* @__PURE__ */ (0, $.jsx)("span", {
					"data-middle-truncate": !0,
					title: e.current_path,
					className: "min-w-0 truncate",
					children: je(e.current_path)
				}),
				/* @__PURE__ */ (0, $.jsx)("span", {
					"aria-hidden": !0,
					children: "→"
				}),
				/* @__PURE__ */ (0, $.jsx)("span", {
					"data-middle-truncate": !0,
					title: e.target_path,
					className: "min-w-0 truncate text-text-primary",
					children: je(e.target_path)
				})
			]
		}, e.current_path))
	}), e.truncated || e.rows.length > mn ? /* @__PURE__ */ (0, $.jsx)("p", {
		className: "text-caption-1-regular text-text-secondary",
		children: X("cleanup:organize.planTruncated")
	}) : null] });
}
function gn({ toast: e, failure: t }) {
	let n = Z({
		queryKey: j,
		queryFn: ({ signal: e }) => $e(e)
	}).data, i = n?.locations ?? [], [a, o] = (0, Q.useState)(""), s = i.some((e) => e.location === a) ? a : i[0]?.location ?? "", c = n?.templates?.[s], [l, u] = (0, Q.useState)(null), f = l?.location === s ? l : {
		location: s,
		file: c?.file ?? "",
		dir: c?.dir ?? ""
	}, p = (e) => {
		u({
			...f,
			...e
		}), L.reset();
	}, [g, v] = (0, Q.useState)({
		location: "",
		path: ""
	}), y = g.location === s ? g.path : "", [x, S] = (0, Q.useState)("move"), [ee, te] = (0, Q.useState)({
		location: "",
		path: ""
	}), C = ee.location === s ? ee.path : "", ne = (0, Q.useRef)({
		location: s,
		path: y
	});
	ne.current = {
		location: s,
		path: y
	};
	let [T, E] = (0, Q.useState)(null), D = (0, Q.useRef)(null), O = (0, Q.useRef)(null), k = (0, Q.useRef)(null), re = (0, Q.useRef)(null), N = Z({
		queryKey: [
			"organize-example",
			f.file,
			f.dir
		],
		queryFn: ({ signal: e }) => et(f.file, f.dir, e),
		enabled: !!n
	}), [P, se] = (0, Q.useState)("file"), F = (0, Q.useRef)(!1), I = (0, Q.useRef)(null);
	(0, Q.useLayoutEffect)(() => {
		let e = I.current;
		if (!e) return;
		I.current = null;
		let t = (e.field === "file" ? D : O).current;
		t?.focus(), t?.setSelectionRange(e.caret, e.caret);
	});
	let ce = () => ({
		location: s,
		path: y.trim(),
		file_template: f.file.trim(),
		dir_template: f.dir.trim(),
		mode: x,
		target_root: x === "move" ? "" : C.trim()
	}), L = Wt({
		mutationFn: xt,
		onError: (e) => {
			let t = /目标目录|destination|重叠|overlap/.test(K(e)) ? "target" : /整理路径/.test(K(e)) ? "path" : d.test(K(e)) ? "dir" : "file";
			E(t), (t === "target" ? re : t === "path" ? k : t === "dir" ? O : D).current?.focus();
		}
	}), R = Wt({
		mutationFn: ({ initial: e }) => vt(e),
		onSuccess: (e, t) => {
			e.path && t.location === ne.current.location && t.path === ne.current.path && (v({
				location: t.location,
				path: e.path
			}), E(null), L.reset(), k.current?.focus());
		}
	}), le = Wt({
		mutationFn: ({ initial: e }) => vt(e),
		onSuccess: (e) => {
			e.path && (te({
				location: s,
				path: e.path
			}), E(null), L.reset(), re.current?.focus());
		}
	}), z = Ht({
		queryKey: j,
		queryFn: ({ signal: e }) => $e(e),
		start: Lt,
		jobOf: (e) => e,
		withJob: Kt,
		onStarted: () => L.reset(),
		onFinish: (n) => {
			if (J.invalidateQueries({
				queryKey: j,
				exact: !0
			}), n.status !== "complete") return;
			let { text: r, failed: i } = gt(n);
			i ? t(X("cleanup:tools.organize"), Error(X("cleanup:organize.rowsFailed", { count: i }))) : e(r.replace(/。$/, ""));
		}
	}), ue = z.running || z.start.isPending, B = z.query.error, de = JSON.stringify(L.variables) === JSON.stringify(ce()), V = de ? L.data : void 0, fe = Number(V?.counts?.change || 0), pe = w[s] || s, H = (e) => {
		p(e), E(null), L.reset();
	}, me = (e) => {
		let t = (P === "file" ? D : O).current, n = f[P], r = F.current ? t?.selectionStart ?? n.length : n.length, i = F.current ? t?.selectionEnd ?? r : r, a = `{${e}}`;
		I.current = {
			field: P,
			caret: r + a.length
		}, H({ [P]: n.slice(0, r) + a + n.slice(i) });
	}, he = () => {
		L.isPending || ue || !s || (z.dismiss(), z.start.reset(), E(null), L.mutate(ce()));
	}, ve = () => {
		let e = L.variables;
		e && V && fe && Ie({
			title: X("cleanup:tools.organize"),
			body: e.mode === "move" ? fn(pe, e.path) : X("cleanup:organize.applyBodyLink", {
				path: e.path,
				target: e.target_root
			}),
			confirmLabel: X("cleanup:tools.organize"),
			onConfirm: async () => {
				await z.start.mutateAsync({
					kind: "apply",
					request: e
				}), Et({
					...n?.templates ?? {},
					[e.location]: {
						file: e.file_template,
						dir: e.dir_template
					}
				});
			}
		});
	}, ye = () => void Ie({
		title: X("cleanup:organize.rollbackTitle"),
		body: pn,
		confirmLabel: X("cleanup:organize.rollbackConfirm"),
		onConfirm: () => z.start.mutateAsync({ kind: "rollback" })
	}), U = null, xe = !!fe && !ue && !z.outcome && !B, W = z.job, Ce = z.outcome;
	if (B) U = /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: /* @__PURE__ */ (0, $.jsx)("span", {
			"data-copy-key": "cleanup.organize.statusUnavailable",
			children: X("cleanup:organize.statusUnavailable")
		}),
		action: /* @__PURE__ */ (0, $.jsx)(r, {
			size: "small",
			variant: "secondary",
			disabled: z.query.isFetching,
			onClick: () => void z.query.refetch(),
			children: X("cleanup:shared.retry")
		}),
		children: K(B)
	});
	else if (W?.status === "running") {
		let e = q(W) || Pt(W) || X("cleanup:organize.running");
		U = /* @__PURE__ */ (0, $.jsx)(Se, {
			embedded: !0,
			kind: we("organize", W.stage_code),
			label: e,
			value: Math.min(W.checked || 0, W.total || 0),
			total: W.total
		});
	} else if (Ce?.status === "failed") U = /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: X("cleanup:organize.incomplete"),
		children: q(Ce, "error") || X("cleanup:shared.checkTaskLogFiles")
	});
	else if (Ce) {
		let { text: e, failed: t } = gt(Ce);
		U = /* @__PURE__ */ (0, $.jsx)(A, {
			tone: t ? "warning" : "success",
			title: X(t ? "cleanup:shared.partiallyCompleted" : "cleanup:organize.result"),
			children: e
		});
	} else z.start.isError ? U = /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: X("cleanup:organize.failed"),
		children: K(z.start.error)
	}) : L.isPending ? U = /* @__PURE__ */ (0, $.jsx)(Se, {
		embedded: !0,
		kind: we("organize", "organize.checkingPlan"),
		label: X("cleanup:organize.checkingPlan")
	}) : L.isError && de ? U = /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: X("cleanup:organize.previewFailed"),
		children: K(L.error)
	}) : V && (U = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(A, {
		tone: "neutral",
		title: X("cleanup:organize.previewResult"),
		children: bt(V)
	}), fe ? /* @__PURE__ */ (0, $.jsx)(hn, { plan: V }) : null] }));
	return /* @__PURE__ */ (0, $.jsxs)(m, {
		layout: "stack",
		id: "organize",
		labelledBy: "cleanup-organize-title",
		attributes: { "data-cleanup-organize": "" },
		footer: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
			n?.last_batch ? /* @__PURE__ */ (0, $.jsx)(r, {
				variant: "secondary",
				disabled: !!B,
				...G(ue),
				onClick: ye,
				children: X("cleanup:organize.rollbackLastBatch")
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(r, {
				variant: xe ? "secondary" : "primary",
				disabled: !i.length || ue || !!B,
				...G(L.isPending),
				onClick: he,
				children: X("cleanup:organize.preview")
			}),
			xe ? /* @__PURE__ */ (0, $.jsx)(r, {
				variant: "primary",
				onClick: ve,
				children: X("cleanup:organize.apply")
			}) : null
		] }),
		children: [
			/* @__PURE__ */ (0, $.jsx)(h, {
				id: "cleanup-organize-title",
				gap: "medium",
				children: X("cleanup:organize.title")
			}),
			/* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-regular text-text-secondary",
				children: M
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "mt-3 flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, $.jsxs)("div", {
						"data-organize-scope": !0,
						className: "flex min-w-0 flex-wrap items-start gap-2",
						children: [i.length ? /* @__PURE__ */ (0, $.jsx)(ge, {
							"aria-label": X("cleanup:organize.storageLabel"),
							prefix: X("cleanup:organize.storagePrefix"),
							className: "w-fit min-w-25",
							selectedKey: s || null,
							onSelectionChange: (e) => {
								e !== null && (o(String(e)), v({
									location: String(e),
									path: ""
								}), te({
									location: String(e),
									path: ""
								}), S("move"), E(null), L.reset(), R.reset(), F.current = !1);
							},
							children: i.map((e) => /* @__PURE__ */ (0, $.jsxs)(_e, {
								id: e.location,
								textValue: w[e.location] || e.location,
								children: [/* @__PURE__ */ (0, $.jsx)(be, { mark: ie[e.location] || "database" }), w[e.location] || e.location]
							}, e.location))
						}) : null, /* @__PURE__ */ (0, $.jsxs)("div", {
							className: "flex min-w-0 basis-64 flex-1 items-start gap-2",
							children: [/* @__PURE__ */ (0, $.jsx)(b, {
								"aria-label": X("cleanup:organize.pathLabel"),
								className: "min-w-0 flex-1",
								placeholder: X("cleanup:organize.pathPlaceholder"),
								name: "organize-path",
								autoComplete: "off",
								spellCheck: "false",
								value: y,
								ref: k,
								isInvalid: T === "path",
								onChange: (e) => {
									v({
										location: s,
										path: e
									}), E(null), L.reset(), R.reset();
								}
							}), /* @__PURE__ */ (0, $.jsx)(_, {
								icon: Yt,
								"aria-label": X("cleanup:organize.choosePath"),
								...G(R.isPending),
								onClick: () => R.mutate({
									initial: y || i.find((e) => e.location === s)?.roots[0] || "",
									location: s,
									path: y
								})
							})]
						})]
					}),
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						children: oe
					}),
					R.isError ? /* @__PURE__ */ (0, $.jsxs)(A, {
						tone: "error",
						title: X("cleanup:organize.pickerFailed"),
						children: [K(R.error), X("cleanup:organize.pickerFallback")]
					}) : null,
					/* @__PURE__ */ (0, $.jsxs)(ge, {
						"aria-label": X("cleanup:organize.modeLabel"),
						prefix: X("cleanup:organize.modeLabel"),
						className: "w-fit min-w-48",
						selectedKey: x,
						onSelectionChange: (e) => {
							e !== null && (S(String(e)), E(null), L.reset());
						},
						children: [
							/* @__PURE__ */ (0, $.jsx)(_e, {
								id: "move",
								textValue: X("cleanup:organize.modeMove"),
								children: X("cleanup:organize.modeMove")
							}),
							s === "local" ? /* @__PURE__ */ (0, $.jsx)(_e, {
								id: "hardlink",
								textValue: X("cleanup:organize.modeHardlink"),
								children: X("cleanup:organize.modeHardlink")
							}) : null,
							s === "local" ? /* @__PURE__ */ (0, $.jsx)(_e, {
								id: "symlink",
								textValue: X("cleanup:organize.modeSymlink"),
								children: X("cleanup:organize.modeSymlink")
							}) : null
						]
					}),
					x === "move" ? null : /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						/* @__PURE__ */ (0, $.jsx)("p", {
							className: "text-caption-1-regular text-text-secondary",
							children: X("cleanup:organize.linkHint")
						}),
						/* @__PURE__ */ (0, $.jsxs)("div", {
							className: "flex min-w-0 items-end gap-2",
							children: [/* @__PURE__ */ (0, $.jsx)(b, {
								label: X("cleanup:organize.targetRoot"),
								name: "organize-target",
								className: "min-w-0 flex-1",
								value: C,
								ref: re,
								isInvalid: T === "target",
								onChange: (e) => {
									te({
										location: s,
										path: e
									}), E(null), L.reset();
								}
							}), /* @__PURE__ */ (0, $.jsx)(_, {
								icon: Yt,
								"aria-label": X("cleanup:organize.chooseTarget"),
								...G(le.isPending),
								onClick: () => le.mutate({ initial: C || i.find((e) => e.location === s)?.roots[0] || "" })
							})]
						}),
						le.isError ? /* @__PURE__ */ (0, $.jsx)(A, {
							tone: "error",
							title: X("cleanup:organize.pickerFailed"),
							children: K(le.error)
						}) : null
					] }),
					/* @__PURE__ */ (0, $.jsx)(b, {
						label: X("cleanup:organize.fileTemplate"),
						placeholder: "{code}[ {title}]",
						value: f.file,
						ref: D,
						spellCheck: "false",
						isInvalid: T === "file",
						onFocus: () => {
							se("file"), F.current = !0;
						},
						onChange: (e) => H({ file: e })
					}),
					/* @__PURE__ */ (0, $.jsx)(b, {
						label: X("cleanup:organize.dirTemplate"),
						placeholder: X(x === "move" ? "cleanup:organize.dirTemplatePlaceholder" : "cleanup:organize.dirTemplateLinkPlaceholder"),
						value: f.dir,
						ref: O,
						spellCheck: "false",
						isInvalid: T === "dir",
						onFocus: () => {
							se("dir"), F.current = !0;
						},
						onChange: (e) => H({ dir: e })
					}),
					n?.presets?.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex flex-col gap-2",
						role: "group",
						"aria-label": X("cleanup:organize.applyPreset"),
						children: [/* @__PURE__ */ (0, $.jsx)("p", {
							className: "text-caption-1-medium text-text-secondary",
							children: X("cleanup:organize.applyPreset")
						}), /* @__PURE__ */ (0, $.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: n.presets.map((e) => {
								let t = Fe(e, "label");
								return /* @__PURE__ */ (0, $.jsx)(r, {
									variant: "secondary",
									size: "small",
									title: e.example || t,
									className: "max-w-full [&>span]:min-w-0 [&>span]:shrink",
									onClick: () => {
										H({
											file: e.file,
											dir: e.dir
										}), F.current = !1;
									},
									children: /* @__PURE__ */ (0, $.jsx)("span", {
										className: "truncate",
										children: t
									})
								}, e.id || e.label);
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, $.jsxs)("p", {
						"aria-live": "polite",
						"aria-busy": N.isFetching,
						"data-organize-example": "",
						className: "text-caption-1-regular text-text-secondary",
						children: [X("cleanup:organize.examplePath"), /* @__PURE__ */ (0, $.jsx)("code", {
							className: "wrap-anywhere",
							children: N.data?.example || N.data?.error || (N.isError ? K(N.error) : X("cleanup:organize.previewLoading"))
						})]
					}),
					n?.placeholders?.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex flex-col gap-2",
						role: "group",
						"aria-label": X("cleanup:organize.insertParameter"),
						children: [/* @__PURE__ */ (0, $.jsxs)("p", {
							className: "text-caption-1-regular text-text-secondary",
							"aria-live": "polite",
							children: [/* @__PURE__ */ (0, $.jsx)("strong", {
								className: "text-caption-1-semibold text-text-primary",
								children: X("cleanup:organize.insertParameter")
							}), X("cleanup:organize.insertTarget", { target: X(P === "file" ? "cleanup:organize.fileTemplate" : "cleanup:organize.dirTemplate") })]
						}), /* @__PURE__ */ (0, $.jsx)("div", {
							className: "flex flex-wrap gap-1",
							children: n.placeholders.map((e) => {
								let t = Mt(`labels.organizeTemplates.placeholder.${e.key}`, e.label);
								return /* @__PURE__ */ (0, $.jsx)(r, {
									variant: "ghost",
									size: "small",
									"aria-label": `${t} {${e.key}}`,
									onClick: () => me(e.key),
									children: /* @__PURE__ */ (0, $.jsxs)("span", {
										className: "inline-flex flex-wrap items-center gap-x-1.5",
										children: [/* @__PURE__ */ (0, $.jsx)("code", { children: `{${e.key}}` }), /* @__PURE__ */ (0, $.jsx)("span", {
											className: "text-text-secondary",
											children: t
										})]
									})
								}, e.key);
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-caption-1-regular leading-4.5 text-text-secondary",
						children: ae
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				"aria-live": "polite",
				className: "mt-3 flex flex-col gap-2 empty:hidden",
				children: U
			})
		]
	});
}
// src/react/data-cleanup/orphan-records-card.tsx
var _n = Y("play"), vn = Object.fromEntries([
	...le,
	["rating", X("catalog:shared.rating")],
	["play_count", X("catalog:catalogList.plays")],
	["last_played", X("catalog:catalogList.lastWatched")],
	["o_count", X("catalog:catalogList.climaxCount")]
]), yn = () => J.invalidateQueries({
	queryKey: N,
	exact: !0
});
function bn(e, t) {
	return Ie({
		title: X("cleanup:orphans.deleteRecord"),
		holdToConfirm: !0,
		body: Tt(e.records) ? X("cleanup:orphans.deleteBodyWithActivity", {
			name: e.name,
			records: Tt(e.records)
		}) : X("cleanup:orphans.deleteBody", { name: e.name }),
		confirmLabel: X("cleanup:orphans.deleteRecord"),
		danger: !0,
		onConfirm: t
	});
}
async function xn(e, t) {
	t((await wt(e.id)).blocked.length ? X("cleanup:orphans.fileRestored", { name: e.name }) : X("cleanup:orphans.recordDeleted", { name: e.name })), yn();
}
function Sn({ item: e, toast: t }) {
	let [n, i] = (0, Q.useState)(e.candidates[0]?.id ?? null), a = Wt({
		mutationFn: () => Ae(e.id, Number(n)),
		onSuccess: () => {
			let r = e.candidates.find((e) => e.id === n);
			t(X("cleanup:orphans.attached", {
				name: e.name,
				target: r?.name ?? X("cleanup:orphans.selectedFile")
			})), yn();
		},
		onError: (e) => t(K(e))
	}), o = Wt({ mutationFn: () => xn(e, t) }), s = () => {
		bn(e, () => o.mutateAsync());
	}, c = a.isPending || o.isPending;
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "flex min-w-0 flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, $.jsx)(r, {
				variant: "secondary",
				size: "small",
				...G(c),
				onClick: s,
				children: X("cleanup:orphans.deleteRecord")
			}),
			e.candidates.length ? /* @__PURE__ */ (0, $.jsx)(ge, {
				"data-orphan-target": "",
				"aria-label": X("cleanup:orphans.targetLabel", { name: e.name }),
				prefix: X("cleanup:orphans.targetPrefix"),
				className: "w-52",
				selectedKey: n,
				onSelectionChange: (e) => {
					e !== null && i(Number(e));
				},
				children: e.candidates.map((e) => /* @__PURE__ */ (0, $.jsx)(_e, {
					id: e.id,
					textValue: Me(e),
					children: Me(e)
				}, e.id))
			}) : null,
			e.candidates.length ? /* @__PURE__ */ (0, $.jsx)(r, {
				variant: "primary",
				size: "small",
				disabled: n === null,
				...G(c),
				onClick: () => a.mutate(),
				children: X("cleanup:orphans.moveActivity")
			}) : null
		]
	});
}
function Cn({ item: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "flex min-w-0 items-center gap-3",
		children: [/* @__PURE__ */ (0, $.jsxs)("span", {
			className: "relative inline-grid aspect-16/10 w-24 flex-none place-items-center max-cleanup-tight:hidden overflow-hidden rounded-lg border border-separator-border bg-media-placeholder text-text-tertiary",
			children: [/* @__PURE__ */ (0, $.jsx)(_n, {
				"aria-hidden": !0,
				className: "size-5"
			}), e.has_thumb ? /* @__PURE__ */ (0, $.jsx)(v, {
				src: `/thumb?id=${e.id}&c=4`,
				alt: "",
				loading: "lazy",
				className: "absolute inset-0 size-full object-contain"
			}) : null]
		}), /* @__PURE__ */ (0, $.jsxs)("span", {
			className: "flex min-w-0 flex-1 flex-col gap-0.5",
			children: [/* @__PURE__ */ (0, $.jsx)("span", {
				title: e.name,
				className: "truncate text-body-regular text-text-primary",
				children: e.name
			}), /* @__PURE__ */ (0, $.jsxs)("small", {
				className: "flex min-w-0 items-center gap-1.5 text-caption-1-regular text-text-secondary",
				children: [
					e.code ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: "shrink-0",
						children: e.code
					}) : null,
					e.code && e.location ? /* @__PURE__ */ (0, $.jsx)("span", {
						"aria-hidden": "true",
						children: "·"
					}) : null,
					e.location ? /* @__PURE__ */ (0, $.jsx)(ye, {
						source: e.location,
						label: w[e.location] || e.location
					}) : null
				]
			})]
		})]
	});
}
function wn({ toast: e }) {
	let [t, n] = (0, Q.useState)([]), r = Z({
		queryKey: N,
		queryFn: ({ signal: e }) => tt(e)
	}), i = r.data?.items ?? [], a = { receipt: e }, o = (t) => {
		let n = [{
			id: "delete",
			label: X("cleanup:orphans.deleteRecord"),
			icon: D,
			danger: !0,
			run: () => {
				bn(t, () => xn(t, e));
			}
		}];
		return t.candidates.length && n.unshift({
			id: "target",
			label: X("cleanup:orphans.targetLabel", { name: t.name }),
			icon: pt,
			run: (e) => {
				e.querySelector("[data-orphan-target] button")?.click();
			}
		}), n;
	}, s = (e) => {
		let t = null;
		return {
			key: "purge",
			label: X("cleanup:orphans.deleteSelectedCount", { count: e }),
			reversal: "irreversible",
			danger: !0,
			holdToConfirm: !0,
			confirm: (e) => ({
				title: X("cleanup:orphans.deleteSelectedTitle"),
				danger: !0,
				body: X("cleanup:orphans.deleteSelectedBody", { count: e.length }),
				items: e.map((e) => e.name)
			}),
			run: async (e) => {
				t = await wt(e.map((e) => e.id));
			},
			receipt: () => t ? X("cleanup:orphans.purged", { count: t.purged }) + (t.blocked.length ? X("cleanup:orphans.purgedBlocked", { count: t.blocked.length }) : "") : ""
		};
	}, c = [
		{
			id: "item",
			label: X("cleanup:shared.video"),
			width: 480,
			min: 320,
			value: (e) => e.name,
			render: (e) => /* @__PURE__ */ (0, $.jsx)(Cn, { item: e })
		},
		{
			id: "records",
			label: X("cleanup:orphans.columnActivity"),
			width: 176,
			min: 144,
			value: (e) => Tt(e.records),
			filter: {
				values: (e) => Object.keys(e.records).filter((t) => e.records[t]),
				option: (e) => ({ label: vn[e] || e })
			},
			render: (e) => /* @__PURE__ */ (0, $.jsx)("span", {
				className: "block min-w-0 whitespace-normal wrap-anywhere",
				children: Tt(e.records) || X("cleanup:shared.none")
			})
		},
		{
			id: "target",
			label: X("cleanup:shared.actions"),
			width: i.some((e) => e.candidates.length) ? 360 : 128,
			min: 128,
			value: (e) => e.candidates.length,
			render: (t) => /* @__PURE__ */ (0, $.jsx)(Sn, {
				item: t,
				toast: e
			})
		}
	];
	return /* @__PURE__ */ (0, $.jsx)("section", {
		id: "orphan-records",
		"aria-labelledby": "orphan-records-title",
		className: "flex scroll-mt-20 flex-col gap-4",
		children: r.isError ? /* @__PURE__ */ (0, $.jsxs)(m, {
			layout: "stack",
			labelledBy: "orphan-records-title",
			children: [/* @__PURE__ */ (0, $.jsx)(h, {
				id: "orphan-records-title",
				children: X("cleanup:tools.orphanRecords")
			}), /* @__PURE__ */ (0, $.jsx)(R, {
				titleKey: "cleanup:orphans.loadFailed",
				query: r
			})]
		}) : /* @__PURE__ */ (0, $.jsx)(p, {
			preferenceId: "orphan-records",
			label: X("cleanup:orphans.tableLabel"),
			items: i,
			columns: c,
			contextOperations: o,
			title: X("cleanup:tools.orphanRecords"),
			titleId: "orphan-records-title",
			unit: X("cleanup:orphans.unit"),
			description: P,
			rowId: (e) => String(e.id),
			rowLabel: (e) => e.name,
			selected: t,
			onSelected: n,
			actions: (e) => [{
				items: e,
				host: a,
				action: s(e.length),
				done: () => {
					n([]), yn();
				}
			}]
		})
	});
}
// src/react/data-cleanup/performer-delete-card.tsx
function Tn({ person: e }) {
	let t = Be("performer", e.k, e.entity_id);
	return /* @__PURE__ */ (0, $.jsxs)("a", {
		href: He("performer", e.k, e.entity_id),
		title: t,
		className: "flex min-w-0 items-center gap-3 text-text-primary",
		children: [/* @__PURE__ */ (0, $.jsx)("span", {
			"aria-hidden": !0,
			className: Le("relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium", S),
			dangerouslySetInnerHTML: { __html: `<span>${Ue(ct(t))}</span>` + Ve({
				kind: "performer",
				id: e.entity_id,
				hasImage: e.has_image,
				version: e.image_version,
				focus: e.avatar_focus,
				thumb: !0
			}) }
		}), /* @__PURE__ */ (0, $.jsx)("span", {
			className: "min-w-0 wrap-anywhere",
			children: t
		})]
	});
}
function En(e, t, n) {
	let r = (e) => e.slice(0, 5).join(X("cleanup:shared.listSeparator")), i = e.length > 5 ? X("cleanup:performerDelete.moreNames", {
		names: r(e),
		total: e.length
	}) : r(e), a = t.length > 5 ? X("cleanup:performerDelete.moreExamples", {
		examples: r(t),
		total: t.length
	}) : r(t);
	return [
		X("cleanup:performerDelete.bodyScope", {
			names: i,
			count: n.total,
			size: lt(n.bytes)
		}),
		X("cleanup:performerDelete.bodyWarning"),
		...n.shared ? [X("cleanup:performerDelete.sharedFiles", { count: n.shared })] : [],
		X("cleanup:performerDelete.bodyExamples", { examples: a })
	].join(X("cleanup:shared.sentenceGap"));
}
function Dn({ toast: e }) {
	Ut();
	let n = Z({
		queryKey: se,
		queryFn: ({ signal: e }) => We(e)
	}), [i, a] = (0, Q.useState)([]), [o, s] = (0, Q.useState)(""), [c, l] = (0, Q.useState)(null), [d, f] = (0, Q.useState)(""), g = {
		receipt: e,
		failure: (e) => f(K(e))
	}, _ = (0, Q.useMemo)(() => [
		{
			id: "name",
			label: X("cleanup:shared.actress"),
			width: 280,
			min: 160,
			value: (e) => e.k,
			filter: {
				values: (e) => e.k,
				option: (e, t) => ({
					label: Be("performer", e, t?.entity_id),
					searchTerms: t?.aliases,
					leading: t && /* @__PURE__ */ (0, $.jsx)(u, { person: {
						...t,
						id: t.entity_id,
						name: e
					} })
				})
			},
			render: (e) => /* @__PURE__ */ (0, $.jsx)(Tn, { person: e })
		},
		{
			id: "works",
			label: X("cleanup:shared.videos"),
			width: 104,
			min: 80,
			value: (e) => e.n,
			filter: {
				range: "count",
				value: (e) => e.n
			},
			render: (e) => X("cleanup:performerDelete.videoCount", { count: e.n })
		},
		{
			id: "files",
			label: X("cleanup:shared.files"),
			width: 104,
			min: 80,
			value: (e) => e.file_count,
			filter: {
				range: "count",
				value: (e) => e.file_count
			},
			render: (e) => X("cleanup:performerDelete.fileCount", { count: e.file_count })
		},
		{
			id: "bytes",
			label: X("cleanup:performerDelete.columnSize"),
			width: 136,
			min: 104,
			value: (e) => e.bytes,
			filter: {
				range: "size",
				value: (e) => e.bytes
			},
			render: (e) => lt(e.bytes)
		}
	], []), v = o.toLocaleLowerCase(), b = (n.data?.items || []).filter((e) => !v || [
		e.k,
		Be("performer", e.k, e.entity_id),
		...e.aliases
	].some((e) => e.toLocaleLowerCase().includes(v))), x = () => {
		let e = null, t = null;
		return {
			key: "performer-delete",
			label: X("cleanup:performerDelete.deleteSelected"),
			reversal: "irreversible",
			danger: !0,
			holdToConfirm: !0,
			confirm: async (t) => {
				f("");
				let n = await Ge(t.map((e) => e.entity_id));
				if (!n.total) throw Error(X("cleanup:performerDelete.nothingToDelete"));
				e = n;
				let r = n.performers.map((e) => Be("performer", e.name, e.id)), i = [...new Set(n.items.map((e) => e.code || e.name || `#${e.id}`))];
				return {
					title: X("cleanup:performerDelete.confirmTitle"),
					confirmLabel: X("cleanup:performerDelete.confirm"),
					danger: !0,
					body: En(r, i, n)
				};
			},
			run: async () => {
				t = await ze(e), l(t), await Promise.all([J.invalidateQueries({
					queryKey: se,
					exact: !0
				}), J.invalidateQueries({
					queryKey: xe,
					exact: !0
				})]);
			},
			receipt: () => t ? X("cleanup:performerDelete.purged", { count: t.purged }) + (t.blocked.length ? X("cleanup:performerDelete.doneBlocked", { count: t.blocked.length }) : "") : ""
		};
	}, S = c ? [
		...c.blocked.map((e) => ({
			path: e.path,
			reason: Mt(e.reason_code ?? "", e.reason, e.reason_params)
		})),
		...c.cleanup_pending,
		...c.cache_blocked.map((e) => ({
			path: e.name,
			reason: e.reason
		}))
	] : [];
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		id: "batch-delete",
		className: "flex min-w-0 scroll-mt-20 flex-col gap-3",
		"aria-label": X("cleanup:tools.bulkDelete"),
		children: [
			n.isPending ? /* @__PURE__ */ (0, $.jsx)("div", { dangerouslySetInnerHTML: { __html: Pe("batch-delete") } }) : n.isError ? /* @__PURE__ */ (0, $.jsxs)(m, {
				layout: "stack",
				labelledBy: "batch-delete-title",
				children: [/* @__PURE__ */ (0, $.jsx)(h, {
					id: "batch-delete-title",
					children: X("cleanup:tools.bulkDelete")
				}), /* @__PURE__ */ (0, $.jsx)(A, {
					tone: "error",
					title: X("cleanup:performerDelete.loadFailed"),
					action: /* @__PURE__ */ (0, $.jsx)(r, {
						variant: "secondary",
						size: "small",
						onClick: () => void n.refetch(),
						children: X("cleanup:shared.retry")
					}),
					children: K(n.error)
				})]
			}) : /* @__PURE__ */ (0, $.jsx)(p, {
				preferenceId: "performer-delete",
				label: X("cleanup:performerDelete.tableLabel"),
				title: X("cleanup:tools.bulkDelete"),
				titleId: "batch-delete-title",
				unit: X("cleanup:performerDelete.unit"),
				description: t,
				items: b,
				columns: _,
				rowId: (e) => String(e.entity_id),
				rowLabel: (e) => Be("performer", e.k, e.entity_id),
				selected: i,
				onSelected: a,
				toolbarActions: /* @__PURE__ */ (0, $.jsx)(y, {
					label: X("cleanup:performerDelete.search"),
					value: o,
					onQuery: (e) => {
						s(e), a([]);
					}
				}),
				actions: (e, t) => [{
					action: x(),
					items: e,
					host: g,
					done: t,
					rowAction: {
						label: X("cleanup:performerDelete.deleteVideosForRow"),
						icon: D
					}
				}]
			}),
			d ? /* @__PURE__ */ (0, $.jsx)(A, {
				tone: "error",
				title: X("cleanup:performerDelete.planFailed"),
				children: d
			}) : null,
			c ? /* @__PURE__ */ (0, $.jsx)(A, {
				tone: S.length ? "warning" : "info",
				title: X("cleanup:performerDelete.purged", { count: c.purged }),
				extra: S.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					className: "flex flex-col gap-2 text-body-2-regular wrap-anywhere",
					children: S.slice(0, 5).map((e, t) => /* @__PURE__ */ (0, $.jsx)("p", { children: X("shell:format.withNote", {
						text: e.path,
						note: e.reason
					}) }, t))
				}) : null,
				children: S.length ? X("cleanup:performerDelete.partialFailure", {
					count: c.blocked.length,
					quarantined: c.cleanup_pending.length,
					cacheFiles: c.cache_blocked.length
				}) : X("cleanup:performerDelete.done")
			}) : null
		]
	});
}
// src/react/data-cleanup/resource-sync-card.tsx
var On = Y("git-compare"), kn = Y("rotate-cw"), An = X("cleanup:resourceSync.cleanUpDead"), jn = "px-6 py-3", Mn = "inline-grid w-full grid-flow-col auto-cols-fr gap-4 max-plain-stat-pair:grid-flow-row max-plain-stat-pair:grid-cols-2 max-plain-stat-single:grid-cols-1", Nn = (e) => Number(e || 0).toLocaleString();
function Pn({ scan: e, partial: t = !1 }) {
	let n = e.cache ?? {
		files: 0,
		bytes: 0
	};
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("div", {
		className: Mn,
		children: (e.sources ?? []).map((e) => /* @__PURE__ */ (0, $.jsxs)("article", {
			className: yt(),
			children: [/* @__PURE__ */ (0, $.jsx)(I, {
				label: me[e.location] || X("cleanup:resourceSync.storageFallback"),
				mark: /* @__PURE__ */ (0, $.jsx)(be, { mark: ie[e.location] ?? "database" }),
				aside: /* @__PURE__ */ (0, $.jsx)(Xt, {
					online: e.online,
					children: e.online ? X("cleanup:resourceSync.online") : X("cleanup:resourceSync.offline")
				}),
				figure: e.online ? X("cleanup:resourceSync.missingCount", { count: Number(e.missing || 0) }) : "—",
				meta: e.online ? Nt(e) : X("cleanup:resourceSync.skipped", { summary: Nt(e) }),
				wrapMeta: !0
			}), e.online && e.unreadable > 0 ? /* @__PURE__ */ (0, $.jsx)("span", {
				className: "self-start",
				children: /* @__PURE__ */ (0, $.jsxs)(U, {
					tone: "warning",
					children: [
						Nn(e.unreadable),
						" ",
						X("cleanup:resourceSync.unreadableDirs")
					]
				})
			}) : null]
		}, e.location))
	}), !t && /* @__PURE__ */ (0, $.jsxs)("div", {
		className: Mn,
		children: [
			/* @__PURE__ */ (0, $.jsx)("article", {
				className: yt(),
				children: /* @__PURE__ */ (0, $.jsx)(I, {
					label: X("cleanup:resourceSync.toPurge"),
					figure: X("cleanup:resourceSync.purgeCount", { count: Number(Ct(e) || 0) }),
					meta: X("cleanup:resourceSync.purgeHint")
				})
			}),
			/* @__PURE__ */ (0, $.jsx)("article", {
				className: yt(),
				children: /* @__PURE__ */ (0, $.jsx)(I, {
					label: X("cleanup:resourceSync.toVanish"),
					figure: X("cleanup:resourceSync.vanishCount", { count: Number(e.vanish || 0) }),
					meta: X("cleanup:resourceSync.vanishHint")
				})
			}),
			/* @__PURE__ */ (0, $.jsx)("article", {
				className: yt(),
				children: /* @__PURE__ */ (0, $.jsx)(I, {
					label: X("cleanup:resourceSync.emptyDirs"),
					figure: X("cleanup:resourceSync.emptyDirCount", { count: Number(e.empty || 0) }),
					meta: X("cleanup:resourceSync.emptyDirsHint")
				})
			}),
			/* @__PURE__ */ (0, $.jsx)("article", {
				className: yt(),
				children: /* @__PURE__ */ (0, $.jsx)(I, {
					label: X("cleanup:resourceSync.cache"),
					figure: X("cleanup:resourceSync.cacheCount", { count: Number(n.files || 0) }),
					meta: n.files ? lt(n.bytes) : ""
				})
			})
		]
	})] });
}
function Fn({ toast: t, writeAccess: n }) {
	let a = Ht({
		queryKey: B,
		queryFn: ({ signal: e }) => it(e),
		start: Rt,
		onFinish: (e) => {
			if (J.invalidateQueries({
				queryKey: xe,
				exact: !0
			}), J.invalidateQueries({
				queryKey: de,
				exact: !0
			}), e.status !== "complete") return;
			let { done: n, left: r } = De(e);
			r ? t(X("cleanup:resourceSync.applyLeftovers", {
				done: Nn(n),
				count: Number(r || 0)
			}), { warning: !0 }) : t(X("cleanup:resourceSync.cleaned"));
		}
	}), o = Ht({
		queryKey: de,
		queryFn: ({ signal: e }) => at(e),
		start: zt,
		onStarted: () => a.dismiss()
	}), s = o.start.isPending ? void 0 : o.job, c = o.running || o.start.isPending, l = a.running || a.start.isPending, u = !!o.job && !!a.job, d = u && n?.readOnly === !1, f = s?.status === "complete" || s?.status === "failed", p = X(c ? "cleanup:resourceSync.scanning" : f ? "cleanup:resourceSync.scanAgain" : "cleanup:resourceSync.checkFiles"), g = (e) => void Ie({
		holdToConfirm: !0,
		title: An,
		body: Ee(e),
		confirmLabel: An,
		danger: !0,
		onConfirm: () => a.start.mutateAsync(e.scan_id || "")
	}), _ = o.start.isPending || o.start.isError ? null : a.outcome, v = (e) => {
		let t = De(e).left > 0;
		return /* @__PURE__ */ (0, $.jsx)(A, {
			tone: t ? "warning" : "success",
			title: X(t ? "cleanup:shared.partiallyCompleted" : "cleanup:resourceSync.cleanupResult"),
			children: ke(e, lt)
		});
	}, y = null, b = null;
	if (_?.status === "failed") b = /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: X("cleanup:resourceSync.cleanupIncomplete"),
		action: /* @__PURE__ */ (0, $.jsx)(i, {
			href: "/tasks",
			size: "small",
			variant: "secondary",
			children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": "shell.routeTitle.tasks",
				children: X("shell:routeTitle.tasks")
			})
		}),
		children: q(_, "error") || X("cleanup:shared.checkTaskLogFiles")
	});
	else if (_) b = v(_);
	else if (a.running) y = /* @__PURE__ */ (0, $.jsx)(Se, {
		embedded: !0,
		kind: we("resource-apply"),
		label: q(a.job) || X("cleanup:resourceSync.applying")
	});
	else if (o.start.isError) b = /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: X("cleanup:resourceSync.scanFailed"),
		children: K(o.start.error)
	});
	else if (o.query.isError && s) b = /* @__PURE__ */ (0, $.jsx)(R, {
		titleKey: "cleanup:resourceSync.scanStatusUnavailable",
		query: o.query,
		className: jn
	});
	else if (s?.status === "running") {
		let t = jt(s);
		y = /* @__PURE__ */ (0, $.jsx)(Se, {
			embedded: !0,
			kind: we("resource-scan"),
			label: t,
			labelContent: s.total_sources ? /* @__PURE__ */ (0, $.jsx)(e, { value: t }) : t,
			value: s.completed_sources,
			total: s.total_sources
		}), s.sources?.length && (b = /* @__PURE__ */ (0, $.jsx)(Pn, {
			scan: s,
			partial: !0
		}));
	} else if (s?.status === "failed") b = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [s.sources?.length ? /* @__PURE__ */ (0, $.jsx)(Pn, {
		scan: s,
		partial: !0
	}) : null, /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: X("cleanup:resourceSync.scanFailed"),
		children: q(s, "error") || X("cleanup:resourceSync.backgroundScanFailed")
	})] });
	else if (s?.status === "complete" && s.applied) b = a.job?.status === "complete" ? v(a.job) : /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "neutral",
		title: X("cleanup:resourceSync.cleanupResult"),
		children: X("cleanup:resourceSync.alreadyCleaned")
	});
	else if (s?.status === "complete") {
		let e = ut(s);
		b = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(Pn, { scan: s }), e ? /* @__PURE__ */ (0, $.jsx)(A, {
			tone: "neutral",
			title: X("cleanup:resourceSync.toClean"),
			action: /* @__PURE__ */ (0, $.jsx)(r, {
				variant: "secondary",
				disabled: !d,
				...G(l),
				onClick: () => {
					d && g(s);
				},
				children: l ? X("cleanup:resourceSync.applyingButton") : An
			}),
			children: Oe(s)
		}) : /* @__PURE__ */ (0, $.jsx)("p", {
			className: "mr-auto text-body-regular text-notification-success-foreground",
			children: X("cleanup:resourceSync.nothingToClean")
		})] });
	}
	return a.start.isError && !_ && (b = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [b, /* @__PURE__ */ (0, $.jsx)(A, {
		tone: "error",
		title: X("cleanup:resourceSync.cleanupFailed"),
		children: K(a.start.error)
	})] })), /* @__PURE__ */ (0, $.jsxs)("section", {
		id: "resource-sync",
		"aria-labelledby": "resource-sync-title",
		className: "flex scroll-mt-20 flex-col gap-4",
		children: [
			n?.readOnly ? /* @__PURE__ */ (0, $.jsx)(A, {
				tone: "warning",
				action: n.writerUrl ? /* @__PURE__ */ (0, $.jsx)(i, {
					variant: "secondary",
					size: "small",
					href: n.writerUrl,
					children: /* @__PURE__ */ (0, $.jsx)("span", {
						"data-copy-key": "cleanup.resourceSync.goToPrimary",
						children: X("cleanup:resourceSync.goToPrimary")
					})
				}) : void 0,
				children: n.readOnlyMessage
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)(m, {
				layout: "split",
				labelledBy: "resource-sync-title",
				footer: /* @__PURE__ */ (0, $.jsx)(r, {
					"data-resource-scan": !0,
					leadingIcon: f && !c ? kn : On,
					disabled: !u,
					...G(c),
					onClick: () => {
						u && !c && o.start.mutate();
					},
					children: p
				}),
				children: [
					/* @__PURE__ */ (0, $.jsx)(h, {
						id: "resource-sync-title",
						gap: "small",
						children: X("cleanup:tools.resourceSync")
					}),
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "max-w-190 text-body-2-regular leading-5 text-text-secondary",
						children: V
					}),
					/* @__PURE__ */ (0, $.jsxs)("div", {
						"aria-live": "polite",
						className: "mt-4 flex flex-col gap-2 empty:hidden",
						children: [o.query.isPending || a.query.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
							role: "status",
							"aria-label": X("cleanup:resourceSync.statusLoading"),
							"data-skeleton": "",
							className: "skeleton-sheen h-6 rounded-md"
						}) : null, y]
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				"aria-live": "polite",
				className: "flex flex-col gap-4 empty:hidden",
				children: [
					!o.job && o.query.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
						titleKey: "cleanup:resourceSync.scanStatusUnavailable",
						query: o.query,
						className: jn
					}) : null,
					a.query.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
						titleKey: "cleanup:resourceSync.applyStatusUnavailable",
						query: a.query,
						className: jn
					}) : null,
					b
				]
			})
		]
	});
}
// src/react/data-cleanup/data-cleanup-tool-page.tsx
function In({ toast: e, writeAccess: t }) {
	let n = Z({
		queryKey: re,
		queryFn: ({ signal: e }) => Qe(e)
	});
	return n.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
		titleKey: "cleanup:resourceSync.storageLoadFailed",
		query: n
	}) : n.isPending ? /* @__PURE__ */ (0, $.jsx)("p", {
		role: "status",
		children: X("cleanup:resourceSync.storageLoading")
	}) : dt(n.data) ? /* @__PURE__ */ (0, $.jsx)(Fn, {
		toast: e,
		writeAccess: t
	}) : /* @__PURE__ */ (0, $.jsxs)(m, {
		layout: "stack",
		label: X("cleanup:tools.resourceSync"),
		children: [
			/* @__PURE__ */ (0, $.jsx)(h, { children: X("cleanup:tools.resourceSync") }),
			/* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-regular text-text-secondary",
				children: X("cleanup:resourceSync.noDirectories")
			}),
			/* @__PURE__ */ (0, $.jsx)("a", {
				href: "/settings/library",
				className: "text-body-medium text-accent-600 underline",
				children: X("cleanup:resourceSync.setUpLibrary")
			})
		]
	});
}
function Ln({ tool: e, toast: t, failure: n, writeAccess: r }) {
	let i = (e) => t(e), a;
	switch (e) {
		case "organize":
			a = /* @__PURE__ */ (0, $.jsx)(gn, {
				toast: i,
				failure: n
			});
			break;
		case "resource-sync":
			a = /* @__PURE__ */ (0, $.jsx)(In, {
				toast: t,
				writeAccess: r
			});
			break;
		case "orphan-records":
			a = /* @__PURE__ */ (0, $.jsx)(wn, { toast: i });
			break;
		case "media-repair":
			a = /* @__PURE__ */ (0, $.jsx)(tn, { toast: i });
			break;
		case "links":
			a = /* @__PURE__ */ (0, $.jsx)(dn, {});
			break;
		case "batch-delete": a = /* @__PURE__ */ (0, $.jsx)(Dn, { toast: i });
	}
	return /* @__PURE__ */ (0, $.jsx)(qt, { children: a });
}
// src/react/data-cleanup/data-cleanup-page.tsx
function Rn(e, t) {
	return e.data === void 0 ? e.isError ? {
		figure: X("cleanup:overview.loadFailed"),
		state: "error"
	} : {
		figure: X("cleanup:overview.loading"),
		state: "loading"
	} : t(e.data);
}
function zn({ section: e, label: t, icon: n, value: r, open: i }) {
	return /* @__PURE__ */ (0, $.jsx)("button", {
		type: "button",
		className: yt({ interactive: !0 }),
		"data-cleanup-go": e,
		"data-entry-state": r.state,
		"aria-busy": r.state === "loading" || void 0,
		onClick: () => i(e),
		children: /* @__PURE__ */ (0, $.jsx)(I, {
			label: t,
			icon: n,
			figure: r.figure,
			meta: r.meta
		})
	});
}
function Bn({ tool: e, navigate: t }) {
	let n = Y(e.icon);
	return /* @__PURE__ */ (0, $.jsx)(Qt, {
		label: e.title,
		icon: n,
		summary: e.description,
		attributes: { "data-cleanup-tool": e.key },
		onOpen: () => t(e.path + location.search)
	});
}
var Vn = Y("square-check-big"), Hn = Y("sparkles"), Un = Y("file-stack"), Wn = Y("file-archive"), Gn = Y("trash"), Kn = () => {
	for (let e of [
		H,
		L,
		f,
		x
	]) J.invalidateQueries({
		queryKey: e,
		exact: !0
	});
};
function qn({ toast: e, open: t, navigate: n }) {
	let r = Z({
		queryKey: H,
		queryFn: ({ signal: e }) => ot(e)
	}), i = Z({
		queryKey: L,
		queryFn: ({ signal: e }) => nt(e)
	}), a = Z({
		queryKey: f,
		queryFn: ({ signal: e }) => Ke(e)
	}), l = Z({
		queryKey: x,
		queryFn: ({ signal: e }) => qe(e)
	}), u = Z({
		queryKey: xe,
		queryFn: ({ signal: e }) => st(e)
	});
	return (0, Q.useEffect)(() => {
		let e = s[location.hash];
		e && _t.replace(e + location.search);
	}, []), /* @__PURE__ */ (0, $.jsxs)(qt, { children: [
		/* @__PURE__ */ (0, $.jsxs)("section", {
			"aria-labelledby": "cleanup-pending",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(he, {
				id: "cleanup-pending",
				children: X("cleanup:overview.needsAttention")
			}), /* @__PURE__ */ (0, $.jsxs)("div", {
				className: F,
				children: [
					/* @__PURE__ */ (0, $.jsx)(zn, {
						section: "review",
						label: X("cleanup:overview.review"),
						icon: Vn,
						open: t,
						value: Rn(r, kt)
					}),
					/* @__PURE__ */ (0, $.jsx)(zn, {
						section: "duplicates",
						label: X("cleanup:overview.duplicates"),
						icon: Un,
						open: t,
						value: Rn(a, (e) => Number(e.total || 0) ? {
							figure: X("cleanup:overview.duplicateGroups", {
								count: Number(e.total),
								files: Number(e.files || 0).toLocaleString()
							}),
							meta: X("cleanup:overview.reclaimable", { size: lt(e.reclaimable || 0) })
						} : { figure: X("cleanup:overview.noDuplicates") })
					}),
					/* @__PURE__ */ (0, $.jsx)(zn, {
						section: "ads",
						label: X("cleanup:overview.junkFiles"),
						icon: Wn,
						open: t,
						value: Rn(l, (e) => ({
							figure: X("cleanup:overview.junkUndecided", { count: Number(e.pending_total || 0) }),
							meta: ft(e)
						}))
					}),
					/* @__PURE__ */ (0, $.jsx)(zn, {
						section: "quality",
						label: X("cleanup:overview.hdUpgrades"),
						icon: Hn,
						open: t,
						value: Rn(i, (e) => ({ figure: X("cleanup:overview.upgradesPending", { count: Number(e.total || 0) }) }))
					}),
					/* @__PURE__ */ (0, $.jsx)(zn, {
						section: "trash",
						label: X("cleanup:overview.trash"),
						icon: Gn,
						open: t,
						value: Rn(u, (e) => ({
							figure: X("cleanup:overview.trashCount", { count: Number(e.total || 0) }),
							meta: e.total ? X("cleanup:overview.trashSize", { size: lt(e.bytes || 0) }) : X("cleanup:overview.trashEmptyHint")
						}))
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, $.jsx)("div", {
			id: "libraryProcessing",
			className: "scroll-mt-20",
			children: /* @__PURE__ */ (0, $.jsx)(E, {
				toast: (t) => e(t),
				onComplete: Kn
			})
		}),
		/* @__PURE__ */ (0, $.jsxs)("section", {
			"aria-labelledby": "cleanup-maintenance",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(he, {
				id: "cleanup-maintenance",
				children: X("cleanup:overview.maintenanceSection")
			}), /* @__PURE__ */ (0, $.jsx)("div", {
				className: o,
				children: c.filter((e) => e.key !== "batch-delete").map((e) => /* @__PURE__ */ (0, $.jsx)(Bn, {
					tool: e,
					navigate: n
				}, e.key))
			})]
		}),
		/* @__PURE__ */ (0, $.jsxs)("section", {
			"aria-labelledby": "cleanup-deletion",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(he, {
				id: "cleanup-deletion",
				children: X("cleanup:overview.deletionSection")
			}), /* @__PURE__ */ (0, $.jsx)("div", {
				className: o,
				children: c.filter((e) => e.key === "batch-delete").map((e) => /* @__PURE__ */ (0, $.jsx)(Bn, {
					tool: e,
					navigate: n
				}, e.key))
			})]
		})
	] });
}
export { qn as DataCleanupPage, Ln as DataCleanupToolPage };

//# debugId=0449b60a-b252-4be0-89a9-0bc2792a2ecb