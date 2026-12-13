(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "4fbc75ed-92b7-467a-b276-49be766be6ff", e._sentryDebugIdIdentifier = "sentry-dbid-4fbc75ed-92b7-467a-b276-49be766be6ff");
	} catch {}
})();
import { $fe21c36db05242bb$export$d7b12c4107be0d61 as e, AMANE_BRIDGE_CHECK_URL as t, AMANE_BRIDGE_KEY as n, AMANE_BRIDGE_REBUILD_URL as r, ActionSpinner as i, ApiError as a, Button as o, CHECK_ALL_KEY as s, COVER_JOB_KEY as c, CUSTOM_SOURCES_KEY as l, CUSTOM_SOURCES_URL as u, Checkbox as d, CodeBlock as f, Disclosure as p, ErrorText as m, ExternalLink as h, Fact as g, FactList as _, FieldLabel as v, FileDropField as ee, Footer as y, Help as b, Input as x, IssueRow as te, JAVDB_BROWSER_LOGIN_URL as ne, LinkButton as S, Note as C, QueryErrorNote as w, Rows as re, SCRAPING_CHECK_ALL_URL as T, SCRAPING_CHECK_URL as E, SCRAPING_COVER_URL as D, SCRAPING_KEY as O, SCRAPING_SETTINGS_URL as ie, SEGMENT as ae, SEGMENTED_TRACK as oe, Section as k, SectionToc as A, SegmentedRadioGroup as se, Select$1 as ce, SelectField as le, SelectItem$1 as ue, SettingsCard as de, SettingsRow as fe, SiteMark as pe, Stack as j, StatusLabel as M, Switch as me, TaskProgress as N, __toESM as he, activityKind as P, apiSend as F, busyProps as I, checkText as ge, codedText as L, composingKey as R, confirmModal as _e, errorMessage as z, esc as B, fetchAmaneBridge as ve, fetchCheckAllJob as V, fetchCoverJob as H, fetchCustomSources as U, fetchSources as W, i2 as ye, interfaceLanguage as be, jobText as G, joinList as xe, momentText as Se, partsLabel as Ce, queryClient as we, require_jsx_runtime as Te, require_react as K, serverLabel as Ee, t as q, useAction as J, useBackgroundJob as Y, useMutation as X, useQuery as Z } from "./peach-app.js";
import { ConnectionStatus as De } from "./peach-app.connection-status-C8hVIgjG.js";
import { Page as Oe } from "./peach-app.page-QAncjzM1.js";
import { ManualSourceLogin as ke, SourceBrowserLoginButton as Ae, SourceBrowserLoginStatus as je, sourceBrowserLoginUrl as Me, useSourceBrowserLogin as Ne } from "./peach-app.source-browser-login-CwtkSKTI.js";
// src/react/scraping/custom-sources.tsx
var Q = /* @__PURE__ */ he(K(), 1), $ = Te(), Pe = [
	["code", q("manage:shared.code")],
	["title", q("manage:shared.title")],
	["studio", q("manage:customSources.fieldStudio")],
	["series", q("manage:shared.series")],
	["release_date", q("manage:shared.releaseDate")],
	["performers", q("manage:customSources.fieldPerformers")],
	["tags", q("manage:customSources.fieldTags")]
], Fe = [
	["censored", q("manage:customSources.typeCensored")],
	["amateur", q("manage:customSources.typeAmateur")],
	["uncensored", q("manage:shared.uncensored")],
	["fc2", "FC2"],
	["kmib", q("manage:customSources.typeKoreanMib")],
	["other", q("manage:shared.other")],
	["unsure", q("manage:customSources.typeUnverifiedCode")],
	["unknown", q("manage:shared.unknown")]
], Ie = () => ({
	name: "",
	endpoint: "",
	enabled: !1,
	fields: {
		code: "id",
		title: "title"
	},
	content_types: ["censored"]
});
function Le({ receipt: e }) {
	let [t, n] = (0, Q.useState)(null), r = Z({
		queryKey: l,
		queryFn: ({ signal: e }) => U(e)
	}), i = J(), a = (e) => we.setQueryData(l, e), s = !!(r.isPending || r.error || r.data?.items.length || i.error), c = /* @__PURE__ */ (0, $.jsx)(o, {
		variant: "secondary",
		onClick: () => n(Ie()),
		children: /* @__PURE__ */ (0, $.jsx)("span", {
			"data-copy-key": "manage.customSources.addSource",
			children: q("manage:customSources.addSource")
		})
	});
	return /* @__PURE__ */ (0, $.jsxs)(k, {
		id: "custom-sources",
		title: q("manage:customSources.title"),
		children: [
			s ? /* @__PURE__ */ (0, $.jsxs)(j, { children: [
				r.isPending ? /* @__PURE__ */ (0, $.jsxs)("div", {
					role: "status",
					"data-skeleton": "",
					"aria-label": q("manage:customSources.loading"),
					className: "flex min-h-9 items-center gap-3",
					"aria-busy": "true",
					children: [/* @__PURE__ */ (0, $.jsx)("span", {
						className: "skeleton-sheen h-3.5 w-1/3 rounded-sm",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, $.jsx)("span", {
						className: "skeleton-sheen ml-auto h-8 w-24 rounded-lg",
						"aria-hidden": "true"
					})]
				}) : null,
				r.error ? /* @__PURE__ */ (0, $.jsx)(w, {
					titleKey: "manage:customSources.loadFailed",
					query: r
				}) : null,
				r.data?.items.map((t) => /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [
						/* @__PURE__ */ (0, $.jsx)("span", {
							className: "min-w-0 flex-1",
							children: t.name
						}),
						/* @__PURE__ */ (0, $.jsx)(M, {
							tone: t.enabled ? "success" : "neutral",
							children: t.enabled ? q("manage:customSources.enabled") : q("manage:customSources.disabled")
						}),
						/* @__PURE__ */ (0, $.jsx)(o, {
							variant: "secondary",
							onClick: () => n(t),
							children: q("manage:shared.edit")
						}),
						/* @__PURE__ */ (0, $.jsx)(o, {
							variant: "secondary",
							...I(i.busy === t.id),
							onClick: () => void i.run(t.id, (e) => F(u, {
								...t,
								enabled: !t.enabled
							}, "POST", e), (n) => {
								a(n), e(t.enabled ? q("manage:customSources.sourceDisabled") : q("manage:customSources.sourceEnabled"));
							}),
							children: t.enabled ? q("manage:customSources.disable") : q("manage:customSources.enable")
						}),
						/* @__PURE__ */ (0, $.jsx)(o, {
							variant: "secondary",
							onClick: () => _e({
								title: q("manage:customSources.deleteTitle"),
								body: q("manage:customSources.deleteBody", { name: B(t.name) }),
								confirmLabel: q("manage:customSources.deleteConfirm"),
								danger: !0,
								holdToConfirm: !0,
								onConfirm: async () => {
									a(await F(u, {
										action: "delete",
										id: t.id
									})), n(null), e(q("manage:customSources.deleted"));
								}
							}),
							children: q("manage:shared.delete")
						})
					]
				}, t.id)),
				i.error ? /* @__PURE__ */ (0, $.jsx)(m, { children: i.error }) : null
			] }) : null,
			t ? null : s ? /* @__PURE__ */ (0, $.jsx)(y, { children: c }) : /* @__PURE__ */ (0, $.jsxs)(j, { children: [/* @__PURE__ */ (0, $.jsx)(b, { children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": "manage.customSources.emptyGuide",
				children: q("manage:customSources.emptyGuide")
			}) }), /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex justify-end",
				children: c
			})] }),
			t ? /* @__PURE__ */ (0, $.jsx)(Re, {
				initial: t,
				cancel: () => n(null),
				saved: (t) => {
					a(t), n(null), e(q("manage:customSources.saved"));
				}
			}, t.id || "new") : null
		]
	});
}
function Re({ initial: e, cancel: t, saved: n }) {
	let [r, s] = (0, Q.useState)(e), [c, l] = (0, Q.useState)(""), [p, h] = (0, Q.useState)(""), g = (0, Q.useRef)(null), [_, ee] = (0, Q.useState)(!1), [te, ne] = (0, Q.useState)(""), S = r.name.trim() ? "" : q("server:errors.customMetadata.nameLength"), C = r.endpoint.trim().replace("{code}", ""), w = !r.endpoint.includes("{code}") || /[{}]/.test(C) ? q("server:errors.customMetadata.endpointNeedsCode") : "", re = () => requestAnimationFrame(() => g.current?.querySelector("input[aria-invalid=\"true\"]")?.focus()), T = (0, Q.useRef)(0), E = J(), D = (e) => {
		T.current++, s((t) => ({
			...t,
			...e
		})), h("");
	};
	return /* @__PURE__ */ (0, $.jsxs)("form", {
		ref: g,
		noValidate: !0,
		"aria-label": q("manage:customSources.formLabel"),
		"aria-busy": E.busy === "preview",
		onSubmit: (e) => {
			if (e.preventDefault(), ee(!0), S || w) {
				re();
				return;
			}
			let t = T.current;
			E.run("save", (e) => F(u, r, "POST", e), n, (e) => {
				t === T.current && ((e instanceof a ? e.body : null)?.message_code === "errors.customMetadata.endpointNotPublicHttps" ? (ne(z(e)), re()) : E.setError(z(e)));
			});
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(j, { children: [
			/* @__PURE__ */ (0, $.jsx)(x, {
				label: q("manage:customSources.name"),
				value: r.name,
				maxLength: 80,
				isRequired: !0,
				validationBehavior: "aria",
				isInvalid: _ && !!S,
				hint: _ && S || void 0,
				onChange: (e) => D({ name: e })
			}),
			/* @__PURE__ */ (0, $.jsx)(x, {
				label: q("manage:customSources.endpoint"),
				value: r.endpoint,
				maxLength: 2048,
				isRequired: !0,
				validationBehavior: "aria",
				isInvalid: _ && !!(w || te),
				hint: _ && (w || te) || void 0,
				placeholder: "https://example.com/api/movies/{code}",
				onChange: (e) => {
					ne(""), D({ endpoint: e });
				}
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(v, { children: q("manage:customSources.network") }), /* @__PURE__ */ (0, $.jsx)(le, {
					id: "custom-source-network",
					label: q("manage:customSources.network"),
					epoch: 0,
					value: r.network || "direct",
					options: [["direct", q("manage:processingTraffic.connectionDirect")], ["peach_proxy", q("manage:customSources.peachProxy")]],
					onPick: (e) => D({ network: e })
				})]
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(v, { children: q("manage:customSources.codeFormat") }), /* @__PURE__ */ (0, $.jsx)(le, {
					id: "custom-source-code-format",
					label: q("manage:customSources.codeFormat"),
					epoch: 0,
					value: r.code_format || "original",
					options: [
						["original", q("manage:customSources.codeAsIs")],
						["lowercase", q("manage:customSources.codeLowercase")],
						["compact", q("manage:customSources.codeNoHyphens")],
						["underscore", q("manage:customSources.codeUnderscores")]
					],
					onPick: (e) => D({ code_format: e })
				})]
			}),
			/* @__PURE__ */ (0, $.jsx)(b, { children: q("manage:customSources.help") }),
			Pe.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(x, {
				label: q("manage:customSources.fieldPath", { field: t }),
				value: r.fields[e] || "",
				onChange: (t) => {
					let n = { ...r.fields };
					t ? n[e] = t : delete n[e], D({ fields: n });
				}
			}, e)),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex flex-wrap gap-3",
				role: "group",
				"aria-label": q("manage:customSources.contentTypes"),
				children: Fe.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(d, {
					isSelected: r.content_types.includes(e),
					onChange: (t) => D({ content_types: t ? [...r.content_types, e] : r.content_types.filter((t) => t !== e) }),
					children: t
				}, e))
			}),
			/* @__PURE__ */ (0, $.jsx)(d, {
				isSelected: r.enabled,
				onChange: (e) => D({ enabled: e }),
				children: q("manage:customSources.enableSource")
			}),
			/* @__PURE__ */ (0, $.jsx)(x, {
				label: q("manage:customSources.testCode"),
				value: c,
				onChange: (e) => {
					T.current++, l(e), h("");
				},
				onKeyDown: (e) => {
					if (e.key !== "Enter" || R(e.nativeEvent)) return;
					e.preventDefault();
					let t = T.current;
					E.run("preview", (e) => F(u, {
						...r,
						code: c,
						action: "preview"
					}, "POST", e), (e) => {
						t === T.current && h(JSON.stringify(e.record, null, 2));
					}, (e) => {
						t === T.current && E.setError(z(e));
					});
				}
			}),
			E.busy === "preview" ? /* @__PURE__ */ (0, $.jsx)(b, {
				role: "status",
				children: /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, $.jsx)(i, {}), q("manage:customSources.testing")]
				})
			}) : null,
			p ? /* @__PURE__ */ (0, $.jsx)(f, {
				code: p,
				language: "json",
				label: q("manage:customSources.response")
			}) : null,
			E.error ? /* @__PURE__ */ (0, $.jsx)(m, { children: E.error }) : null
		] }), /* @__PURE__ */ (0, $.jsxs)(y, { children: [/* @__PURE__ */ (0, $.jsx)(o, {
			variant: "secondary",
			type: "button",
			onClick: t,
			children: q("manage:shared.cancel")
		}), /* @__PURE__ */ (0, $.jsx)(o, {
			type: "submit",
			...I(E.busy === "save"),
			children: q("manage:customSources.saveSource")
		})] })]
	});
}
// src/react/scraping/scraping-page.tsx
var ze = [["peach", q("manage:customSources.peachProxy")], ["direct", q("manage:sourceSettings.direct")]];
function Be(e) {
	return ze.some(([t]) => t === e) || !e ? [...ze] : [...ze, [e, e]];
}
function Ve(e) {
	try {
		return new URL(e).host || e;
	} catch {
		return e;
	}
}
var He = [["paste", q("manage:sourceSettings.pasteCookie")], ["file", q("manage:sourceSettings.uploadFile")]], Ue = [O];
function We() {
	return /* @__PURE__ */ (0, $.jsx)(pe, { source: "github" });
}
function Ge({ source: t, browserAvailable: n, toast: r, open: i, onOpenChange: a }) {
	let s = t.source === "javdb", c = n && (s || t.browser_login === !0), [l, u] = (0, Q.useState)(t.network), [d, f] = (0, Q.useState)(t.solver_enabled ?? !1), [g, _] = (0, Q.useState)(""), [v, b] = (0, Q.useState)(""), [te, w] = (0, Q.useState)(""), [T, D] = (0, Q.useState)(He[0][0]), [k, A] = (0, Q.useState)(""), [le, N] = (0, Q.useState)(null), [he, P] = (0, Q.useState)(""), R = (0, Q.useRef)(0), [_e, B] = (0, Q.useState)(!1);
	function ve() {
		_(""), b(""), w(""), A(""), P(""), ++R.current, B(!1);
	}
	let V = X({
		mutationFn: (e) => F(ie, {
			source: t.source,
			network: l,
			cookie: g,
			cookies_text: te,
			revoke: e,
			...t.solver_available ? { solver_enabled: d } : {},
			...v ? { api_key: v } : {}
		}, "POST", void 0, k && !e ? N : void 0),
		onSettled: () => N(null),
		onSuccess: (e, n) => {
			we.setQueryData(O, (t) => t && {
				...t,
				sources: t.sources.map((t) => t.source === e.saved.source ? e.saved : t)
			}), ve(), r(q(n ? t.accepts_api_key ? "manage:sourceSettings.apiKeyRemoved" : "manage:sourceSettings.cookieRevoked" : "manage:sourceSettings.saved"));
		}
	}), H = X({ mutationFn: () => F(E, {
		source: t.source,
		lookup: !0
	}) }), U = X({ mutationFn: () => F(E, {
		source: t.source,
		verify_session: !0
	}) }), W = Ne(s ? ne : Me(t.source), c && i, Ue), G = _e || V.isPending || H.isPending || U.isPending || W.busy, xe = (e) => {
		e.preventDefault(), G || (H.reset(), U.reset(), V.mutate(!1));
	}, Se = () => {
		G || (H.reset(), U.reset(), V.mutate(!0));
	}, Ce = () => {
		G || (V.reset(), H.mutate());
	};
	async function Te(e) {
		let t = ++R.current;
		if (w(""), A(""), P(""), !e.name.toLowerCase().endsWith(".txt")) P(q("shell:fileTransfer.textOnly"));
		else if (e.size > 262144) P(q("manage:sourceSettings.cookieTooLarge"));
		else {
			B(!0);
			try {
				let n = await e.text();
				if (t !== R.current) return;
				w(n), A(e.name);
			} catch {
				t === R.current && P(q("manage:sourceSettings.cookieFileUnread"));
			} finally {
				t === R.current && B(!1);
			}
		}
	}
	let K = he || (V.error ? z(V.error) : "") || (H.error ? z(H.error) : "") || (U.error ? z(U.error) : "") || W.error, Ee = H.data?.results ?? [], J = U.data?.results[0], Y = l === "peach" || t.accepts_cookie || t.accepts_api_key || t.browser || !!K || Ee.length > 0, Z = L(t, "label"), Oe = /* @__PURE__ */ (0, $.jsxs)("form", {
		"aria-label": Z,
		noValidate: !0,
		onSubmit: xe,
		className: "min-w-0 wrap-anywhere",
		children: [
			t.login ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex pb-2 pr-3",
				children: /* @__PURE__ */ (0, $.jsx)(h, {
					href: s ? new URL("/login", t.login).href : t.login,
					children: s ? q("manage:sourceSettings.javdbSignIn") : Ve(t.login)
				})
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)(re, { children: [/* @__PURE__ */ (0, $.jsx)(fe, {
				label: q("manage:sourceSettings.connectionMode"),
				children: /* @__PURE__ */ (0, $.jsx)(ce, {
					"aria-label": q("manage:sourceSettings.connectionMode"),
					className: "w-44 min-w-0",
					selectedKey: l,
					onSelectionChange: (e) => {
						e !== null && u(String(e));
					},
					children: Be(l).map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(ue, {
						id: e,
						children: t
					}, e))
				})
			}), t.solver_available ? /* @__PURE__ */ (0, $.jsx)(fe, {
				label: q("manage:sourceSettings.solver"),
				description: q("manage:sourceSettings.solverHelp"),
				children: /* @__PURE__ */ (0, $.jsx)(me, {
					"aria-label": q("manage:sourceSettings.solver"),
					isSelected: d,
					isDisabled: G,
					onChange: f
				})
			}) : null] }),
			t.cooldown_until && t.cooldown_until > Date.now() / 1e3 ? /* @__PURE__ */ (0, $.jsx)(C, {
				tone: "warning",
				children: /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "inline-flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, $.jsx)(M, {
						tone: "warning",
						children: q("manage:sourceSettings.coolingDown")
					}), /* @__PURE__ */ (0, $.jsx)("span", { children: q("manage:sourceSettings.retryAfter", { time: (/* @__PURE__ */ new Date(t.cooldown_until * 1e3)).toLocaleString(be) }) })]
				})
			}) : null,
			Y ? /* @__PURE__ */ (0, $.jsxs)(j, {
				divided: !0,
				children: [
					l === "peach" ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: "self-start",
						children: /* @__PURE__ */ (0, $.jsx)(S, {
							href: "/settings/network#peachProxy",
							size: "small",
							trailingIcon: ye,
							children: q("manage:sourceSettings.setUpProxy")
						})
					}) : null,
					t.browser ? /* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-2-regular text-text-secondary",
						children: q("manage:sourceSettings.browserVerification")
					}) : null,
					t.accepts_api_key ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						/* @__PURE__ */ (0, $.jsx)("span", {
							className: "self-start",
							children: /* @__PURE__ */ (0, $.jsx)(M, {
								tone: t.api_key_saved ? "success" : "neutral",
								children: q(t.api_key_saved ? "manage:sourceSettings.apiKeySaved" : "manage:sourceSettings.apiKeyNotSet")
							})
						}),
						/* @__PURE__ */ (0, $.jsx)("p", {
							className: "text-body-2-regular text-text-secondary",
							"data-copy-key": `source-settings.${t.source}.hint`,
							children: q(t.source === "theporndb" ? "manage:sourceSettings.thePornDbHint" : "manage:sourceSettings.stashDbHint")
						}),
						/* @__PURE__ */ (0, $.jsx)(x, {
							type: "password",
							label: q("manage:sourceSettings.apiKey"),
							autoComplete: "off",
							value: v,
							onChange: b
						})
					] }) : null,
					t.accepts_cookie && !t.browser ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex flex-col gap-2",
						children: [
							/* @__PURE__ */ (0, $.jsx)("span", {
								className: "self-start",
								children: /* @__PURE__ */ (0, $.jsx)(M, {
									tone: t.cookie_saved ? "success" : "neutral",
									children: t.cookie_saved ? q("manage:sourceSettings.cookieSaved") : q("manage:sourceSettings.cookieNotSet")
								})
							}),
							/* @__PURE__ */ (0, $.jsx)("p", {
								className: "text-body-2-regular text-text-secondary",
								children: q(s && W.data?.available ? "manage:sourceSettings.javdbSessionHint" : t.cookie_saved ? "manage:sourceSettings.signInUnverified" : "manage:sourceSettings.provideCookieHint")
							}),
							c || s ? /* @__PURE__ */ (0, $.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, $.jsx)(Ae, {
									login: W,
									disabled: G,
									onStart: U.reset
								}), s ? /* @__PURE__ */ (0, $.jsx)(o, {
									variant: "secondary",
									...I(G),
									onClick: () => {
										G || (V.reset(), U.mutate());
									},
									children: q("manage:sourceSettings.testJavdbSession")
								}) : null]
							}) : null,
							/* @__PURE__ */ (0, $.jsx)(je, {
								login: W,
								saved: t.cookie_saved
							}),
							J ? /* @__PURE__ */ (0, $.jsx)(C, {
								tone: J.ok ? "success" : J.kind === "unchecked" ? "neutral" : "warning",
								children: ge(J, Z)
							}) : null
						]
					}), /* @__PURE__ */ (0, $.jsxs)(ke, {
						available: c && W.data?.available,
						children: [/* @__PURE__ */ (0, $.jsx)(se, {
							"aria-label": q("manage:sourceSettings.cookieMethod"),
							value: T,
							onChange: (e) => {
								D(e), ve();
							},
							className: oe,
							children: He.map(([t, n]) => /* @__PURE__ */ (0, $.jsx)(e, {
								value: t,
								className: ae,
								children: n
							}, t))
						}), T === "paste" ? /* @__PURE__ */ (0, $.jsx)(x, {
							type: "password",
							label: "Cookie",
							autoComplete: "off",
							value: g,
							onChange: _
						}) : /* @__PURE__ */ (0, $.jsx)(ee, {
							label: q("manage:sourceSettings.cookieFileLabel"),
							choose: q("manage:sourceSettings.chooseFile"),
							accept: ".txt",
							name: k,
							hint: q("shell:fileTransfer.dropText"),
							disabled: G,
							uploading: !!k && V.isPending && !V.variables,
							reading: le,
							onFile: Te
						})]
					})] }) : null,
					K ? /* @__PURE__ */ (0, $.jsx)(m, { children: K }) : null,
					Ee.map((e) => {
						let n = e.kind === "unchecked" ? "neutral" : e.ok ? "success" : "error", r = e.target === "lookup" ? q(e.ok ? "manage:sourceSettings.sampleMatched" : "manage:sourceSettings.sampleFailed") : e.kind === "unchecked" ? q("manage:sourceSettings.unchecked") : e.ok ? q("manage:sourceSettings.reachable") : q("manage:sourceSettings.connectionFailed");
						return /* @__PURE__ */ (0, $.jsx)(C, {
							tone: n,
							children: /* @__PURE__ */ (0, $.jsxs)("span", {
								className: "flex flex-col items-start gap-1",
								children: [/* @__PURE__ */ (0, $.jsx)(De, {
									tone: n,
									children: r
								}), /* @__PURE__ */ (0, $.jsx)("span", { children: ge(e, L(t, "label")) })]
							})
						}, e.label);
					})
				]
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)(y, { children: [
				t.api_key_saved ? /* @__PURE__ */ (0, $.jsx)(o, {
					variant: "secondary",
					onClick: Se,
					...I(G),
					children: q("manage:sourceSettings.removeApiKey")
				}) : null,
				t.accepts_cookie && t.cookie_saved ? /* @__PURE__ */ (0, $.jsx)(o, {
					variant: "secondary",
					onClick: Se,
					...I(G),
					children: q("manage:sourceSettings.revokeCookie")
				}) : null,
				/* @__PURE__ */ (0, $.jsx)(o, {
					variant: "secondary",
					onClick: Ce,
					...I(G),
					children: q("manage:sourceSettings.testConnection")
				}),
				/* @__PURE__ */ (0, $.jsx)(o, {
					type: "submit",
					...I(G),
					children: q("manage:shared.save")
				})
			] })
		]
	});
	return /* @__PURE__ */ (0, $.jsx)("div", {
		id: `source-${t.source}`,
		className: "[&_summary]:pr-3",
		children: /* @__PURE__ */ (0, $.jsx)(de, { children: /* @__PURE__ */ (0, $.jsx)(p, {
			isOpen: i,
			onOpenChange: a,
			trailing: !0,
			contentClassName: "pt-0",
			summary: /* @__PURE__ */ (0, $.jsxs)("span", {
				className: "flex min-w-0 items-center gap-2 py-3 pr-2 text-body-medium text-text-primary",
				children: [/* @__PURE__ */ (0, $.jsx)(pe, { source: t.source }), /* @__PURE__ */ (0, $.jsx)("span", { children: Z })]
			}),
			children: Oe
		}) })
	});
}
var Ke = {
	ok: "success",
	auth: "warning",
	http: "error",
	cooldown: "warning",
	network: "error",
	skipped: "neutral"
}, qe = [
	"ok",
	"auth",
	"cooldown",
	"http",
	"network",
	"skipped"
];
function Je(e, t) {
	let n = L(e, "label");
	return t.target === "cdn" ? q("manage:connectionCheck.hdImages", { source: n }) : n;
}
function Ye({ toast: e }) {
	let { job: t, running: n, start: r, query: i } = Y({
		queryKey: s,
		queryFn: ({ signal: e }) => V(e),
		start: (e) => F(T, { retry_failed: e }),
		onFinish: (t) => {
			we.invalidateQueries({
				queryKey: O,
				exact: !0
			}), t.status === "complete" && e(t.failed ? q("manage:connectionCheck.doneWithFailures", { count: t.failed }) : q("manage:connectionCheck.doneAllReachable"));
		}
	}), a = (e) => {
		e.preventDefault(), !i.data || n || r.isPending || r.mutate(!1);
	}, c = (t?.results ?? []).flatMap((e) => e.results.map((t) => ({
		source: e.source,
		name: Je(e, t),
		check: t
	}))), l = (e, t) => /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "inline-flex min-w-0 items-center gap-1.5",
		children: [/* @__PURE__ */ (0, $.jsx)(pe, { source: e }), t]
	}), u = c.filter(({ check: e }) => e.outcome === "ok"), d = c.some(({ check: e }) => e.outcome === "network" || e.outcome === "http" && e.reason !== "rate_limited"), f = c.filter(({ check: e }) => e.outcome !== "ok").sort((e, t) => qe.indexOf(e.check.outcome) - qe.indexOf(t.check.outcome)), m = r.error ? z(r.error) : i.error ? z(i.error) : t?.status === "failed" ? G(t, "error") || q("manage:connectionCheck.notFinished") : "", h = t?.status === "complete" && t.completed_at ? [Se((/* @__PURE__ */ new Date(t.completed_at * 1e3)).toISOString()), t.elapsed_s === void 0 ? "" : q("manage:connectionCheck.elapsed", { seconds: t.elapsed_s.toFixed(1) })].filter(Boolean).join(" · ") : "";
	return /* @__PURE__ */ (0, $.jsxs)(k, {
		id: "check-all",
		title: q("manage:connectionCheck.title"),
		onSubmit: a,
		children: [/* @__PURE__ */ (0, $.jsxs)(j, { children: [
			i.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": q("manage:connectionCheck.loadingStatus"),
				"data-skeleton": "",
				className: "skeleton-sheen h-6 rounded-md"
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(b, { children: q("manage:connectionCheck.help") }),
			n ? /* @__PURE__ */ (0, $.jsx)(N, {
				embedded: !0,
				kind: "radar",
				value: t?.checked ?? 0,
				total: t?.total ?? 0,
				label: q("manage:connectionCheck.checkedCount", {
					checked: t?.checked ?? 0,
					count: t?.total ?? 0
				})
			}) : null,
			m ? /* @__PURE__ */ (0, $.jsx)(C, {
				tone: "error",
				children: m
			}) : null,
			c.length ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: qe.map((e) => {
					let t = c.filter(({ check: t }) => t.outcome === e).length;
					return t ? /* @__PURE__ */ (0, $.jsxs)(M, {
						tone: Ke[e],
						children: [
							L(c.find(({ check: t }) => t.outcome === e)?.check, "outcome_label"),
							" ",
							t
						]
					}, e) : null;
				})
			}) : null,
			f.length ? /* @__PURE__ */ (0, $.jsx)("ul", {
				className: "flex min-w-0 flex-col",
				children: f.map(({ source: e, name: t, check: n }) => /* @__PURE__ */ (0, $.jsx)(te, {
					title: l(e, t),
					children: /* @__PURE__ */ (0, $.jsxs)("span", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, $.jsx)(M, {
								tone: Ke[n.outcome],
								children: L(n, "outcome_label")
							}),
							n.outcome === "auth" ? /* @__PURE__ */ (0, $.jsx)("a", {
								href: `#source-${e}`,
								className: "underline",
								children: q("manage:connectionCheck.openSource")
							}) : null,
							n.message ? /* @__PURE__ */ (0, $.jsx)("span", {
								className: "text-body-2-regular text-text-secondary",
								children: L(n, "message")
							}) : null
						]
					})
				}, t))
			}) : null,
			u.length ? /* @__PURE__ */ (0, $.jsx)(p, {
				summary: q("manage:connectionCheck.reachableCount", { count: u.length }),
				children: /* @__PURE__ */ (0, $.jsx)(_, { children: u.map(({ source: e, name: t, check: n }) => /* @__PURE__ */ (0, $.jsx)(g, {
					term: l(e, t),
					children: [n.width ? `${n.width} × ${n.height}` : "", n.elapsed_s === void 0 ? "" : q("manage:connectionCheck.seconds", { seconds: n.elapsed_s.toFixed(2) })].filter(Boolean).join(" · ")
				}, t)) })
			}) : null
		] }), /* @__PURE__ */ (0, $.jsxs)(y, {
			status: h ? q("manage:connectionCheck.lastChecked", { time: h }) : void 0,
			children: [d ? /* @__PURE__ */ (0, $.jsx)(o, {
				variant: "secondary",
				disabled: n || r.isPending,
				onClick: () => r.mutate(!0),
				children: q("manage:connectionCheck.retryFailed")
			}) : null, /* @__PURE__ */ (0, $.jsx)(o, {
				type: "submit",
				disabled: !i.data,
				...I(n || r.isPending),
				children: q("manage:connectionCheck.checkAll")
			})]
		})]
	});
}
var Xe = (e) => Ee(e.result_code ?? "", e.result ?? "", e.result_params), Ze = (e) => Ce(e.error_parts, G(e, "error"));
function Qe({ toast: e }) {
	let [t, n] = (0, Q.useState)(""), { running: r, outcome: a, start: s, query: l } = Y({
		queryKey: c,
		queryFn: ({ signal: e }) => H(e),
		start: () => F(D, { code: t }),
		onFinish: (t) => {
			t.status === "complete" && e(Xe(t) || q("manage:hdCover.fetched"));
		}
	}), u = (e) => {
		e.preventDefault(), l.data && !r && !s.isPending && t.trim() && s.mutate();
	}, d = s.isPending || s.isError ? null : a, f = s.error ? z(s.error) : l.error ? z(l.error) : d?.status === "failed" ? Ze(d) || q("manage:hdCover.notFound") : "";
	return /* @__PURE__ */ (0, $.jsx)(k, {
		id: "hd-cover",
		title: q("manage:hdCover.title"),
		onSubmit: u,
		children: /* @__PURE__ */ (0, $.jsxs)(j, { children: [
			l.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": q("manage:hdCover.loadingStatus"),
				"data-skeleton": "",
				className: "skeleton-sheen h-6 rounded-md"
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)("div", {
					className: "min-w-0 flex-1",
					children: /* @__PURE__ */ (0, $.jsx)(x, {
						"aria-label": q("manage:hdCover.codeLabel"),
						isRequired: !0,
						isDisabled: r,
						value: t,
						onChange: n,
						placeholder: q("manage:hdCover.codePlaceholder")
					})
				}), /* @__PURE__ */ (0, $.jsx)(o, {
					type: "submit",
					disabled: !l.data || !t.trim(),
					leadingIcon: s.isPending ? i : void 0,
					...I(r || s.isPending),
					children: q("manage:hdCover.fetchCover")
				})]
			}),
			r ? /* @__PURE__ */ (0, $.jsx)(N, {
				embedded: !0,
				kind: P("scraping-cover"),
				label: q("manage:hdCover.fetching")
			}) : null,
			f ? /* @__PURE__ */ (0, $.jsx)(C, {
				tone: "error",
				children: f
			}) : null,
			d?.status === "complete" ? /* @__PURE__ */ (0, $.jsx)(C, {
				tone: "success",
				children: Xe(d) || q("manage:hdCover.fetched")
			}) : null
		] })
	});
}
function $e({ toast: e }) {
	let { query: a, running: s, outcome: c, start: l } = Y({
		queryKey: n,
		queryFn: ({ signal: e }) => ve(e),
		start: () => F(r, {}),
		jobOf: (e) => e.job,
		withJob: (e, t) => e && {
			...e,
			job: t
		},
		onFinish: (t) => {
			t.status === "complete" && e(L(t, "result") || q("manage:amaneRuntime.rebuilt"));
		}
	}), u = X({ mutationFn: () => F(t, {}) }), d = a.data;
	if (!d) return a.error ? /* @__PURE__ */ (0, $.jsx)(k, {
		id: "amane",
		title: "amane",
		children: /* @__PURE__ */ (0, $.jsx)(j, { children: /* @__PURE__ */ (0, $.jsx)(C, {
			tone: "error",
			children: z(a.error)
		}) })
	}) : null;
	let f = s || l.isPending || u.isPending, m = l.isPending || l.isError ? null : c, v = l.error ? z(l.error) : u.error ? z(u.error) : m?.status === "failed" ? G(m, "error") || q("manage:amaneRuntime.rebuildNotFinished") : "";
	return /* @__PURE__ */ (0, $.jsxs)(k, {
		id: "amane",
		title: "amane",
		aside: /* @__PURE__ */ (0, $.jsx)(h, {
			href: d.repository,
			leadingIcon: We,
			children: d.repository
		}),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(_, { children: [
				/* @__PURE__ */ (0, $.jsx)(g, {
					term: q("manage:amaneRuntime.installedVersion"),
					children: d.installed_version || q("manage:amaneRuntime.notInstalled")
				}),
				/* @__PURE__ */ (0, $.jsx)(g, {
					term: q("manage:amaneRuntime.latestVersion"),
					children: u.data ? L(u.data, "latest") : q("manage:amaneRuntime.notChecked")
				}),
				/* @__PURE__ */ (0, $.jsx)(g, {
					term: q("manage:amaneRuntime.runtime"),
					children: d.installed ? q("manage:amaneRuntime.installed") : q("manage:amaneRuntime.notInstalled")
				}),
				/* @__PURE__ */ (0, $.jsx)(g, {
					term: q("manage:amaneRuntime.builtInSites"),
					children: q("manage:amaneRuntime.siteCount", { count: d.sites.length })
				})
			] }),
			/* @__PURE__ */ (0, $.jsxs)(j, {
				divided: !0,
				children: [
					d.sites.length ? /* @__PURE__ */ (0, $.jsx)(p, {
						summary: q("manage:amaneRuntime.showSites"),
						children: /* @__PURE__ */ (0, $.jsx)("p", {
							className: "text-body-2-regular text-text-secondary",
							children: xe(d.sites.map((e) => L(e, "label")))
						})
					}) : null,
					d.problem ? /* @__PURE__ */ (0, $.jsx)(C, {
						tone: "error",
						children: d.problem
					}) : /* @__PURE__ */ (0, $.jsx)(b, { children: q("manage:amaneRuntime.help", {
						license: d.license,
						version: d.version
					}) }),
					s ? /* @__PURE__ */ (0, $.jsx)(N, {
						embedded: !0,
						kind: P("amane-bridge"),
						label: q("manage:amaneRuntime.rebuilding")
					}) : null,
					v ? /* @__PURE__ */ (0, $.jsx)(C, {
						tone: "error",
						children: v
					}) : null,
					m?.status === "complete" ? /* @__PURE__ */ (0, $.jsx)(C, {
						tone: "success",
						children: L(m, "result") || q("manage:amaneRuntime.rebuilt")
					}) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)(y, { children: [/* @__PURE__ */ (0, $.jsx)(o, {
				variant: "secondary",
				onClick: () => {
					f || u.mutate();
				},
				...I(u.isPending),
				children: q("manage:amaneRuntime.checkUpstream")
			}), /* @__PURE__ */ (0, $.jsx)(o, {
				disabled: !!d.problem,
				onClick: () => {
					f || l.mutate();
				},
				leadingIcon: l.isPending ? i : void 0,
				...I(s || l.isPending),
				children: d.installed ? q("manage:amaneRuntime.reinstall") : q("manage:amaneRuntime.install")
			})] })
		]
	});
}
var et = [
	{
		id: "western",
		sources: [
			"stashdb",
			"theporndb",
			"vixen-network"
		]
	},
	{
		id: "japanese",
		sources: [
			"r18dev",
			"dmm",
			"prestige",
			"mgstage",
			"faleno",
			"dahlia",
			"makers",
			"1pondo",
			"javdb",
			"javbus",
			"airav",
			"avsox",
			"avbase",
			"freejavbt"
		]
	},
	{
		id: "fc2",
		sources: [
			"fc2",
			"fc2cmadb",
			"fc2ppvdb",
			"fc2club",
			"javten",
			"javarchive"
		]
	},
	{
		id: "people",
		sources: [
			"avwikidb",
			"minnano-av",
			"instagram"
		]
	},
	{
		id: "resources",
		sources: ["manko", "sukebei"]
	}
];
function tt({ id: e, title: t, children: n }) {
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		id: e,
		"aria-label": t,
		className: "flex min-w-0 flex-col gap-3",
		children: [/* @__PURE__ */ (0, $.jsx)("h3", {
			className: "px-3 text-title-3-medium text-text-primary",
			children: /* @__PURE__ */ (0, $.jsx)("span", { children: t })
		}), n]
	});
}
function nt({ toast: e }) {
	let t = Z({
		queryKey: O,
		queryFn: ({ signal: e }) => W(e)
	}), [n, r] = (0, Q.useState)(() => /* @__PURE__ */ new Set([location.hash.slice(1)])), i = (0, Q.useCallback)((e, t) => {
		e.startsWith("source-") && !e.startsWith("source-group-") && r((n) => {
			if (n.has(e) === t) return n;
			let r = new Set(n);
			return t ? r.add(e) : r.delete(e), r;
		});
	}, []);
	(0, Q.useEffect)(() => {
		let e = () => i(location.hash.slice(1), !0);
		return window.addEventListener("hashchange", e), () => window.removeEventListener("hashchange", e);
	}, [i]);
	let a = t.data;
	if (!a) return /* @__PURE__ */ (0, $.jsx)(Oe, { children: /* @__PURE__ */ (0, $.jsx)(C, {
		tone: "error",
		title: q("manage:scrapingSources.loadFailedTitle"),
		children: t.error ? z(t.error) : q("manage:scrapingSources.loadFailed")
	}) });
	let o = et.map(({ id: e, sources: t }) => ({
		id: `source-group-${e}`,
		title: q(`manage:scrapingSources.groups.${e}`),
		sources: t.flatMap((e) => {
			let t = a.sources.find((t) => t.source === e);
			return t ? [t] : [];
		})
	})), s = new Set(o.flatMap((e) => e.sources.map((e) => e.source))), c = a.sources.filter((e) => !s.has(e.source));
	c.length && o.push({
		id: "source-group-other",
		title: q("manage:scrapingSources.groups.other"),
		sources: c
	});
	let l = o.filter((e) => e.sources.length), u = q("manage:scrapingSources.groups.tools");
	return /* @__PURE__ */ (0, $.jsxs)(Oe, { children: [/* @__PURE__ */ (0, $.jsx)("p", {
		className: "text-body-2-regular text-text-secondary",
		children: q("manage:scrapingSources.proxyHint")
	}), /* @__PURE__ */ (0, $.jsxs)(A, {
		label: q("manage:scrapingSources.contents"),
		entries: [...l.map((e) => ({
			id: e.id,
			label: e.title
		})), {
			id: "source-tools",
			label: u
		}],
		children: [l.map((r) => /* @__PURE__ */ (0, $.jsx)(tt, {
			id: r.id,
			title: r.title,
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex flex-col gap-2",
				children: r.sources.map((r) => /* @__PURE__ */ (0, $.jsx)(Ge, {
					source: r,
					toast: e,
					browserAvailable: !!t.data?.browser_available,
					open: n.has(`source-${r.source}`),
					onOpenChange: (e) => i(`source-${r.source}`, e)
				}, r.source))
			})
		}, r.id)), /* @__PURE__ */ (0, $.jsx)(tt, {
			id: "source-tools",
			title: u,
			children: /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-6",
				children: [
					/* @__PURE__ */ (0, $.jsx)(Ye, { toast: e }),
					/* @__PURE__ */ (0, $.jsx)(Qe, { toast: e }),
					/* @__PURE__ */ (0, $.jsx)(Le, { receipt: e }),
					/* @__PURE__ */ (0, $.jsx)("div", {
						id: "source-amane",
						children: /* @__PURE__ */ (0, $.jsx)($e, { toast: e })
					})
				]
			})
		})]
	})] });
}
export { nt as ScrapingPage, Ve as linkHost, Be as networkOptions };

//# debugId=4fbc75ed-92b7-467a-b276-49be766be6ff