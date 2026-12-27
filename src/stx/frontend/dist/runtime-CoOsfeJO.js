// src/runtime.ts
var e = "stx-theme", t = "1.1.1", n = {
	storageKey: e,
	persist: !0
};
function r(e) {
	try {
		return e?.persist === !1 ? window.sessionStorage : window.localStorage;
	} catch {
		return null;
	}
}
function i(e, t) {
	try {
		return r(e)?.getItem(t) ?? null;
	} catch {
		return null;
	}
}
function a(e, t, n) {
	try {
		r(e)?.setItem(t, n);
	} catch {}
}
function o(e) {
	window.dispatchEvent(new CustomEvent("stx:theme-change", { detail: { theme: e } }));
}
var s = (s) => {
	{
		let e = window;
		e.stx && e.stx.version === t || (e.stx = {
			version: t,
			getTheme: () => {
				try {
					return r(n)?.getItem(n.storageKey) ?? null;
				} catch {
					return null;
				}
			},
			setTheme: (e, t) => {
				let r = String(e);
				a(n, n.storageKey, r), t?.force && a(n, `${n.storageKey}:setup`, r), o(r);
			}
		});
	}
	let c = (s.data ?? {}) || {};
	n = {
		storageKey: c.storageKey || e,
		persist: c.persist !== !1
	};
	let l = n.storageKey, u = `${l}:setup`, d = typeof c.theme == "string" && c.theme ? c.theme : null;
	if (d) {
		let e = i(c, u);
		if (c.force || e !== d) a(c, u, d), a(c, l, d), o(d);
		else {
			let e = i(c, l);
			e ? o(e) : (a(c, l, d), o(d));
		}
	} else {
		let e = i(c, l);
		e && o(e);
	}
	return () => void 0;
};
export { s as default };
