// src/generated/themeModes.ts
var e = {
	light: "light",
	dark: "dark",
	abyss: "dark",
	acid: "light",
	aqua: "dark",
	autumn: "light",
	black: "dark",
	bumblebee: "light",
	business: "dark",
	caramellatte: "light",
	cmyk: "light",
	coffee: "dark",
	corporate: "light",
	cupcake: "light",
	cyberpunk: "light",
	dim: "dark",
	dracula: "dark",
	emerald: "light",
	fantasy: "light",
	forest: "dark",
	garden: "light",
	halloween: "dark",
	lemonade: "light",
	lofi: "light",
	luxury: "dark",
	night: "dark",
	nord: "light",
	pastel: "light",
	retro: "light",
	silk: "light",
	sunset: "dark",
	synthwave: "dark",
	valentine: "light",
	winter: "light",
	wireframe: "light",
	arc: "light",
	aurora_glass: "light",
	bauhaus: "light",
	catppuccin: "dark",
	claude: "light",
	claude_retro: "light",
	cursor: "dark",
	cyber_neo: "light",
	espresso: "light",
	figma: "light",
	gitdiagram: "light",
	lavender: "light",
	linear: "dark",
	matcha: "light",
	midnight_ink: "dark",
	mintlify: "light",
	monokai: "dark",
	neo_amber: "light",
	neo_lime: "light",
	neo_sky: "light",
	nordic: "light",
	notion: "light",
	openai: "light",
	paperback: "light",
	perplexity: "light",
	raycast: "dark",
	stripe: "light",
	sunset_retro: "light",
	supabase: "dark",
	tokyo_night: "dark",
	vercel: "dark"
}, t = "[data-testid=\"stMainMenuItem-theme-System\"]", n = "[data-testid=\"stMainMenuPopover\"]", r = null, i = null, a = null, o = null, s = null, c = null, l = 0, u = Promise.resolve(), d = null, f = null;
function p() {
	return typeof window > "u" || typeof window.matchMedia != "function" ? null : a && window.matchMedia === a ? r : (i = window.matchMedia, r = window.matchMedia.bind(window));
}
function m() {
	return `stActiveTheme-${window.location.pathname}-v2`;
}
function h() {
	try {
		let e = window.localStorage.getItem(m());
		if (!e) return null;
		let t = JSON.parse(e);
		return typeof t == "string" ? t : null;
	} catch {
		return null;
	}
}
function g(e) {
	try {
		window.localStorage.setItem(m(), JSON.stringify(e));
	} catch {}
}
function _() {
	let e = h();
	return e === "Light" || e === "Dark";
}
function v(e) {
	let t = p();
	if (t && i) {
		if (o = e, !a) {
			let e = t;
			a = ((t) => {
				let n = e(t);
				return o ? function(e, t, n) {
					let r = t.replace(/\s+/g, " ").trim().toLowerCase(), i = null;
					return r.includes("prefers-color-scheme: dark") ? i = n === "dark" : r.includes("prefers-color-scheme: light") && (i = n === "light"), i === null || i === e.matches ? e : {
						media: e.media,
						matches: i,
						onchange: e.onchange,
						addEventListener: e.addEventListener.bind(e),
						removeEventListener: e.removeEventListener.bind(e),
						addListener: e.addListener?.bind(e) ?? (() => void 0),
						removeListener: e.removeListener?.bind(e) ?? (() => void 0),
						dispatchEvent: e.dispatchEvent.bind(e)
					};
				}(n, t, o) : n;
			});
		}
		window.matchMedia !== a && (window.matchMedia = a);
	}
}
function y() {
	o = null, a && i && window.matchMedia === a && (window.matchMedia = i);
}
function b() {
	try {
		window.dispatchEvent(new Event("afterprint"));
	} catch {}
}
function x(e, t) {
	let n = document.querySelector(e);
	return n ? Promise.resolve(n) : new Promise((n) => {
		let r = Date.now(), i = window.setInterval(() => {
			let a = document.querySelector(e);
			a ? (window.clearInterval(i), n(a)) : Date.now() - r >= t && (window.clearInterval(i), n(null));
		}, 10);
	});
}
async function S(e) {
	if (h() === "System") return !0;
	let t = Date.now();
	for (; Date.now() - t < e;) if (await new Promise((e) => window.setTimeout(e, 10)), h() === "System") return !0;
	return h() === "System";
}
async function C(e, t) {
	await new Promise((e) => window.setTimeout(e, 0)), document.querySelector(n) && (t ? e.click() : window.dispatchEvent(new KeyboardEvent("keydown", {
		key: "Escape",
		bubbles: !0
	})), await new Promise((e) => window.setTimeout(e, 0)), document.querySelector(n) && window.dispatchEvent(new KeyboardEvent("keydown", {
		key: "Escape",
		bubbles: !0
	})));
}
async function w() {
	if (!_()) return !0;
	if (typeof document > "u") return !1;
	let e = await x("[data-testid=\"stMainMenuButton\"]", 600);
	if (!e) return g("System"), !1;
	let r = document.createElement("style");
	r.textContent = `${n}{visibility:hidden !important;opacity:0 !important;pointer-events:none !important;}`, document.head.appendChild(r);
	let i = !1;
	try {
		let n = document.querySelector(t);
		if (!(n ||= (e.click(), i = !0, await x(t, 350)))) return g("System"), await C(e, i), !1;
		n.click();
		let r = await S(150);
		return await C(e, i), r;
	} finally {
		r.remove();
	}
}
// src/runtime.ts
var T = "stx-theme", E = "1.5.1", D = {
	storageKey: T,
	persist: !0
}, O = null;
function k(t) {
	(function(t) {
		let n = t === "system" ? "system" : e[t] ?? "light";
		if (typeof document > "u" || document.querySelector(".stApp") === null || !p() || (function() {
			let e = p();
			if (!e || f) return;
			let t = e("(prefers-color-scheme: dark)"), n = () => {
				o && window.setTimeout(() => {
					o && b();
				}, 0);
			};
			typeof t.addEventListener == "function" ? t.addEventListener("change", n) : t.addListener?.(n), f = n;
		}(), n === c && n === s && o === (n === "system" ? null : n) && !_())) return Promise.resolve();
		c = n;
		let r = ++l, i = async () => {
			if (r === l) {
				if (n === "system" ? y() : v(n), _()) {
					if (await (_() ? d ||= w().finally(() => {
						d = null;
					}) : Promise.resolve(!0)), r !== l) return;
					n === "system" ? y() : v(n);
				}
				b(), r === l && (s = n);
			}
		}, a = u.then(i, i);
		return u = a.catch(() => void 0), a;
	})(t ?? "light");
}
function A(e) {
	try {
		return e?.persist === !1 ? window.sessionStorage : window.localStorage;
	} catch {
		return null;
	}
}
function j(e, t) {
	try {
		return A(e)?.getItem(t) ?? null;
	} catch {
		return null;
	}
}
function M(e, t, n) {
	try {
		A(e)?.setItem(t, n);
	} catch {}
}
function N(e) {
	window.dispatchEvent(new CustomEvent("stx:theme-change", { detail: { theme: e } }));
}
var P = (e) => {
	window.stx && window.stx.version === E || (window.stx = {
		version: E,
		getTheme: () => {
			try {
				return A(D)?.getItem(D.storageKey) ?? null;
			} catch {
				return null;
			}
		},
		setTheme: (e, t) => {
			let n = String(e), r = n.trim().toLowerCase() === "system" ? "system" : n;
			O = r, M(D, D.storageKey, r), t?.force && M(D, `${D.storageKey}:setup`, r), N(r), k(r);
		}
	});
	let t = (e.data ?? {}) || {};
	D = {
		storageKey: t.storageKey || T,
		persist: t.persist !== !1
	};
	let n = D.storageKey, r = `${n}:setup`, i = typeof t.theme == "string" && t.theme ? t.theme : null;
	if (i) {
		let e = j(t, r);
		if (t.force || e !== i) M(t, r, i), M(t, n, i), O = i, N(i);
		else {
			let e = j(t, n);
			e ? (O = e, N(e)) : (M(t, n, i), O = i, N(i));
		}
	} else {
		let e = j(t, n);
		e ? (O = e, N(e)) : O = "light";
	}
	return k(O), () => void 0;
};
export { P as default };
