// \0rolldown/runtime.js
var o = Object.create, c = Object.defineProperty, ct = Object.getOwnPropertyDescriptor, ft = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, e = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), s = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (let i of ft(t)) !a.call(e, i) && i !== n && (r = ct(t, i), c(e, i, {
		get: r && r.get && !r.configurable ? r.get : () => t[i],
		enumerable: !r || r.enumerable
	}));
	return e;
}, t = (e, t, n) => (n = e == null ? {} : o(i(e)), s(t || !e || !e.__esModule || !a.call(e, "default") ? c(n, "default", {
	value: e,
	enumerable: !0
}) : n, e)), 
// node_modules/.pnpm/scheduler@0.28.0/node_modules/scheduler/cjs/scheduler.production.js
l = /* @__PURE__ */ e(((e) => {
	function t(e, t) {
		var n = e.length;
		for (e.push(t); 0 < n;) {
			var r = n - 1 >>> 1, a = e[r];
			if (0 < i(a, t)) e[r] = t, e[n] = a, n = r;
			else break;
		}
	}
	function n(e) {
		return e.length === 0 ? null : e[0];
	}
	function r(e) {
		if (e.length === 0) return null;
		var t = e[0], n = e.pop();
		if (n !== t) {
			e[0] = n;
			for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
				var s = 2 * (r + 1) - 1, c = e[s], l = s + 1, u = e[l];
				if (0 > i(c, n)) l < a && 0 > i(u, c) ? (e[r] = u, e[l] = n, r = l) : (e[r] = c, e[s] = n, r = s);
				else if (l < a && 0 > i(u, n)) e[r] = u, e[l] = n, r = l;
				else break;
			}
		}
		return t;
	}
	function i(e, t) {
		var n = e.sortIndex - t.sortIndex;
		return n === 0 ? e.id - t.id : n;
	}
	if (e.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
		var a = performance;
		e.unstable_now = function() {
			return a.now();
		};
	} else {
		var o = Date, s = o.now();
		e.unstable_now = function() {
			return o.now() - s;
		};
	}
	var c = [], l = [], u = 1, d = null, f = 3, p = !1, m = !1, h = !1, g = !1, _ = typeof setTimeout == "function" ? setTimeout : null, v = typeof clearTimeout == "function" ? clearTimeout : null, y = typeof setImmediate < "u" ? setImmediate : null;
	function b(e) {
		for (var i = n(l); i !== null;) {
			if (i.callback === null) r(l);
			else if (i.startTime <= e) r(l), i.sortIndex = i.expirationTime, t(c, i);
			else break;
			i = n(l);
		}
	}
	function x(e) {
		if (h = !1, b(e), !m) {
			if (n(c) !== null) m = !0, S || (S = !0, O());
			else {
				var t = n(l);
				t !== null && A(x, t.startTime - e);
			}
		}
	}
	var S = !1, C = -1, w = 5, T = -1;
	function E() {
		return g ? !0 : !(e.unstable_now() - T < w);
	}
	function D() {
		if (g = !1, S) {
			var t = e.unstable_now();
			T = t;
			var i = !0;
			try {
				e: {
					m = !1, h && (h = !1, v(C), C = -1), p = !0;
					var a = f;
					try {
						t: {
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && E());) {
								var o = d.callback;
								if (typeof o == "function") {
									d.callback = null, f = d.priorityLevel;
									var s = o(d.expirationTime <= t);
									if (t = e.unstable_now(), typeof s == "function") {
										d.callback = s, b(t), i = !0;
										break t;
									}
									d === n(c) && r(c), b(t);
								} else r(c);
								d = n(c);
							}
							if (d !== null) i = !0;
							else {
								var u = n(l);
								u !== null && A(x, u.startTime - t), i = !1;
							}
						}
						break e;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? O() : S = !1;
			}
		}
	}
	var O;
	if (typeof y == "function") O = function() {
		y(D);
	};
	else if (typeof MessageChannel < "u") {
		var k = new MessageChannel(), ee = k.port2;
		k.port1.onmessage = D, O = function() {
			ee.postMessage(null);
		};
	} else O = function() {
		_(D, 0);
	};
	function A(t, n) {
		C = _(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : w = 0 < e ? Math.floor(1e3 / e) : 5;
	}, e.unstable_getCurrentPriorityLevel = function() {
		return f;
	}, e.unstable_next = function(e) {
		switch (f) {
			case 1:
			case 2:
			case 3:
				var t = 3;
				break;
			default: t = f;
		}
		var n = f;
		f = t;
		try {
			return e();
		} finally {
			f = n;
		}
	}, e.unstable_requestPaint = function() {
		g = !0;
	}, e.unstable_runWithPriority = function(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: e = 3;
		}
		var n = f;
		f = e;
		try {
			return t();
		} finally {
			f = n;
		}
	}, e.unstable_scheduleCallback = function(r, i, a) {
		var o = e.unstable_now();
		switch (typeof a == "object" && a ? (a = a.delay, a = typeof a == "number" && 0 < a ? o + a : o) : a = o, r) {
			case 1:
				var s = -1;
				break;
			case 2:
				s = 250;
				break;
			case 5:
				s = 0x3fffffff;
				break;
			case 4:
				s = 1e4;
				break;
			default: s = 5e3;
		}
		return s = a + s, r = {
			id: u++,
			callback: i,
			priorityLevel: r,
			startTime: a,
			expirationTime: s,
			sortIndex: -1
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(C), C = -1) : h = !0, A(x, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, S || (S = !0, O()))), r;
	}, e.unstable_shouldYield = E, e.unstable_wrapCallback = function(e) {
		var t = f;
		return function() {
			var n = f;
			f = t;
			try {
				return e.apply(this, arguments);
			} finally {
				f = n;
			}
		};
	};
})), 
// node_modules/.pnpm/scheduler@0.28.0/node_modules/scheduler/index.js
u = /* @__PURE__ */ e(((e, t) => {
	t.exports = l();
})), 
// node_modules/.pnpm/react@19.3.1/node_modules/react/cjs/react.production.js
d = /* @__PURE__ */ e(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), i = Symbol.for("react.strict_mode"), a = Symbol.for("react.profiler"), o = Symbol.for("react.consumer"), s = Symbol.for("react.context"), c = Symbol.for("react.forward_ref"), l = Symbol.for("react.suspense"), u = Symbol.for("react.memo"), d = Symbol.for("react.lazy"), f = Symbol.for("react.activity"), p = Symbol.for("react.view_transition"), m = Symbol.iterator, h = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, g = Object.assign, _ = {};
	function v(e, t, n) {
		this.props = e, this.context = t, this.refs = _, this.updater = n || h;
	}
	function y() {}
	v.prototype.isReactComponent = {}, v.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, v.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	}, y.prototype = v.prototype;
	function b(e, t, n) {
		this.props = e, this.context = t, this.refs = _, this.updater = n || h;
	}
	var x = b.prototype = new y();
	x.constructor = b, g(x, v.prototype), x.isPureReactComponent = !0;
	var S = Array.isArray;
	function C() {}
	var w = {
		H: null,
		A: null,
		T: null,
		S: null
	}, T = Object.prototype.hasOwnProperty;
	function E(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function D(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	var O = /\/+/g;
	function k(e, t) {
		return typeof e == "object" && e && e.key != null ? function(e) {
			var t = {
				"=": "=0",
				":": "=2"
			};
			return "$" + e.replace(/[=:]/g, function(e) {
				return t[e];
			});
		}("" + e.key) : t.toString(36);
	}
	function ee(e, r, i, a, o) {
		var s = typeof e;
		(s === "undefined" || s === "boolean") && (e = null);
		var c = !1;
		if (e === null) c = !0;
		else switch (s) {
			case "bigint":
			case "string":
			case "number":
				c = !0;
				break;
			case "object": switch (e.$$typeof) {
				case t:
				case n:
					c = !0;
					break;
				case d: return c = e._init, ee(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + k(e, 0) : a, S(o) ? (i = "", c != null && (i = c.replace(O, "$&/") + "/"), ee(o, r, i, "", function(e) {
			return e;
		})) : o != null && (D(o) && (o = function(e, t) {
			return E(e.type, t, e.props);
		}(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(O, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (S(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + k(a, u), c += ee(a, r, i, s, o);
		else if (typeof (u = function(e) {
			return typeof e != "object" || !e ? null : typeof (e = m && e[m] || e["@@iterator"]) == "function" ? e : null;
		}(e)) == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + k(a, u++), c += ee(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return ee(function(e) {
				switch (e.status) {
					case "fulfilled": return e.value;
					case "rejected": throw e.reason;
					default: switch (typeof e.status == "string" ? e.then(C, C) : (e.status = "pending", e.then(function(t) {
						e.status === "pending" && (e.status = "fulfilled", e.value = t);
					}, function(t) {
						e.status === "pending" && (e.status = "rejected", e.reason = t);
					})), e.status) {
						case "fulfilled": return e.value;
						case "rejected": throw e.reason;
					}
				}
				throw e;
			}(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function A(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return ee(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function j(e) {
		if (e._status === -1) {
			var t = (0, e._result)();
			t.then(function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 1, e._result = n, t.status === void 0 && (t.status = "fulfilled", t.value = n));
			}, function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 2, e._result = n, t.status === void 0 && (t.status = "rejected", t.reason = n));
			}), e._status === -1 && (e._status = 0, e._result = t);
		}
		if (e._status === 1) return e._result.default;
		throw e._result;
	}
	var M = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	};
	function te(e) {
		var t = w.T, n = {};
		n.types = t === null ? null : t.types, w.T = n;
		try {
			var r = e(), i = w.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(C, M);
		} catch (e) {
			M(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), w.T = t;
		}
	}
	function ne(e) {
		var t = w.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else te(ne.bind(null, e));
	}
	var N = {
		map: A,
		forEach: function(e, t, n) {
			A(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return A(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return A(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!D(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = N, e.Component = v, e.Fragment = r, e.Profiler = a, e.PureComponent = b, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = w, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return w.H.useMemoCache(e);
		}
	}, e.addTransitionType = ne, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = g({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !T.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return E(e.type, i, r);
	}, e.createContext = function(e) {
		return e = {
			$$typeof: s,
			_currentValue: e,
			_currentValue2: e,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		}, e.Provider = e, e.Consumer = {
			$$typeof: o,
			_context: e
		}, e;
	}, e.createElement = function(e, t, n) {
		var r, i = {}, a = null;
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) T.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps) i[r] === void 0 && (i[r] = o[r]);
		return E(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = D, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: j
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = te, e.unstable_useCacheRefresh = function() {
		return w.H.useCacheRefresh();
	}, e.use = function(e) {
		return w.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return w.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return w.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return w.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return w.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return w.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return w.H.useEffectEvent(e);
	}, e.useId = function() {
		return w.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return w.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return w.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return w.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return w.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return w.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return w.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return w.H.useRef(e);
	}, e.useState = function(e) {
		return w.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return w.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return w.H.useTransition();
	}, e.version = "19.3.1";
})), 
// node_modules/.pnpm/react@19.3.1/node_modules/react/index.js
f = /* @__PURE__ */ e(((e, t) => {
	t.exports = d();
})), 
// node_modules/.pnpm/react-dom@19.3.1_react@19.3.1/node_modules/react-dom/cjs/react-dom.production.js
p = /* @__PURE__ */ e(((e) => {
	var t = f();
	function n(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function r() {}
	var i = {
		d: {
			f: r,
			r: function() {
				throw Error(n(522));
			},
			D: r,
			C: r,
			L: r,
			m: r,
			X: r,
			S: r,
			M: r
		},
		p: 0,
		findDOMNode: null
	}, a = Symbol.for("react.portal"), o = Symbol.for("react.recoverable"), s = Symbol.for("react.optimistic_key"), c = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function l(e, t) {
		if (e === "font") return "";
		if (typeof t == "string") return t === "use-credentials" ? t : "";
	}
	e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i, e.browser = function(e) {
		return {
			$$typeof: o,
			_reason: e
		};
	}, e.createPortal = function(e, t) {
		var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
		if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(n(299));
		return function(e, t, n) {
			var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
			return {
				$$typeof: a,
				key: r == null ? null : r === s ? s : "" + r,
				children: e,
				containerInfo: t,
				implementation: n
			};
		}(e, t, null, r);
	}, e.flushSync = function(e) {
		var t = c.T, n = i.p;
		try {
			if (c.T = null, i.p = 2, e) return e();
		} finally {
			c.T = t, i.p = n, i.d.f();
		}
	}, e.preconnect = function(e, t) {
		typeof e == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, i.d.C(e, t));
	}, e.prefetchDNS = function(e) {
		typeof e == "string" && i.d.D(e);
	}, e.preinit = function(e, t) {
		if (typeof e == "string" && t && typeof t.as == "string") {
			var n = t.as, r = l(n, t.crossOrigin), a = typeof t.integrity == "string" ? t.integrity : void 0, o = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
			n === "style" ? i.d.S(e, typeof t.precedence == "string" ? t.precedence : void 0, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o
			}) : n === "script" && i.d.X(e, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0
			});
		}
	}, e.preinitModule = function(e, t) {
		if (typeof e == "string") {
			if (typeof t == "object" && t) {
				if (t.as == null || t.as === "script") {
					var n = l(t.as, t.crossOrigin);
					i.d.M(e, {
						crossOrigin: n,
						integrity: typeof t.integrity == "string" ? t.integrity : void 0,
						nonce: typeof t.nonce == "string" ? t.nonce : void 0,
						fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
					});
				}
			} else t ?? i.d.M(e);
		}
	}, e.preload = function(e, t) {
		if (typeof e == "string" && typeof t == "object" && t && typeof t.as == "string") {
			var n = t.as, r = l(n, t.crossOrigin);
			i.d.L(e, n, {
				crossOrigin: r,
				integrity: typeof t.integrity == "string" ? t.integrity : void 0,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0,
				type: typeof t.type == "string" ? t.type : void 0,
				fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0,
				referrerPolicy: typeof t.referrerPolicy == "string" ? t.referrerPolicy : void 0,
				imageSrcSet: typeof t.imageSrcSet == "string" ? t.imageSrcSet : void 0,
				imageSizes: typeof t.imageSizes == "string" ? t.imageSizes : void 0,
				media: typeof t.media == "string" ? t.media : void 0
			});
		}
	}, e.preloadModule = function(e, t) {
		if (typeof e == "string") {
			if (t) {
				var n = l(t.as, t.crossOrigin);
				i.d.m(e, {
					as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0,
					crossOrigin: n,
					integrity: typeof t.integrity == "string" ? t.integrity : void 0,
					nonce: typeof t.nonce == "string" ? t.nonce : void 0,
					fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
				});
			} else i.d.m(e);
		}
	}, e.requestFormReset = function(e) {
		i.d.r(e);
	}, e.unstable_batchedUpdates = function(e, t) {
		return e(t);
	}, e.useFormState = function(e, t, n) {
		return c.H.useFormState(e, t, n);
	}, e.useFormStatus = function() {
		return c.H.useHostTransitionStatus();
	}, e.version = "19.3.1";
})), 
// node_modules/.pnpm/react-dom@19.3.1_react@19.3.1/node_modules/react-dom/index.js
m = /* @__PURE__ */ e(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = p();
})), 
// node_modules/.pnpm/react-dom@19.3.1_react@19.3.1/node_modules/react-dom/cjs/react-dom-client.production.js
h = /* @__PURE__ */ e(((e) => {
	var t = u(), n = f(), r = m();
	function i(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function a(e) {
		for (var t = e, n = t; n && !n.alternate;) (t = n).flags & 4098 && (e = t.return), n = t.return;
		for (; t.return;) t = t.return;
		return t.tag === 3 ? e : null;
	}
	function o(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate) !== null && (t = e.memoizedState), t !== null) return t.dehydrated;
		}
		return null;
	}
	function s(e) {
		if (e.tag === 31) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate) !== null && (t = e.memoizedState), t !== null) return t.dehydrated;
		}
		return null;
	}
	function c(e) {
		if (a(e) !== e) throw Error(i(188));
	}
	function l(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if ((t = l(e)) !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function d(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && d(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function p(e) {
		for (e = e.return; e !== null;) {
			if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
			e = e.return;
		}
		return null;
	}
	function h(e) {
		var t = !1;
		for (e = e.return; e !== null && (e.tag === 4 && (t = !0), e.tag !== 3 && e.tag !== 5 && e.tag !== 27);) e = e.return;
		return t;
	}
	function g(e) {
		var t = [null, null], n = p(e);
		return n === null || _(t, e, n.child, { foundSelf: !1 }), t;
	}
	function _(e, t, n, r) {
		for (; n !== null;) {
			if (n === t) r.foundSelf = !0;
			else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
				if (r.foundSelf) return e[1] = n, !0;
				e[0] = n;
			} else if ((n.tag !== 22 || n.memoizedState === null) && _(e, t, n.child, r)) return !0;
			n = n.sibling;
		}
		return !1;
	}
	function v(e) {
		switch (e.tag) {
			case 5:
			case 27:
			case 6: return e.stateNode;
			case 3: return e.stateNode.containerInfo;
			default: throw Error(i(559));
		}
	}
	var y = null, b = null;
	function x(e, t, n) {
		return e === n || e === t && (y = e, !0);
	}
	function S(e, t, n) {
		return e === n ? (b = e, !1) : e === t && (b !== null && (y = e), !0);
	}
	function C(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function w(e, t, n) {
		for (var r = 0, i = e; i; i = n(i)) r++;
		i = 0;
		for (var a = t; a; a = n(a)) i++;
		for (; 0 < r - i;) e = n(e), r--;
		for (; 0 < i - r;) t = n(t), i--;
		for (; r--;) {
			if (e === t || t !== null && e === t.alternate) return e;
			e = n(e), t = n(t);
		}
		return null;
	}
	var T = Object.assign, E = Symbol.for("react.element"), D = Symbol.for("react.transitional.element"), O = Symbol.for("react.portal"), k = Symbol.for("react.fragment"), ee = Symbol.for("react.strict_mode"), A = Symbol.for("react.profiler"), j = Symbol.for("react.consumer"), M = Symbol.for("react.context"), te = Symbol.for("react.forward_ref"), ne = Symbol.for("react.suspense"), N = Symbol.for("react.suspense_list"), re = Symbol.for("react.memo"), ie = Symbol.for("react.lazy"), ae = Symbol.for("react.activity"), oe = Symbol.for("react.legacy_hidden"), se = Symbol.for("react.memo_cache_sentinel"), ce = Symbol.for("react.view_transition"), le = Symbol.for("react.recoverable"), ue = Symbol.iterator;
	function de(e) {
		return typeof e != "object" || !e ? null : typeof (e = ue && e[ue] || e["@@iterator"]) == "function" ? e : null;
	}
	var fe = Symbol.for("react.client.reference");
	function pe(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === fe ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case k: return "Fragment";
			case A: return "Profiler";
			case ee: return "StrictMode";
			case ne: return "Suspense";
			case N: return "SuspenseList";
			case ae: return "Activity";
			case ce: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case O: return "Portal";
			case M: return e.displayName || "Context";
			case j: return (e._context.displayName || "Context") + ".Consumer";
			case te:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "") === "" ? "ForwardRef" : "ForwardRef(" + e + ")";
			case re: return (t = e.displayName || null) === null ? pe(e.type) || "Memo" : t;
			case ie:
				t = e._payload, e = e._init;
				try {
					return pe(e(t));
				} catch {}
		}
		return null;
	}
	var me = Array.isArray, P = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, F = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, he = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, ge = [], _e = -1;
	function ve(e) {
		return { current: e };
	}
	function ye(e) {
		0 > _e || (e.current = ge[_e], ge[_e] = null, _e--);
	}
	function be(e, t) {
		_e++, ge[_e] = e.current, e.current = t;
	}
	var xe = ve(null), Se = ve(null), Ce = ve(null), we = ve(null);
	function Te(e, t) {
		switch (be(Ce, t), be(Se, e), be(xe, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? C6(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = C6(t), e = w6(t, e);
			else switch (e) {
				case "svg":
					e = 1;
					break;
				case "math":
					e = 2;
					break;
				default: e = 0;
			}
		}
		ye(xe), be(xe, e);
	}
	function Ee() {
		ye(xe), ye(Se), ye(Ce);
	}
	function et(e) {
		var t = e.memoizedState;
		t !== null && (r5._currentValue = t.memoizedState, be(we, e)), t = xe.current;
		var n = w6(t, e.type);
		t !== n && (be(Se, e), be(xe, n));
	}
	function tt(e) {
		Se.current === e && (ye(xe), ye(Se)), we.current === e && (ye(we), r5._currentValue = he);
	}
	var nt, rt;
	function it(e) {
		if (nt === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			nt = t && t[1] || "", rt = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + nt + e + rt;
	}
	var at = !1;
	function ot(e, t) {
		if (!e || at) return "";
		at = !0;
		var n = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var r = { DetermineComponentFrameRoot: function() {
				try {
					if (t) {
						var n = function() {
							throw Error();
						};
						if (Object.defineProperty(n.prototype, "props", { set: function() {
							throw Error();
						} }), typeof Reflect == "object" && Reflect.construct) {
							try {
								Reflect.construct(n, []);
							} catch (e) {
								var r = e;
							}
							Reflect.construct(e, [], n);
						} else {
							try {
								n.call();
							} catch (e) {
								r = e;
							}
							n = !1;
							try {
								var i = Object.getOwnPropertyDescriptor(e.prototype, "props");
								Object.defineProperty(e.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								}), n = !0, new e();
							} finally {
								n && (i === void 0 ? delete e.prototype.props : Object.defineProperty(e.prototype, "props", i));
							}
						}
					} else {
						try {
							throw Error();
						} catch (e) {
							r = e;
						}
						(n = e()) && typeof n.catch == "function" && n.catch(function() {});
					}
				} catch (e) {
					if (e && r && typeof e.stack == "string") return [e.stack, r.stack];
				}
				return [null, null];
			} };
			r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, "name");
			i && i.configurable && Object.defineProperty(r.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var a = r.DetermineComponentFrameRoot(), o = a[0], s = a[1];
			if (o && s) {
				var c = o.split("\n"), l = s.split("\n");
				for (i = r = 0; r < c.length && !c[r].includes("DetermineComponentFrameRoot");) r++;
				for (; i < l.length && !l[i].includes("DetermineComponentFrameRoot");) i++;
				if (r === c.length || i === l.length) for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
				for (; 1 <= r && 0 <= i; r--, i--) if (c[r] !== l[i]) {
					if (r !== 1 || i !== 1) do
						if (r--, i--, 0 > i || c[r] !== l[i]) {
							var u = "\n" + c[r].replace(" at new ", " at ");
							return e.displayName && u.includes("<anonymous>") && (u = u.replace("<anonymous>", e.displayName)), u;
						}
					while (1 <= r && 0 <= i);
					break;
				}
			}
		} finally {
			at = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? it(n) : "";
	}
	function st(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return it(e.type);
			case 16: return it("Lazy");
			case 13: return e.child !== t && t !== null ? it("Suspense Fallback") : it("Suspense");
			case 19: return it("SuspenseList");
			case 0:
			case 15: return ot(e.type, !1);
			case 11: return ot(e.type.render, !1);
			case 1: return ot(e.type, !0);
			case 31: return it("Activity");
			case 30: return it("ViewTransition");
			default: return "";
		}
	}
	function ct(e) {
		try {
			var t = "", n = null;
			do
				t += st(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var lt = Object.prototype.hasOwnProperty, ut = t.unstable_scheduleCallback, I = t.unstable_cancelCallback, dt = t.unstable_shouldYield, ft = t.unstable_requestPaint, pt = t.unstable_now, mt = t.unstable_getCurrentPriorityLevel, ht = t.unstable_ImmediatePriority, gt = t.unstable_UserBlockingPriority, _t = t.unstable_NormalPriority, vt = t.unstable_LowPriority, yt = t.unstable_IdlePriority, bt = t.log, xt = t.unstable_setDisableYieldValue, St = null, Ct = null;
	function wt(e) {
		if (typeof bt == "function" && xt(e), Ct && typeof Ct.setStrictMode == "function") try {
			Ct.setStrictMode(St, e);
		} catch {}
	}
	var Tt = Math.clz32 ? Math.clz32 : function(e) {
		return (e >>>= 0) == 0 ? 32 : 31 - (Et(e) / en | 0) | 0;
	}, Et = Math.log, en = Math.LN2, tn = 256, nn = 262144, rn = 4194304;
	function an(e) {
		var t = e & 42;
		if (t !== 0) return t;
		switch (e & -e) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return e & -e;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return e & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return e & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return e;
		}
	}
	function on(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a) === 0 ? o === 0 ? n || (n = r & ~e) !== 0 && (i = an(n)) : i = an(o) : i = an(s) : (r = s & ~a) === 0 ? (o &= s) === 0 ? n || (n = s & ~e) !== 0 && (i = an(n)) : i = an(o) : i = an(r), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function sn(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function cn(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - Tt(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function L(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return t + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return t + 5e3;
			default: return -1;
		}
	}
	function ln() {
		var e = rn;
		return !((rn <<= 1) & 62914560) && (rn = 4194304), e;
	}
	function un(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function dn(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function fn(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - Tt(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function pn(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - Tt(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function mn(e, t) {
		var n = t & -t;
		return ((n = n & 42 ? 1 : hn(n)) & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function hn(e) {
		switch (e) {
			case 2:
				e = 1;
				break;
			case 8:
				e = 4;
				break;
			case 32:
				e = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				e = 128;
				break;
			case 268435456:
				e = 0x8000000;
				break;
			default: e = 0;
		}
		return e;
	}
	function gn(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function _n() {
		var e = F.p;
		return e === 0 ? (e = window.event) === void 0 ? 32 : _5(e.type) : e;
	}
	function vn(e, t) {
		var n = F.p;
		try {
			return F.p = e, t();
		} finally {
			F.p = n;
		}
	}
	var yn = Math.random().toString(36).slice(2), bn = "__reactFiber$" + yn, xn = "__reactProps$" + yn, Sn = "__reactContainer$" + yn, Cn = "__reactEvents$" + yn, wn = "__reactListeners$" + yn, Tn = "__reactHandles$" + yn, En = "__reactResources$" + yn, er = "__reactMarker$" + yn, tr = "__reactLoad$" + yn;
	function nr(e) {
		delete e[bn], delete e[xn], delete e[wn], delete e[Tn];
	}
	function rr(e) {
		var t;
		if (t = e[bn]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[Sn] || n[bn]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = x8(e); e !== null;) {
					if (n = e[bn]) return n;
					e = x8(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function ir(e) {
		if (e = e[bn] || e[Sn]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function ar(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function or(e) {
		var t = e[En];
		return t ||= e[En] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		};
	}
	function sr(e) {
		e[er] = !0;
	}
	function R(e) {
		e[tr] = void 0;
	}
	var cr = /* @__PURE__ */ new Set(), lr = {};
	function ur(e, t) {
		dr(e, t), dr(e + "Capture", t);
	}
	function dr(e, t) {
		for (lr[e] = t, e = 0; e < t.length; e++) cr.add(t[e]);
	}
	var fr = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), pr = {}, mr = {}, hr = !1;
	function gr() {
		var e = hr;
		return hr = !1, e;
	}
	function _r(e, t, n) {
		if (lt.call(mr, t) || !lt.call(pr, t) && (fr.test(t) ? mr[t] = !0 : (pr[t] = !0, 0))) {
			if (n === null) e.removeAttribute(t);
			else {
				switch (typeof n) {
					case "undefined":
					case "function":
					case "symbol":
						e.removeAttribute(t);
						return;
					case "boolean":
						var r = t.toLowerCase().slice(0, 5);
						if (r !== "data-" && r !== "aria-") {
							e.removeAttribute(t);
							return;
						}
				}
				e.setAttribute(t, n);
			}
		}
	}
	function vr(e, t, n) {
		if (n === null) e.removeAttribute(t);
		else {
			switch (typeof n) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(t);
					return;
			}
			e.setAttribute(t, n);
		}
	}
	function yr(e, t, n, r) {
		if (r === null) e.removeAttribute(n);
		else {
			switch (typeof r) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(n);
					return;
			}
			e.setAttributeNS(t, n, r);
		}
	}
	function br(e) {
		switch (typeof e) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined":
			case "object": return e;
			default: return "";
		}
	}
	function xr(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function Sr(e) {
		if (!e._valueTracker) {
			var t = xr(e) ? "checked" : "value";
			e._valueTracker = function(e, t, n) {
				var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
				if (!e.hasOwnProperty(t) && r !== void 0 && typeof r.get == "function" && typeof r.set == "function") {
					var i = r.get, a = r.set;
					return Object.defineProperty(e, t, {
						configurable: !0,
						get: function() {
							return i.call(this);
						},
						set: function(e) {
							n = "" + e, a.call(this, e);
						}
					}), Object.defineProperty(e, t, { enumerable: r.enumerable }), {
						getValue: function() {
							return n;
						},
						setValue: function(e) {
							n = "" + e;
						},
						stopTracking: function() {
							e._valueTracker = null, delete e[t];
						}
					};
				}
			}(e, t, "" + e[t]);
		}
	}
	function Cr(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = xr(e) ? e.checked ? "true" : "false" : e.value), (e = r) !== n && (t.setValue(e), !0);
	}
	var wr = /[\n"\\]/g;
	function Tr(e) {
		return e.replace(wr, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function Er(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + br(t)) : e.value !== "" + br(t) && (e.value = "" + br(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : ti(e, br(n)) : o === "number" && e.value == t ? ti(e, br(e.value)) : ti(e, br(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + br(s) : e.removeAttribute("name");
	}
	function ei(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				Sr(e);
				return;
			}
			n = n == null ? "" : "" + br(n), t = t == null ? n : "" + br(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), Sr(e);
	}
	function ti(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function ni(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + br(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function ri(e, t, n) {
		t != null && ((t = "" + br(t)) !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + br(n);
	}
	function ii(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (me(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			t = n ??= "";
		}
		n = br(t), e.defaultValue = n, (r = e.textContent) === n && r !== "" && r !== null && (e.value = r), Sr(e);
	}
	function ai(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var oi = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function si(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || oi.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function ci(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", hr = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (si(e, a, r), hr = !0);
		} else for (var o in t) t.hasOwnProperty(o) && si(e, o, t[o]);
	}
	function li(e) {
		if (e.indexOf("-") === -1) return !1;
		switch (e) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var ui = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), di = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function fi(e) {
		return di.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function pi() {}
	var mi = null;
	function hi(e) {
		return (e = e.target || e.srcElement || window).correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var gi = null, _i = null;
	function vi(e) {
		var t = ir(e);
		if (t && (e = t.stateNode)) {
			var n = e[xn] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (Er(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + Tr("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[xn] || null;
								if (!a) throw Error(i(90));
								Er(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) (r = n[t]).form === e.form && Cr(r);
					}
					break;
				case "textarea":
					ri(e, n.value, n.defaultValue);
					break;
				case "select": (t = n.value) != null && ni(e, !!n.multiple, t, !1);
			}
		}
	}
	var yi = !1;
	function bi(e, t, n) {
		if (yi) return e(t, n);
		yi = !0;
		try {
			return e(t);
		} finally {
			if (yi = !1, (gi !== null || _i !== null) && (i4(), gi && (t = gi, e = _i, _i = gi = null, vi(t), e))) for (t = 0; t < e.length; t++) vi(e[t]);
		}
	}
	function xi(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[xn] || null;
		if (r === null) return null;
		switch (n = r[t], t) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(r = !r.disabled) || (e = e.type, r = e !== "button" && e !== "input" && e !== "select" && e !== "textarea"), e = !r;
				break;
			default: e = !1;
		}
		if (e) return null;
		if (n && typeof n != "function") throw Error(i(231, t, typeof n));
		return n;
	}
	var Si = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, Ci = !1;
	if (Si) try {
		var wi = {};
		Object.defineProperty(wi, "passive", { get: function() {
			Ci = !0;
		} }), window.addEventListener("test", wi, wi), window.removeEventListener("test", wi, wi);
	} catch {
		Ci = !1;
	}
	var Ti = null, Ei = null, ea = null;
	function ta() {
		if (ea) return ea;
		var e, t = Ei, n = t.length, r, i = "value" in Ti ? Ti.value : Ti.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return ea = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function na(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode) === 0 && t === 13 && (e = 13) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function ra() {
		return !0;
	}
	function ia() {
		return !1;
	}
	function aa(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? ra : ia, this.isPropagationStopped = ia, this;
		}
		return T(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = ra);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = ra);
			},
			persist: function() {},
			isPersistent: ra
		}), t;
	}
	var oa = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, sa = aa(oa), ca = T({}, oa, {
		view: 0,
		detail: 0
	}), la = aa(ca), ua, da, fa, pa = T({}, ca, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: wa,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== fa && (fa && e.type === "mousemove" ? (ua = e.screenX - fa.screenX, da = e.screenY - fa.screenY) : da = ua = 0, fa = e), ua);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : da;
		}
	}), ma = aa(pa), ha = aa(T({}, pa, { dataTransfer: 0 })), ga = aa(T({}, ca, { relatedTarget: 0 })), _a = aa(T({}, oa, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), va = aa(T({}, oa, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), ya = aa(T({}, oa, { data: 0 })), ba = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	}, xa = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	}, Sa = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function Ca(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = Sa[e]) ? !!t[e] : !1;
	}
	function wa() {
		return Ca;
	}
	var Ta = aa(T({}, ca, {
		key: function(e) {
			if (e.key) {
				var t = ba[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = na(e)) === 13 ? "Enter" : String.fromCharCode(e) : e.type === "keydown" || e.type === "keyup" ? xa[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: wa,
		charCode: function(e) {
			return e.type === "keypress" ? na(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? na(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), Ea = aa(T({}, pa, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), eo = aa(T({}, oa, { submitter: 0 })), to = aa(T({}, ca, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: wa
	})), no = aa(T({}, oa, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), ro = aa(T({}, pa, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), io = aa(T({}, oa, {
		newState: 0,
		oldState: 0,
		source: 0
	})), ao = [
		9,
		13,
		27,
		32
	], oo = Si && "CompositionEvent" in window, so = null;
	Si && "documentMode" in document && (so = document.documentMode);
	var co = Si && "TextEvent" in window && !so, lo = Si && (!oo || so && 8 < so && 11 >= so), uo = " ", fo = !1;
	function po(e, t) {
		switch (e) {
			case "keyup": return ao.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function mo(e) {
		return typeof (e = e.detail) == "object" && "data" in e ? e.data : null;
	}
	var ho = !1, go = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function _o(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!go[e.type] : t === "textarea";
	}
	function vo(e, t, n, r) {
		gi ? _i ? _i.push(r) : _i = [r] : gi = r, t = c6(t, "onChange"), 0 < t.length && (n = new sa("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var yo = null, bo = null;
	function xo(e) {
		t6(e, 0);
	}
	function So(e) {
		if (Cr(ar(e))) return e;
	}
	function Co(e, t) {
		if (e === "change") return t;
	}
	var wo = !1;
	if (Si) {
		var To;
		if (Si) {
			var Eo = "oninput" in document;
			if (!Eo) {
				var es = document.createElement("div");
				es.setAttribute("oninput", "return;"), Eo = typeof es.oninput == "function";
			}
			To = Eo;
		} else To = !1;
		wo = To && (!document.documentMode || 9 < document.documentMode);
	}
	function ts() {
		yo && (yo.detachEvent("onpropertychange", ns), bo = yo = null);
	}
	function ns(e) {
		if (e.propertyName === "value" && So(bo)) {
			var t = [];
			vo(t, bo, e, hi(e)), bi(xo, t);
		}
	}
	function rs(e, t, n) {
		e === "focusin" ? (ts(), yo = t, bo = n, yo.attachEvent("onpropertychange", ns)) : e === "focusout" && ts();
	}
	function is(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return So(bo);
	}
	function as(e, t) {
		if (e === "click") return So(t);
	}
	function os(e, t) {
		if (e === "input" || e === "change") return So(t);
	}
	var z = typeof Object.is == "function" ? Object.is : function(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	};
	function ss(e, t) {
		if (z(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!lt.call(t, i) || !z(e[i], t[i])) return !1;
		}
		return !0;
	}
	function cs(e) {
		if ((e ||= typeof document < "u" ? document : void 0) === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function ls(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function us(e, t) {
		var n = ls(e);
		e = 0;
		for (var r; n;) {
			if (n.nodeType === 3) {
				if (r = e + n.textContent.length, e <= t && r >= t) return {
					node: n,
					offset: t - e
				};
				e = r;
			}
			e: {
				for (; n;) {
					if (n.nextSibling) {
						n = n.nextSibling;
						break e;
					}
					n = n.parentNode;
				}
				n = void 0;
			}
			n = ls(n);
		}
	}
	function ds(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? ds(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function fs(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = cs(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = cs(e.document);
		}
		return t;
	}
	function ps(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var ms = Si && "documentMode" in document && 11 >= document.documentMode, hs = null, gs = null, _s = null, vs = !1;
	function ys(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		vs || hs == null || hs !== cs(r) || (r = hs, "selectionStart" in r && ps(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), _s && ss(_s, r) || (_s = r, r = c6(gs, "onSelect"), 0 < r.length && (t = new sa("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = hs)));
	}
	function bs(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var xs = {
		animationend: bs("Animation", "AnimationEnd"),
		animationiteration: bs("Animation", "AnimationIteration"),
		animationstart: bs("Animation", "AnimationStart"),
		transitionrun: bs("Transition", "TransitionRun"),
		transitionstart: bs("Transition", "TransitionStart"),
		transitioncancel: bs("Transition", "TransitionCancel"),
		transitionend: bs("Transition", "TransitionEnd")
	}, Ss = {}, Cs = {};
	Si && (Cs = document.createElement("div").style, "AnimationEvent" in window || (delete xs.animationend.animation, delete xs.animationiteration.animation, delete xs.animationstart.animation), "TransitionEvent" in window || delete xs.transitionend.transition);
	function ws(e) {
		if (Ss[e]) return Ss[e];
		if (!xs[e]) return e;
		var t = xs[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in Cs) return Ss[e] = t[n];
		return e;
	}
	var Ts = ws("animationend"), Es = ws("animationiteration"), ec = ws("animationstart"), tc = ws("transitionrun"), nc = ws("transitionstart"), rc = ws("transitioncancel"), ic = ws("transitionend"), ac = /* @__PURE__ */ new Map(), oc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	oc.push("scrollEnd");
	function sc(e, t) {
		ac.set(e, t), ur(t, [e]);
	}
	var cc = 0;
	function lc(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = f2.identifierPrefix;
		var n = cc++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function uc(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = b2;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function dc(e, t) {
		return e = uc(e), (t = uc(t)) == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var fc = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	}, pc = [], mc = 0, hc = 0;
	function gc() {
		for (var e = mc, t = hc = mc = 0; t < e;) {
			var n = pc[t];
			pc[t++] = null;
			var r = pc[t];
			pc[t++] = null;
			var i = pc[t];
			pc[t++] = null;
			var a = pc[t];
			if (pc[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && bc(n, i, a);
		}
	}
	function _c(e, t, n, r) {
		pc[mc++] = e, pc[mc++] = t, pc[mc++] = n, pc[mc++] = r, hc |= r, e.lanes |= r, (e = e.alternate) !== null && (e.lanes |= r);
	}
	function vc(e, t, n, r) {
		return _c(e, t, n, r), xc(e);
	}
	function yc(e, t) {
		return _c(e, null, null, t), xc(e);
	}
	function bc(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, (r = a.alternate) !== null && (r.childLanes |= n), a.tag === 22 && ((e = a.stateNode) === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - Tt(n), e = a.hiddenUpdates, (r = e[i]) === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function xc(e) {
		if (50 < x2) throw x2 = 0, S2 = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var Sc = {};
	function Cc(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function wc(e, t, n, r) {
		return new Cc(e, t, n, r);
	}
	function Tc(e) {
		return !(!(e = e.prototype) || !e.isReactComponent);
	}
	function Ec(e, t) {
		var n = e.alternate;
		return n === null ? (n = wc(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function el(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function tl(e, t, n, r, a, o) {
		var s = 0;
		if (typeof (r = e) == "function") Tc(r) && (s = 1);
		else if (typeof r == "string") s = function(e, t, n) {
			if (n === 1 || t.itemProp != null) return !1;
			switch (e) {
				case "meta":
				case "title": return !0;
				case "style":
					if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
					return !0;
				case "link":
					if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
					return t.rel !== "stylesheet" || (e = t.disabled, typeof t.precedence == "string" && e == null);
				case "script": if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return !0;
			}
			return !1;
		}(e, n, xe.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case ae: return e = wc(31, n, t, a), e.elementType = ae, e.lanes = o, e;
			case k: return nl(n.children, a, o, t);
			case ee:
				s = 8, a |= 24;
				break;
			case A: return e = wc(12, n, t, a | 2), e.elementType = A, e.lanes = o, e;
			case ne: return e = wc(13, n, t, a), e.elementType = ne, e.lanes = o, e;
			case N: return e = wc(19, n, t, a), e.elementType = N, e.lanes = o, e;
			case oe:
			case ce: return e = a | 32, e = wc(30, n, t, e), e.elementType = ce, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case M:
						s = 10;
						break e;
					case j:
						s = 9;
						break e;
					case te:
						s = 11;
						break e;
					case re:
						s = 14;
						break e;
					case ie:
						s = 16, r = null;
						break e;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = wc(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function nl(e, t, n, r) {
		return e = wc(7, e, r, t), e.lanes = n, e;
	}
	function rl(e, t, n) {
		return e = wc(6, e, null, t), e.lanes = n, e;
	}
	function il(e) {
		var t = wc(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function al(e, t, n) {
		return t = wc(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var ol = /* @__PURE__ */ new WeakMap();
	function sl(e, t) {
		if (typeof e == "object" && e) {
			var n = ol.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: ct(t)
			}, ol.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: ct(t)
		};
	}
	var cl = [], ll = 0, ul = null, dl = 0, fl = [], pl = 0, ml = null, hl = 1, gl = "";
	function _l(e, t) {
		cl[ll++] = dl, cl[ll++] = ul, ul = e, dl = t;
	}
	function vl(e, t, n) {
		fl[pl++] = hl, fl[pl++] = gl, fl[pl++] = ml, ml = e;
		var r = hl;
		e = gl;
		var i = 32 - Tt(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - Tt(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, hl = 1 << 32 - Tt(t) + i | n << i | r, gl = a + e;
		} else hl = 1 << a | n << i | r, gl = e;
	}
	function yl(e) {
		e.return !== null && (_l(e, 1), vl(e, 1, 0));
	}
	function bl(e) {
		for (; e === ul;) ul = cl[--ll], cl[ll] = null, dl = cl[--ll], cl[ll] = null;
		for (; e === ml;) ml = fl[--pl], fl[pl] = null, gl = fl[--pl], fl[pl] = null, hl = fl[--pl], fl[pl] = null;
	}
	function xl(e, t) {
		fl[pl++] = hl, fl[pl++] = gl, fl[pl++] = ml, hl = t.id, gl = t.overflow, ml = e;
	}
	var Sl = null, Cl = null, B = !1, wl = null, Tl = !1, El = Error(i(519));
	function eu(e) {
		throw ou(sl(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), El;
	}
	function tu(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[bn] = e, t[xn] = r, n) {
			case "dialog":
				G("cancel", t), G("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				G("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < E3.length; n++) G(E3[n], t);
				break;
			case "source":
				G("error", t);
				break;
			case "img":
			case "image":
			case "link":
				G("error", t), G("load", t);
				break;
			case "details":
				G("toggle", t);
				break;
			case "input":
				G("invalid", t), ei(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				G("invalid", t);
				break;
			case "textarea": G("invalid", t), ii(t, r.value, r.defaultValue, r.children);
		}
		typeof (n = r.children) != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || m6(t.textContent, n) ? (r.popover != null && (G("beforetoggle", t), G("toggle", t)), r.onScroll != null && G("scroll", t), r.onScrollEnd != null && G("scrollend", t), r.onClick != null && (t.onclick = pi), t = !0) : t = !1, t || eu(e, !0);
	}
	function nu(e) {
		for (Sl = e.return; Sl;) switch (Sl.tag) {
			case 5:
			case 31:
			case 13:
				Tl = !1;
				return;
			case 27:
			case 3:
				Tl = !0;
				return;
			default: Sl = Sl.return;
		}
	}
	function ru(e) {
		if (e !== Sl) return !1;
		if (!B) return nu(e), B = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || E6(e.type, e.memoizedProps)), n = !n), n && Cl && eu(e), nu(e), t === 13) {
			if (e = e.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(317));
			Cl = b8(e);
		} else if (t === 31) {
			if (e = e.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(317));
			Cl = b8(e);
		} else t === 27 ? (t = Cl, sb(e.type) ? (e = y8, y8 = null, Cl = e) : Cl = t) : Cl = Sl ? v8(e.stateNode.nextSibling) : null;
		return !0;
	}
	function iu() {
		Cl = Sl = null, B = !1;
	}
	function au() {
		var e = wl;
		return e !== null && (i2 === null ? i2 = e : i2.push.apply(i2, e), wl = null), e;
	}
	function ou(e) {
		wl === null ? wl = [e] : wl.push(e);
	}
	var su = ve(null), cu = null, lu = null;
	function V(e, t, n) {
		be(su, t._currentValue), t._currentValue = n;
	}
	function uu(e) {
		e._currentValue = su.current, ye(su);
	}
	function du(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function fu(e, t, n, r) {
		var a = e.child;
		for (a !== null && (a.return = e); a !== null;) {
			var o = a.dependencies;
			if (o !== null) {
				var s = a.child;
				o = o.firstContext;
				e: for (; o !== null;) {
					var c = o;
					o = a;
					for (var l = 0; l < t.length; l++) if (c.context === t[l]) {
						o.lanes |= n, (c = o.alternate) !== null && (c.lanes |= n), du(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if ((s = a.return) === null) throw Error(i(341));
				s.lanes |= n, (o = s.alternate) !== null && (o.lanes |= n), du(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, (s = a.alternate) !== null && (s.lanes |= n), du(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
			if (s !== null) s.return = a;
			else for (s = a; s !== null;) {
				if (s === e) {
					s = null;
					break;
				}
				if ((a = s.sibling) !== null) {
					a.return = s.return, s = a;
					break;
				}
				s = s.return;
			}
			a = s;
		}
	}
	function pu(e, t, n, r) {
		e = null;
		for (var a = t, o = !1; a !== null;) {
			if (!o) {
				if (a.flags & 524288) o = !0;
				else if (a.flags & 262144) break;
			}
			if (a.tag === 10) {
				var s = a.alternate;
				if (s === null) throw Error(i(387));
				if ((s = s.memoizedProps) !== null) {
					var c = a.type;
					z(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === we.current) {
				if ((s = a.alternate) === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [r5] : e.push(r5));
			}
			a = a.return;
		}
		return e !== null && fu(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function mu(e) {
		for (e = e.firstContext; e !== null;) {
			if (!z(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function hu(e) {
		cu = e, lu = null, (e = e.dependencies) !== null && (e.firstContext = null);
	}
	function gu(e) {
		return vu(cu, e);
	}
	function _u(e, t) {
		return cu === null && hu(e), vu(e, t);
	}
	function vu(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, lu === null) {
			if (e === null) throw Error(i(308));
			lu = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else lu = lu.next = t;
		return n;
	}
	var yu = typeof AbortController < "u" ? AbortController : function() {
		var e = [], t = this.signal = {
			aborted: !1,
			addEventListener: function(t, n) {
				e.push(n);
			}
		};
		this.abort = function() {
			t.aborted = !0, e.forEach(function(e) {
				return e();
			});
		};
	}, bu = t.unstable_scheduleCallback, xu = t.unstable_NormalPriority, Su = {
		$$typeof: M,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function Cu() {
		return {
			controller: new yu(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function wu(e) {
		e.refCount--, e.refCount === 0 && bu(xu, function() {
			e.controller.abort();
		});
	}
	function Tu(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Eu = null, ed = null, td = 0, nd = 0, rd = null;
	function id() {
		if (--td === 0 && (Eu = null, ed !== null)) {
			rd !== null && (rd.status = "fulfilled");
			var e = ed;
			ed = null, nd = 0, rd = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function ad(e, t) {
		var n = [], r = {
			status: "pending",
			value: null,
			reason: null,
			then: function(e) {
				n.push(e);
			}
		};
		return e.then(function() {
			r.status = "fulfilled", r.value = t;
			for (var e = 0; e < n.length; e++) (0, n[e])(t);
		}, function(e) {
			for (r.status = "rejected", r.reason = e, e = 0; e < n.length; e++) (0, n[e])(void 0);
		}), r;
	}
	var od = P.S;
	P.S = function(e, t) {
		if (s2 = pt(), typeof t == "object" && t && typeof t.then == "function" && function(e, t) {
			if (ed === null) {
				var n = ed = [];
				td = 0, nd = S3(), rd = {
					status: "pending",
					value: void 0,
					then: function(e) {
						n.push(e);
					}
				};
			}
			return td++, t.then(id, id), t;
		}(e, t), Eu !== null) for (var n = l3; n !== null;) Tu(n, Eu), n = n.next;
		if ((n = e.types) !== null) {
			for (var r = l3; r !== null;) Tu(r, n), r = r.next;
			if (nd !== 0) {
				(r = Eu) === null && (r = Eu = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		od !== null && od(e, t);
	};
	var sd = ve(null);
	function cd() {
		var e = sd.current;
		return e === null ? _y.pooledCache : e;
	}
	function ld(e, t) {
		t === null ? be(sd, sd.current) : be(sd, t.pool);
	}
	function ud() {
		var e = cd();
		return e === null ? null : {
			parent: Su._currentValue,
			pool: e
		};
	}
	var dd = Error(i(460)), fd = Error(i(474)), pd = Error(i(542)), md = { then: function() {} };
	function hd(e) {
		return (e = e.status) === "fulfilled" || e === "rejected";
	}
	function gd(e, t, n) {
		switch ((n = e[n]) === void 0 ? e.push(t) : n !== t && (t.then(pi, pi), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, bd(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(pi, pi);
				else {
					if ((e = _y) !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
					e = t, e.status = "pending", e.then(function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "fulfilled", n.value = e;
						}
					}, function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "rejected", n.reason = e;
						}
					});
				}
				switch (t.status) {
					case "fulfilled": return t.value;
					case "rejected": throw e = t.reason, bd(e), e;
				}
				throw vd = t, dd;
		}
	}
	function _d(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (vd = e, dd) : e;
		}
	}
	var vd = null;
	function yd() {
		if (vd === null) throw Error(i(459));
		var e = vd;
		return vd = null, e;
	}
	function bd(e) {
		if (e === dd || e === pd) throw Error(i(483));
	}
	var xd = null, Sd = 0;
	function Cd(e) {
		var t = Sd;
		return Sd += 1, xd === null && (xd = []), gd(xd, e, t);
	}
	function wd(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function Td(e, t) {
		throw t.$$typeof === E ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function Ed(e) {
		function t(t, n) {
			if (e) {
				var r = t.deletions;
				r === null ? (t.deletions = [n], t.flags |= 16) : r.push(n);
			}
		}
		function n(n, r) {
			if (!e) return null;
			for (; r !== null;) t(n, r), r = r.sibling;
			return null;
		}
		function r(e) {
			for (var t = /* @__PURE__ */ new Map(); e !== null;) e.key === null ? t.set(e.index, e) : t.set(e.key, e), e = e.sibling;
			return t;
		}
		function a(e, t) {
			return e = Ec(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate) === null ? (t.flags |= 0x8000002, n) : (r = r.index) < n ? (t.flags |= 2, n) : r : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t = t === null || t.tag !== 6 ? rl(n, e.mode, r) : a(t, n), t.return = e, t;
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === k ? (e = d(e, t, n.props.children, r, n.key), wd(e, n), e) : (t = t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === ie && _d(i) === t.type) ? a(t, n.props) : tl(n.type, n.key, n.props, null, e.mode, r), wd(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t = t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? al(n, e.mode, r) : a(t, n.children || []), t.return = e, t;
		}
		function d(e, t, n, r, i) {
			return t = t === null || t.tag !== 7 ? nl(n, e.mode, r, i) : a(t, n), t.return = e, t;
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = rl("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case D: return n = tl(t.type, t.key, t.props, null, e.mode, n), wd(n, t), n.return = e, n;
					case O: return t = al(t, e.mode, n), t.return = e, t;
					case ie: return t = _d(t), f(e, t, n);
				}
				if (me(t) || de(t)) return t = nl(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, Cd(t), n);
				if (t.$$typeof === M) return f(e, _u(e, t), n);
				Td(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case D: return n.key === i ? l(e, t, n, r) : null;
					case O: return n.key === i ? u(e, t, n, r) : null;
					case ie: return n = _d(n), p(e, t, n, r);
				}
				if (me(n) || de(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, Cd(n), r);
				if (n.$$typeof === M) return p(e, t, _u(e, n), r);
				Td(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case D: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case O: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case ie: return r = _d(r), m(e, t, n, r, i);
				}
				if (me(r) || de(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, Cd(r), i);
				if (r.$$typeof === M) return m(e, t, n, _u(t, r), i);
				Td(t, r);
			}
			return null;
		}
		function h(c, l, u, d) {
			if (typeof u == "object" && u && u.type === k && u.key === null && u.props.ref === void 0 && (u = u.props.children), typeof u == "object" && u) {
				switch (u.$$typeof) {
					case D:
						e: {
							for (var g = u.key; l !== null;) {
								if (l.key === g) {
									if ((g = u.type) === k) {
										if (l.tag === 7) {
											n(c, l.sibling), d = a(l, u.props.children), wd(d, u), d.return = c, c = d;
											break e;
										}
									} else if (l.elementType === g || typeof g == "object" && g && g.$$typeof === ie && _d(g) === l.type) {
										n(c, l.sibling), d = a(l, u.props), wd(d, u), d.return = c, c = d;
										break e;
									}
									n(c, l);
									break;
								}
								t(c, l), l = l.sibling;
							}
							d = u.type === k ? nl(u.props.children, c.mode, d, u.key) : tl(u.type, u.key, u.props, null, c.mode, d), wd(d, u), d.return = c, c = d;
						}
						return s(c);
					case O:
						e: {
							for (g = u.key; l !== null;) {
								if (l.key === g) {
									if (l.tag === 4 && l.stateNode.containerInfo === u.containerInfo && l.stateNode.implementation === u.implementation) {
										n(c, l.sibling), d = a(l, u.children || []), d.return = c, c = d;
										break e;
									}
									n(c, l);
									break;
								}
								t(c, l), l = l.sibling;
							}
							d = al(u, c.mode, d), d.return = c, c = d;
						}
						return s(c);
					case ie: return u = _d(u), h(c, l, u, d);
				}
				if (me(u)) return function(i, a, s, c) {
					for (var l = null, u = null, d = a, h = a = 0, g = null; d !== null && h < s.length; h++) {
						d.index > h ? (g = d, d = null) : g = d.sibling;
						var _ = p(i, d, s[h], c);
						if (_ === null) {
							d === null && (d = g);
							break;
						}
						e && d && _.alternate === null && t(i, d), a = o(_, a, h), u === null ? l = _ : u.sibling = _, u = _, d = g;
					}
					if (h === s.length) return n(i, d), B && _l(i, h), l;
					if (d === null) {
						for (; h < s.length; h++) (d = f(i, s[h], c)) !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
						return B && _l(i, h), l;
					}
					for (d = r(d); h < s.length; h++) (g = m(d, i, h, s[h], c)) !== null && (e && (_ = g.alternate) !== null && d.delete(_.key === null ? h : _.key), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
					return e && d.forEach(function(e) {
						return t(i, e);
					}), B && _l(i, h), l;
				}(c, l, u, d);
				if (de(u)) {
					if (typeof (g = de(u)) != "function") throw Error(i(150));
					return u = g.call(u), function(a, s, c, l) {
						if (c == null) throw Error(i(151));
						for (var u = null, d = null, h = s, g = s = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
							h.index > g ? (_ = h, h = null) : _ = h.sibling;
							var y = p(a, h, v.value, l);
							if (y === null) {
								h === null && (h = _);
								break;
							}
							e && h && y.alternate === null && t(a, h), s = o(y, s, g), d === null ? u = y : d.sibling = y, d = y, h = _;
						}
						if (v.done) return n(a, h), B && _l(a, g), u;
						if (h === null) {
							for (; !v.done; g++, v = c.next()) (v = f(a, v.value, l)) !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
							return B && _l(a, g), u;
						}
						for (h = r(h); !v.done; g++, v = c.next()) (v = m(h, a, g, v.value, l)) !== null && (e && (_ = v.alternate) !== null && h.delete(_.key === null ? g : _.key), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
						return e && h.forEach(function(e) {
							return t(a, e);
						}), B && _l(a, g), u;
					}(c, l, u, d);
				}
				if (typeof u.then == "function") return h(c, l, Cd(u), d);
				if (u.$$typeof === M) return h(c, l, _u(c, u), d);
				Td(c, u);
			}
			return typeof u == "string" && u !== "" || typeof u == "number" || typeof u == "bigint" ? (u = "" + u, l !== null && l.tag === 6 ? (n(c, l.sibling), d = a(l, u)) : (n(c, l), d = rl(u, c.mode, d)), d.return = c, c = d, s(c)) : n(c, l);
		}
		return function(e, t, n, r) {
			try {
				Sd = 0;
				var i = h(e, t, n, r);
				return xd = null, i;
			} catch (t) {
				if (t === dd || t === pd) throw t;
				var a = wc(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var ef = Ed(!0), tf = Ed(!1), nf = !1;
	function rf(e) {
		e.updateQueue = {
			baseState: e.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function af(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function of(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function sf(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, gy & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = xc(e), bc(e, null, n), t;
		}
		return _c(e, r, t, n), xc(e);
	}
	function cf(e, t, n) {
		if ((t = t.updateQueue) !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, pn(e, n);
		}
	}
	function lf(e, t) {
		var n = e.updateQueue, r = e.alternate;
		if (r !== null && (r = r.updateQueue, n === r)) {
			var i = null, a = null;
			if ((n = n.firstBaseUpdate) !== null) {
				do {
					var o = {
						lane: n.lane,
						tag: n.tag,
						payload: n.payload,
						callback: null,
						next: null
					};
					a === null ? i = a = o : a = a.next = o, n = n.next;
				} while (n !== null);
				a === null ? i = a = t : a = a.next = t;
			} else i = a = t;
			n = {
				baseState: r.baseState,
				firstBaseUpdate: i,
				lastBaseUpdate: a,
				shared: r.shared,
				callbacks: r.callbacks
			}, e.updateQueue = n;
		} else (e = n.lastBaseUpdate) === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
	}
	var uf = !1;
	function df() {
		if (uf) {
			var e = rd;
			if (e !== null) throw e;
		}
	}
	function ff(e, t, n, r) {
		uf = !1;
		var i = e.updateQueue;
		nf = !1;
		var a = i.firstBaseUpdate, o = i.lastBaseUpdate, s = i.shared.pending;
		if (s !== null) {
			i.shared.pending = null;
			var c = s, l = c.next;
			c.next = null, o === null ? a = l : o.next = l, o = c;
			var u = e.alternate;
			u !== null && (u = u.updateQueue, (s = u.lastBaseUpdate) !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c));
		}
		if (a !== null) {
			var d = i.baseState;
			o = 0, u = l = c = null, s = a;
			do {
				var f = s.lane & -536870913, p = f !== s.lane;
				if (p ? (W & f) === f : (r & f) === f) {
					f !== 0 && f === nd && (uf = !0), u !== null && (u = u.next = {
						lane: 0,
						tag: s.tag,
						payload: s.payload,
						callback: null,
						next: null
					});
					e: {
						var m = e, h = s;
						f = t;
						var g = n;
						switch (h.tag) {
							case 1:
								if (typeof (m = h.payload) == "function") {
									d = m.call(g, d, f);
									break e;
								}
								d = m;
								break e;
							case 3: m.flags = m.flags & -65537 | 128;
							case 0:
								if (m = h.payload, (f = typeof m == "function" ? m.call(g, d, f) : m) == null) break e;
								d = T({}, d, f);
								break e;
							case 2: nf = !0;
						}
					}
					(f = s.callback) !== null && (e.flags |= 64, p && (e.flags |= 8192), (p = i.callbacks) === null ? i.callbacks = [f] : p.push(f));
				} else p = {
					lane: f,
					tag: s.tag,
					payload: s.payload,
					callback: s.callback,
					next: null
				}, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
				if ((s = s.next) === null) {
					if ((s = i.shared.pending) === null) break;
					p = s, s = p.next, p.next = null, i.lastBaseUpdate = p, i.shared.pending = null;
				}
			} while (1);
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), Ty |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function pf(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function mf(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) pf(n[e], t);
	}
	var hf = ve(null), gf = ve(0);
	function _f(e, t) {
		e = Cy, be(gf, e), be(hf, t), Cy = e | t.baseLanes;
	}
	function vf() {
		be(gf, Cy), be(hf, hf.current);
	}
	function yf() {
		Cy = gf.current, ye(hf), ye(gf);
	}
	var bf = ve(null), xf = null;
	function Sf(e) {
		var t = e.alternate;
		be(ep, ep.current & 1), be(bf, e), xf === null && (t === null || hf.current !== null || t.memoizedState !== null) && (xf = e);
	}
	function Cf(e) {
		be(ep, ep.current), be(bf, e), xf === null && (xf = e);
	}
	function wf(e) {
		e.tag === 22 ? (be(ep, ep.current), be(bf, e), xf === null && (xf = e)) : Tf();
	}
	function Tf() {
		be(ep, ep.current), be(bf, bf.current);
	}
	function Ef(e) {
		ye(bf), xf === e && (xf = null), ye(ep);
	}
	var ep = ve(0);
	function tp(e, t) {
		be(bf, bf.current), be(ep, t);
	}
	function np(e) {
		ye(ep), ye(bf), xf === e && (xf = null);
	}
	function rp(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && ((n = n.dehydrated) === null || h8(n) || g8(n))) return t;
			} else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
				if (t.flags & 128) return t;
			} else if (t.child !== null) {
				t.child.return = t, t = t.child;
				continue;
			}
			if (t === e) break;
			for (; t.sibling === null;) {
				if (t.return === null || t.return === e) return null;
				t = t.return;
			}
			t.sibling.return = t.return, t = t.sibling;
		}
		return null;
	}
	var ip = 0, H = null, ap = null, op = null, sp = !1, cp = !1, lp = !1, up = 0, dp = 0, fp = null, pp = 0;
	function mp() {
		throw Error(i(321));
	}
	function hp(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!z(e[n], t[n])) return !1;
		return !0;
	}
	function gp(e, t, n, r, i, a) {
		return ip = a, H = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, P.H = e === null || e.memoizedState === null ? ag : og, lp = !1, a = n(r, i), lp = !1, cp && (a = vp(t, n, r, i)), _p(e), a;
	}
	function _p(e) {
		P.H = ig;
		var t = ap !== null && ap.next !== null;
		if (ip = 0, op = ap = H = null, sp = !1, dp = 0, fp = null, t) throw Error(i(300));
		e === null || Cg || (e = e.dependencies) !== null && mu(e) && (Cg = !0);
	}
	function vp(e, t, n, r) {
		H = e;
		var a = 0;
		do {
			if (cp && (fp = null), dp = 0, cp = !1, 25 <= a) throw Error(i(301));
			if (a += 1, op = ap = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			P.H = sg, o = t(n, r);
		} while (cp);
		return o;
	}
	function yp() {
		var e = P.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? Ep(t) : t, e = e.useState()[0], (ap === null ? null : ap.memoizedState) !== e && (H.flags |= 1024), t;
	}
	function bp() {
		var e = up !== 0;
		return up = 0, e;
	}
	function xp(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function Sp(e) {
		if (sp) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			sp = !1;
		}
		ip = 0, op = ap = H = null, cp = !1, dp = up = 0, fp = null;
	}
	function Cp() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return op === null ? H.memoizedState = op = e : op = op.next = e, op;
	}
	function wp() {
		if (ap === null) {
			var e = H.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = ap.next;
		var t = op === null ? H.memoizedState : op.next;
		if (t !== null) op = t, ap = e;
		else {
			if (e === null) throw H.alternate === null ? Error(i(467)) : Error(i(310));
			ap = e, e = {
				memoizedState: ap.memoizedState,
				baseState: ap.baseState,
				baseQueue: ap.baseQueue,
				queue: ap.queue,
				next: null
			}, op === null ? H.memoizedState = op = e : op = op.next = e;
		}
		return op;
	}
	function Tp() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function Ep(e) {
		var t = dp;
		return dp += 1, fp === null && (fp = []), e = gd(fp, e, t), t = H, (op === null ? t.memoizedState : op.next) === null && (t = t.alternate, P.H = t === null || t.memoizedState === null ? ag : og), e;
	}
	function em(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return Ep(e);
			if (e.$$typeof === le) return;
			if (e.$$typeof === M) return gu(e);
		}
		throw Error(i(438, String(e)));
	}
	function tm(e) {
		var t = null, n = H.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = H.alternate;
			r !== null && (r = r.updateQueue) !== null && (r = r.memoCache) != null && (t = {
				data: r.data.map(function(e) {
					return e.slice();
				}),
				index: 0
			});
		}
		if (t ??= {
			data: [],
			index: 0
		}, n === null && (n = Tp(), H.updateQueue = n), n.memoCache = t, (n = t.data[t.index]) === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = se;
		return t.index++, n;
	}
	function nm(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function rm(e) {
		return im(wp(), ap, e);
	}
	function im(e, t, n) {
		var r = e.queue;
		if (r === null) throw Error(i(311));
		r.lastRenderedReducer = n;
		var a = e.baseQueue, o = r.pending;
		if (o !== null) {
			if (a !== null) {
				var s = a.next;
				a.next = o.next, o.next = s;
			}
			t.baseQueue = a = o, r.pending = null;
		}
		if (o = e.baseState, a === null) e.memoizedState = o;
		else {
			t = a.next;
			var c = s = null, l = null, u = t, d = !1;
			do {
				var f = u.lane & -536870913;
				if (f === u.lane ? (ip & f) === f : (W & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === nd && (d = !0);
					else if ((ip & p) === p) {
						u = u.next, p === nd && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, H.lanes |= p, Ty |= p;
					f = u.action, lp && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, H.lanes |= f, Ty |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !z(o, e.memoizedState) && (Cg = !0, d && (n = rd) !== null)) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function am(e) {
		var t = wp(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			z(o, t.memoizedState) || (Cg = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function om(e, t, n) {
		var r = H, a = wp(), o = B;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !z((ap || a).memoizedState, n);
		if (s && (a.memoizedState = n, Cg = !0), a = a.queue, ih(lm.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || op !== null && !!(op.memoizedState.tag & 1), Em(e ? 9 : 8, { destroy: void 0 }, cm.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, _y === null) throw Error(i(349));
			o || ip & 127 || sm(r, t, n);
		}
		return n;
	}
	function sm(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, (t = H.updateQueue) === null ? (t = Tp(), H.updateQueue = t, t.stores = [e]) : (n = t.stores) === null ? t.stores = [e] : n.push(e);
	}
	function cm(e, t, n, r) {
		t.value = n, t.getSnapshot = r, um(t) && dm(e);
	}
	function lm(e, t, n) {
		return n(function() {
			um(t) && dm(e);
		});
	}
	function um(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !z(e, n);
		} catch {
			return !0;
		}
	}
	function dm(e) {
		var t = yc(e, 2);
		t !== null && E2(t, e, 2);
	}
	function fm(e) {
		var t = Cp();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), lp) {
				wt(!0);
				try {
					n();
				} finally {
					wt(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: nm,
			lastRenderedState: e
		}, t;
	}
	function pm(e, t, n, r) {
		return e.baseState = n, im(e, ap, typeof r == "function" ? r : nm);
	}
	function mm(e, t, n, r, a) {
		if (tg(e)) throw Error(i(485));
		if ((e = t.action) !== null) {
			var o = {
				payload: a,
				action: e,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(e) {
					o.listeners.push(e);
				}
			};
			P.T === null ? o.isTransition = !1 : n(!0), r(o), (n = t.pending) === null ? (o.next = t.pending = o, hm(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function hm(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = P.T, o = {};
			o.types = a === null ? null : a.types, P.T = o;
			try {
				var s = n(i, r), c = P.S;
				c !== null && c(o, s), gm(e, t, s);
			} catch (n) {
				vm(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), P.T = a;
			}
		} else try {
			a = n(i, r), gm(e, t, a);
		} catch (n) {
			vm(e, t, n);
		}
	}
	function gm(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			_m(e, t, n);
		}, function(n) {
			return vm(e, t, n);
		}) : _m(e, t, n);
	}
	function _m(e, t, n) {
		t.status = "fulfilled", t.value = n, ym(t), e.state = n, (t = e.pending) !== null && ((n = t.next) === t ? e.pending = null : (n = n.next, t.next = n, hm(e, n)));
	}
	function vm(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, ym(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function ym(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function bm(e, t) {
		return t;
	}
	function xm(e, t) {
		if (B) {
			var n = _y.formState;
			if (n !== null) {
				e: {
					var r = H;
					if (B) {
						if (Cl) {
							t: {
								for (var i = Cl, a = Tl; i.nodeType !== 8;) if (!a || (i = v8(i.nextSibling)) === null) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								Cl = v8(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						eu(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = Cp(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: bm,
			lastRenderedState: t
		}, n.queue = r, n = Th.bind(null, H, r), r.dispatch = n, r = fm(!1), a = eg.bind(null, H, !1, r.queue), r = Cp(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = mm.bind(null, H, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function Sm(e) {
		return Cm(wp(), ap, e);
	}
	function Cm(e, t, n) {
		if (t = im(e, t, bm)[0], e = rm(nm)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = Ep(t);
		} catch (e) {
			throw e === dd ? pd : e;
		}
		else r = t;
		t = wp();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (H.flags |= 2048, Em(9, { destroy: void 0 }, wm.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function wm(e, t) {
		e.action = t;
	}
	function Tm(e) {
		var t = wp(), n = ap;
		if (n !== null) return Cm(t, n, e);
		wp(), t = t.memoizedState, n = wp();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Em(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, (t = H.updateQueue) === null && (t = Tp(), H.updateQueue = t), (n = t.lastEffect) === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function eh() {
		return wp().memoizedState;
	}
	function th(e, t, n, r) {
		var i = Cp();
		H.flags |= e, i.memoizedState = Em(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function nh(e, t, n, r) {
		var i = wp();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		ap !== null && r !== null && hp(r, ap.memoizedState.deps) ? i.memoizedState = Em(t, a, n, r) : (H.flags |= e, i.memoizedState = Em(1 | t, a, n, r));
	}
	function rh(e, t) {
		th(8390656, 8, e, t);
	}
	function ih(e, t) {
		nh(2048, 8, e, t);
	}
	function ah(e) {
		var t = wp().memoizedState;
		return function(e) {
			H.flags |= 4;
			var t = H.updateQueue;
			if (t === null) t = Tp(), H.updateQueue = t, t.events = [e];
			else {
				var n = t.events;
				n === null ? t.events = [e] : n.push(e);
			}
		}({
			ref: t,
			nextImpl: e
		}), function() {
			if (gy & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function oh(e, t) {
		return nh(4, 2, e, t);
	}
	function sh(e, t) {
		return nh(4, 4, e, t);
	}
	function ch(e, t) {
		if (typeof t == "function") {
			e = e();
			var n = t(e);
			return function() {
				typeof n == "function" ? n() : t(null);
			};
		}
		if (t != null) return e = e(), t.current = e, function() {
			t.current = null;
		};
	}
	function lh(e, t, n) {
		n = n == null ? null : n.concat([e]), nh(4, 4, ch.bind(null, t, e), n);
	}
	function uh() {}
	function dh(e, t) {
		var n = wp();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && hp(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function fh(e, t) {
		var n = wp();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && hp(t, r[1])) return r[0];
		if (r = e(), lp) {
			wt(!0);
			try {
				e();
			} finally {
				wt(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function ph(e, t, n) {
		return n === void 0 || ip & 0x40000000 && !(W & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = w2(), H.lanes |= e, Ty |= e, n);
	}
	function mh(e, t, n, r) {
		return z(n, t) ? n : hf.current === null ? !(ip & 106) || ip & 0x40000000 && !(W & 261930) ? (Cg = !0, e.memoizedState = n) : (e = w2(), H.lanes |= e, Ty |= e, t) : (e = ph(e, n, r), z(e, t) || (Cg = !0), e);
	}
	function hh(e, t, n, r, i) {
		var a = F.p;
		F.p = a !== 0 && 8 > a ? a : 8;
		var o = P.T, s = {};
		s.types = o === null ? null : o.types, P.T = s, eg(e, !1, t, n);
		try {
			var c = i(), l = P.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? Eh(e, t, ad(c, r), C2(e)) : Eh(e, t, r, C2(e));
		} catch (n) {
			Eh(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, C2());
		} finally {
			F.p = a, o !== null && s.types !== null && (o.types = s.types), P.T = o;
		}
	}
	function gh() {}
	function _h(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		hh(e, vh(e).queue, t, he, n === null ? gh : function() {
			return yh(e), n(r);
		});
	}
	function vh(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: he,
			baseState: he,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: nm,
				lastRenderedState: he
			},
			next: null
		};
		var n = {};
		return t.next = {
			memoizedState: n,
			baseState: n,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: nm,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, (e = e.alternate) !== null && (e.memoizedState = t), t;
	}
	function yh(e) {
		var t = vh(e);
		t.next === null && (t = e.alternate.memoizedState), Eh(e, t.next.queue, {}, C2());
	}
	function bh() {
		return gu(r5);
	}
	function xh() {
		return wp().memoizedState;
	}
	function Sh() {
		return wp().memoizedState;
	}
	function Ch(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = C2();
					e = of(n);
					var r = sf(t, e, n);
					r !== null && (E2(r, t, n), cf(r, t, n)), t = { cache: Cu() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function wh(e, t, n) {
		var r = C2();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, tg(e) ? ng(t, n) : (n = vc(e, t, n, r)) !== null && (E2(n, e, r), rg(n, t, r));
	}
	function Th(e, t, n) {
		Eh(e, t, n, C2());
	}
	function Eh(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (tg(e)) ng(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer) !== null) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, z(s, o)) return _c(e, t, i, 0), _y === null && gc(), !1;
			} catch {}
			if ((n = vc(e, t, i, r)) !== null) return E2(n, e, r), rg(n, t, r), !0;
		}
		return !1;
	}
	function eg(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: S3(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, tg(e)) {
			if (t) throw Error(i(479));
		} else (t = vc(e, n, r, 2)) !== null && E2(t, e, 2);
	}
	function tg(e) {
		var t = e.alternate;
		return e === H || t !== null && t === H;
	}
	function ng(e, t) {
		cp = sp = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function rg(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, pn(e, n);
		}
	}
	var ig = {
		readContext: gu,
		use: em,
		useCallback: mp,
		useContext: mp,
		useEffect: mp,
		useImperativeHandle: mp,
		useLayoutEffect: mp,
		useInsertionEffect: mp,
		useMemo: mp,
		useReducer: mp,
		useRef: mp,
		useState: mp,
		useDebugValue: mp,
		useDeferredValue: mp,
		useTransition: mp,
		useSyncExternalStore: mp,
		useId: mp,
		useHostTransitionStatus: mp,
		useFormState: mp,
		useActionState: mp,
		useOptimistic: mp,
		useMemoCache: mp,
		useCacheRefresh: mp,
		useEffectEvent: mp
	}, ag = {
		readContext: gu,
		use: em,
		useCallback: function(e, t) {
			return Cp().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: gu,
		useEffect: rh,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), th(4194308, 4, ch.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return th(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			th(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = Cp();
			t = t === void 0 ? null : t;
			var r = e();
			if (lp) {
				wt(!0);
				try {
					e();
				} finally {
					wt(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = Cp();
			if (n !== void 0) {
				var i = n(t);
				if (lp) {
					wt(!0);
					try {
						n(t);
					} finally {
						wt(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = wh.bind(null, H, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = Cp();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = fm(e);
			var t = e.queue, n = Th.bind(null, H, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: uh,
		useDeferredValue: function(e, t) {
			return ph(Cp(), e, t);
		},
		useTransition: function() {
			var e = fm(!1);
			return e = hh.bind(null, H, e.queue, !0, !1), Cp().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = H, a = Cp();
			if (B) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), _y === null) throw Error(i(349));
				W & 127 || sm(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, rh(lm.bind(null, r, o, e), [e]), r.flags |= 2048, Em(9, { destroy: void 0 }, cm.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = Cp(), t = _y.identifierPrefix;
			if (B) {
				var n = gl, r = hl;
				n = (r & ~(1 << 32 - Tt(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = up++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = pp++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: bh,
		useFormState: xm,
		useActionState: xm,
		useOptimistic: function(e) {
			var t = Cp();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = eg.bind(null, H, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: tm,
		useCacheRefresh: function() {
			return Cp().memoizedState = Ch.bind(null, H);
		},
		useEffectEvent: function(e) {
			var t = Cp(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (gy & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, og = {
		readContext: gu,
		use: em,
		useCallback: dh,
		useContext: gu,
		useEffect: ih,
		useImperativeHandle: lh,
		useInsertionEffect: oh,
		useLayoutEffect: sh,
		useMemo: fh,
		useReducer: rm,
		useRef: eh,
		useState: function() {
			return rm(nm);
		},
		useDebugValue: uh,
		useDeferredValue: function(e, t) {
			return mh(wp(), ap.memoizedState, e, t);
		},
		useTransition: function() {
			var e = rm(nm)[0], t = wp().memoizedState;
			return [typeof e == "boolean" ? e : Ep(e), t];
		},
		useSyncExternalStore: om,
		useId: xh,
		useHostTransitionStatus: bh,
		useFormState: Sm,
		useActionState: Sm,
		useOptimistic: function(e, t) {
			return pm(wp(), ap, e, t);
		},
		useMemoCache: tm,
		useCacheRefresh: Sh,
		useEffectEvent: ah
	}, sg = {
		readContext: gu,
		use: em,
		useCallback: dh,
		useContext: gu,
		useEffect: ih,
		useImperativeHandle: lh,
		useInsertionEffect: oh,
		useLayoutEffect: sh,
		useMemo: fh,
		useReducer: am,
		useRef: eh,
		useState: function() {
			return am(nm);
		},
		useDebugValue: uh,
		useDeferredValue: function(e, t) {
			var n = wp();
			return ap === null ? ph(n, e, t) : mh(n, ap.memoizedState, e, t);
		},
		useTransition: function() {
			var e = am(nm)[0], t = wp().memoizedState;
			return [typeof e == "boolean" ? e : Ep(e), t];
		},
		useSyncExternalStore: om,
		useId: xh,
		useHostTransitionStatus: bh,
		useFormState: Tm,
		useActionState: Tm,
		useOptimistic: function(e, t) {
			var n = wp();
			return ap === null ? (n.baseState = e, [e, n.queue.dispatch]) : pm(n, ap, e, t);
		},
		useMemoCache: tm,
		useCacheRefresh: Sh,
		useEffectEvent: ah
	};
	function cg(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : T({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var lg = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = C2(), i = of(r);
			i.payload = t, n != null && (i.callback = n), (t = sf(e, i, r)) !== null && (E2(t, e, r), cf(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = C2(), i = of(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), (t = sf(e, i, r)) !== null && (E2(t, e, r), cf(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = C2(), r = of(n);
			r.tag = 2, t != null && (r.callback = t), (t = sf(e, r, n)) !== null && (E2(t, e, n), cf(t, e, n));
		}
	};
	function ug(e, t, n, r, i, a, o) {
		return typeof (e = e.stateNode).shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !ss(n, r) || !ss(i, a) : !0;
	}
	function dg(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && lg.enqueueReplaceState(t, t.state, null);
	}
	function fg(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = T({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function pg(e) {
		fc(e);
	}
	function mg(e) {
		console.error(e);
	}
	function hg(e) {
		fc(e);
	}
	function gg(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function _g(e, t, n) {
		try {
			(0, e.onCaughtError)(n.value, {
				componentStack: n.stack,
				errorBoundary: t.tag === 1 ? t.stateNode : null
			});
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function vg(e, t, n) {
		return n = of(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			gg(e, t);
		}, n;
	}
	function yg(e) {
		return e = of(e), e.tag = 3, e;
	}
	function bg(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				_g(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			_g(t, n, r), typeof i != "function" && (u2 === null ? u2 = /* @__PURE__ */ new Set([this]) : u2.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function xg(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if ((t = n.alternate) !== null && pu(t, n, a, !0), (n = bf.current) !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return xf === null ? d4() : n.alternate === null && wy === 0 && (wy = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === md ? n.flags |= 16384 : ((t = n.updateQueue) === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), i3(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === md ? n.flags |= 16384 : ((t = n.updateQueue) === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue) === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r), i3(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return i3(e, r, a), d4(), !1;
		}
		if (B) return (t = bf.current) === null ? (r !== El && (t = Error(i(423), { cause: r }), ou(sl(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = sl(r, n), a = vg(e.stateNode, r, a), lf(e, a), wy !== 4 && (wy = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== El && (e = Error(i(422), { cause: r }), ou(sl(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = sl(o, n), r2 === null ? r2 = [o] : r2.push(o), wy !== 4 && (wy = 2), t === null) return !0;
		r = sl(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = vg(n.stateNode, r, e), lf(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (u2 === null || !u2.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = yg(a), bg(a, e, n, r), lf(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Sg = Error(i(461)), Cg = !1;
	function wg(e, t, n, r) {
		t.child = e === null ? tf(t, null, n, r) : ef(t, e.child, n, r);
	}
	function Tg(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return hu(t), r = gp(e, t, n, o, a, i), s = bp(), e !== null && !Cg ? (xp(e, t, i), T_(e, t, i)) : (B && s && yl(t), t.flags |= 1, wg(e, t, r, i), t.child);
	}
	function Eg(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Tc(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, e_(e, t, a, r, i)) : (e = tl(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !E_(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? ss : n, n(o, r) && e.ref === t.ref) return T_(e, t, i);
		}
		return t.flags |= 1, e = Ec(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function e_(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (ss(a, r) && e.ref === t.ref) {
				if (Cg = !1, t.pendingProps = r = a, E_(e, i)) e.flags & 131072 && (Cg = !0);
				else return t.lanes = e.lanes, T_(e, t, i);
			}
		}
		return c_(e, t, n, r, i);
	}
	function t_(e, t, n, r) {
		var i = r.children, a = e === null ? null : e.memoizedState;
		if (e === null && t.stateNode === null && (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), r.mode === "hidden") {
			if (t.flags & 128) {
				if (a = a === null ? n : a.baseLanes | n, e !== null) {
					for (r = t.child = e.child, i = 0; r !== null;) i = i | r.lanes | r.childLanes, r = r.sibling;
					r = i & ~a;
				} else r = 0, t.child = null;
				return r_(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && ld(t, a === null ? null : a.cachePool), a === null ? vf() : _f(t, a), wf(t);
			else return r = t.lanes = 536870912, r_(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && ld(t, null), vf(), Tf()) : (ld(t, a.cachePool), _f(t, a), Tf(), t.memoizedState = null);
		return wg(e, t, i, n), t.child;
	}
	function n_(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function r_(e, t, n, r, i) {
		var a = cd();
		return a = a === null ? null : {
			parent: Su._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && ld(t, null), vf(), wf(t), e !== null && pu(e, t, r, !0), t.childLanes = i, null;
	}
	function i_(e, t) {
		return t = __({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function a_(e, t, n) {
		return ef(t, e.child, null, n), e = i_(t, t.pendingProps), e.flags |= 2, Ef(t), t.memoizedState = null, e;
	}
	function o_(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (B) {
				if (r.mode === "hidden") return e = i_(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, n_(null, e);
				if (Cf(t), (e = Cl) ? (e = m8(e, Tl), (e = e !== null && e.data === "&" ? e : null) !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: ml === null ? null : {
						id: hl,
						overflow: gl
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = il(e), n.return = t, t.child = n, Sl = t, Cl = null)) : e = null, e === null) throw eu(t);
				return t.lanes = 536870912, null;
			}
			return i_(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (Cf(t), a) {
				if (t.flags & 256) t.flags &= -257, t = a_(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Cg || pu(e, t, n, !1), a = (n & e.childLanes) !== 0, Cg || a) {
				if (hf.current === null) {
					if ((r = _y) !== null && (s = mn(r, n)) !== 0 && s !== o.retryLane) throw o.retryLane = s, yc(e, s), E2(r, e, s), Sg;
					d4();
				}
				t = a_(e, t, n);
			} else e = o.treeContext, Cl = v8(s.nextSibling), Sl = t, B = !0, wl = null, Tl = !1, e !== null && xl(t, e), t = i_(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = Ec(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function s_(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function c_(e, t, n, r, i) {
		return hu(t), n = gp(e, t, n, r, void 0, i), r = bp(), e !== null && !Cg ? (xp(e, t, i), T_(e, t, i)) : (B && r && yl(t), t.flags |= 1, wg(e, t, n, i), t.child);
	}
	function l_(e, t, n, r, i, a) {
		return hu(t), t.updateQueue = null, n = vp(t, r, n, i), _p(e), r = bp(), e !== null && !Cg ? (xp(e, t, a), T_(e, t, a)) : (B && r && yl(t), t.flags |= 1, wg(e, t, n, a), t.child);
	}
	function u_(e, t, n, r, i) {
		if (hu(t), t.stateNode === null) {
			var a = Sc, o = n.contextType;
			typeof o == "object" && o && (a = gu(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = lg, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, rf(t), o = n.contextType, a.context = typeof o == "object" && o ? gu(o) : Sc, a.state = t.memoizedState, typeof (o = n.getDerivedStateFromProps) == "function" && (cg(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && lg.enqueueReplaceState(a, a.state, null), ff(t, r, a, i), df(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = fg(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = Sc, typeof u == "object" && u && (o = gu(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && dg(t, a, r, o), nf = !1;
			var f = t.memoizedState;
			a.state = f, ff(t, r, a, i), df(), l = t.memoizedState, s || f !== l || nf ? (typeof d == "function" && (cg(t, n, d, r), l = t.memoizedState), (c = nf || ug(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, af(e, t), o = t.memoizedProps, u = fg(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Sc, typeof l == "object" && l && (c = gu(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && dg(t, a, r, c), nf = !1, f = t.memoizedState, a.state = f, ff(t, r, a, i), df();
			var p = t.memoizedState;
			o !== d || f !== p || nf || e !== null && e.dependencies !== null && mu(e.dependencies) ? (typeof s == "function" && (cg(t, n, s, r), p = t.memoizedState), (u = nf || ug(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && mu(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, s_(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = ef(t, e.child, null, i), t.child = ef(t, null, n, i)) : wg(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = T_(e, t, i), e;
	}
	function d_(e, t, n, r) {
		return iu(), t.flags |= 256, wg(e, t, n, r), t.child;
	}
	var f_ = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function p_(e) {
		return {
			baseLanes: e,
			cachePool: ud()
		};
	}
	function m_(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= t2), e;
	}
	function h_(e, t, n) {
		var r = t.pendingProps, a = !1, o = !!(t.flags & 128), s;
		if ((s = o) || (s = e !== null && e.memoizedState === null ? !1 : !!(ep.current & 2)), s && (a = !0, t.flags &= -129), s = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (B) {
				if (a ? Sf(t) : Tf(), (e = Cl) ? (e = m8(e, Tl), (e = e !== null && e.data !== "&" ? e : null) !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: ml === null ? null : {
						id: hl,
						overflow: gl
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = il(e), n.return = t, t.child = n, Sl = t, Cl = null)) : e = null, e === null) throw eu(t);
				return t.lanes = g8(e) ? 32 : 536870912, null;
			}
			return o = r.children, r = r.fallback, a ? (Tf(), a = t.mode, o = __({
				mode: "hidden",
				children: o
			}, a), r = nl(r, a, n, null), o.return = t, r.return = t, o.sibling = r, t.child = o, r = t.child, r.memoizedState = p_(n), r.childLanes = m_(e, s, n), t.memoizedState = f_, n_(null, r)) : (Sf(t), g_(t, o));
		}
		var c = e.memoizedState;
		if (c !== null) {
			var l = c.dehydrated;
			if (l !== null) return function(e, t, n, r, a, o, s, c) {
				if (n) return t.flags & 256 ? (Sf(t), t.flags &= -257, v_(e, t, c)) : t.memoizedState === null ? (Tf(), o = a.fallback, s = t.mode, a = __({
					mode: "visible",
					children: a.children
				}, s), o = nl(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, ef(t, e.child, null, c), a = t.child, a.memoizedState = p_(c), a.childLanes = m_(e, r, c), t.memoizedState = f_, n_(null, a)) : (Tf(), t.child = e.child, t.flags |= 128, null);
				if (Sf(t), g8(o)) {
					if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
					return (r = l) !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, ou({
						value: a,
						source: null,
						stack: null
					})), v_(e, t, c);
				}
				if (Cg || pu(e, t, c, !1), r = (c & e.childLanes) !== 0, Cg || r) {
					if (hf.current !== null) return v_(e, t, c);
					if ((r = _y) !== null && (a = mn(r, c)) !== 0 && a !== s.retryLane) throw s.retryLane = a, yc(e, a), E2(r, e, a), Sg;
					return h8(o) || d4(), v_(e, t, c);
				}
				return h8(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, Cl = v8(o.nextSibling), Sl = t, B = !0, wl = null, Tl = !1, e !== null && xl(t, e), t = g_(t, a.children), t.flags |= 0x8001000, t);
			}(e, t, o, s, r, l, c, n);
		}
		return a ? (Tf(), a = r.fallback, o = t.mode, c = e.child, l = c.sibling, r = Ec(c, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = c.subtreeFlags & 0x47f00000, l === null ? (a = nl(a, o, n, null), a.flags |= 2) : a = Ec(l, a), a.return = t, r.return = t, r.sibling = a, t.child = r, n_(null, r), r = t.child, (a = e.child.memoizedState) === null ? a = p_(n) : ((o = a.cachePool) === null ? o = ud() : (c = Su._currentValue, o = o.parent === c ? o : {
			parent: c,
			pool: c
		}), a = {
			baseLanes: a.baseLanes | n,
			cachePool: o
		}), r.memoizedState = a, r.childLanes = m_(e, s, n), t.memoizedState = f_, n_(e.child, r)) : (Sf(t), n = e.child, e = n.sibling, n = Ec(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && ((s = t.deletions) === null ? (t.deletions = [e], t.flags |= 16) : s.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function g_(e, t) {
		return t = __({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function __(e, t) {
		return e = wc(22, e, null, t), e.lanes = 0, e;
	}
	function v_(e, t, n) {
		return ef(t, e.child, null, n), e = g_(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function y_(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), du(e.return, t, n);
	}
	function b_(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && rp(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function x_(e, t, n, r, i, a) {
		var o = e.memoizedState;
		o === null ? e.memoizedState = {
			isBackwards: t,
			rendering: null,
			renderingStartTime: 0,
			last: r,
			tail: n,
			tailMode: i,
			treeForkCount: a
		} : (o.isBackwards = t, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = n, o.tailMode = i, o.treeForkCount = a);
	}
	function S_(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function C_(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = ep.current;
		if (t.flags & 128) return tp(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, tp(t, o), i === "backwards" && e !== null ? (S_(e), wg(e, t, r, n), S_(e)) : wg(e, t, r, n), r = B ? dl : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && y_(e, n, t);
			else if (e.tag === 19) y_(e, n, t);
			else if (e.child !== null) {
				e.child.return = e, e = e.child;
				continue;
			}
			if (e === t) break;
			for (; e.sibling === null;) {
				if (e.return === null || e.return === t) break e;
				e = e.return;
			}
			e.sibling.return = e.return, e = e.sibling;
		}
		switch (i) {
			case "backwards":
				(n = b_(t.child)) === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, S_(t)), x_(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if ((e = i.alternate) !== null && rp(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				x_(t, !0, n, null, a, r);
				break;
			case "together":
				x_(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: (n = b_(t.child)) === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), x_(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function w_(e, t, n) {
		var r = t.pendingProps;
		return V(t, t.type, r.value), wg(e, t, r.children, n), t.child;
	}
	function T_(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), Ty |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (pu(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = Ec(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Ec(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function E_(e, t) {
		return (e.lanes & t) !== 0 || !!((e = e.dependencies) !== null && mu(e));
	}
	function e1(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Cg = !0;
			else {
				if (!E_(e, n) && !(t.flags & 128)) return Cg = !1, function(e, t, n) {
					switch (t.tag) {
						case 3:
							Te(t, t.stateNode.containerInfo), V(t, Su, e.memoizedState.cache), iu();
							break;
						case 27:
						case 5:
							et(t);
							break;
						case 4:
							Te(t, t.stateNode.containerInfo);
							break;
						case 10:
							V(t, t.type, t.memoizedProps.value);
							break;
						case 31:
							if (t.memoizedState !== null) return t.flags |= 128, Cf(t), null;
							break;
						case 13:
							var r = t.memoizedState;
							if (r !== null) {
								if (r.dehydrated !== null) return Sf(t), t.flags |= 128, null;
								r = pu(e, t, n, !1);
								var i = t.child.childLanes;
								return r || (n & i) !== 0 ? h_(e, t, n) : (Sf(t), (e = T_(e, t, n)) === null ? null : e.sibling);
							}
							Sf(t);
							break;
						case 19:
							if (t.flags & 128) return C_(e, t, n);
							if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (pu(e, t, n, !1), (n & t.childLanes) !== 0), i) {
								if (r) return C_(e, t, n);
								t.flags |= 128;
							}
							if ((i = t.memoizedState) !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), tp(t, ep.current), r) break;
							return null;
						case 22: return t.lanes = 0, t_(e, t, n, t.pendingProps);
						case 24: V(t, Su, e.memoizedState.cache);
					}
					return T_(e, t, n);
				}(e, t, n);
				Cg = !!(e.flags & 131072);
			}
		} else Cg = !1, B && t.flags & 1048576 && vl(t, dl, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = _d(t.elementType), t.type = e, typeof e == "function") Tc(e) ? (r = fg(e, r), t.tag = 1, t = u_(null, t, e, r, n)) : (t.tag = 0, t = c_(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === te) {
								t.tag = 11, t = Tg(null, t, e, r, n);
								break e;
							}
							if (a === re) {
								t.tag = 14, t = Eg(null, t, e, r, n);
								break e;
							}
							if (a === M) {
								t.tag = 10, t.type = e, t = w_(null, t, n);
								break e;
							}
						}
						throw t = pe(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return c_(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = fg(r, t.pendingProps), u_(e, t, r, a, n);
			case 3:
				e: {
					if (Te(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, af(e, t), ff(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, V(t, Su, r), r !== o.cache && fu(t, [Su], n, !0), df(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = d_(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = sl(Error(i(424)), t), ou(a), t = d_(e, t, r, n);
							break e;
						}
						for (e = (e = t.stateNode.containerInfo).nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, Cl = v8(e.firstChild), Sl = t, B = !0, wl = null, Tl = !0, n = tf(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (iu(), r === a) {
							t = T_(e, t, n);
							break e;
						}
						wg(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return s_(e, t), e === null ? (n = ix(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : B || (t.stateNode = T6(t.type, t.pendingProps, Ce.current, t)) : t.memoizedState = ix(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return et(t), e === null && B && (r = t.stateNode = S8(t.type, t.pendingProps, Ce.current), Sl = t, Tl = !0, a = Cl, sb(t.type) ? (y8 = a, Cl = v8(r.firstChild)) : Cl = a), wg(e, t, t.pendingProps.children, n), s_(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && B && ((a = r = Cl) && ((r = f8(r, t.type, t.pendingProps, Tl)) === null ? a = !1 : (t.stateNode = r, Sl = t, Cl = v8(r.firstChild), Tl = !1, a = !0)), a || eu(t)), et(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, E6(a, o) ? r = null : s !== null && E6(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = gp(e, t, yp, null, null, n), r5._currentValue = a), s_(e, t), wg(e, t, r, n), t.child;
			case 6: return e === null && B && ((e = n = Cl) && ((n = p8(n, t.pendingProps, Tl)) === null ? e = !1 : (t.stateNode = n, Sl = t, Cl = null, e = !0)), e || eu(t)), null;
			case 13: return h_(e, t, n);
			case 4: return Te(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = ef(t, null, r, n) : wg(e, t, r, n), t.child;
			case 11: return Tg(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, s_(e, t), wg(e, t, r, n), t.child;
			case 8:
			case 12: return wg(e, t, t.pendingProps.children, n), t.child;
			case 10: return w_(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, hu(t), a = gu(a), r = r(a), t.flags |= 1, wg(e, t, r, n), t.child;
			case 14: return Eg(e, t, t.type, t.pendingProps, n);
			case 15: return e_(e, t, t.type, t.pendingProps, n);
			case 19: return C_(e, t, n);
			case 31: return o_(e, t, n);
			case 22: return t_(e, t, n, t.pendingProps);
			case 24: return hu(t), r = gu(Su), e === null ? ((a = cd()) === null && (a = _y, o = Cu(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, rf(t), V(t, Su, a)) : ((e.lanes & n) !== 0 && (af(e, t), ff(t, null, null, n), df()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, V(t, Su, r), r !== a.cache && fu(t, [Su], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), V(t, Su, r))), wg(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), (r = t.pendingProps).name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : B && yl(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : s_(e, t), wg(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function t1(e) {
		e.flags |= 4;
	}
	function n1(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? vx(t, r) : vx(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (c4()) e.flags |= 8192;
				else throw vd = md, fd;
			}
		} else e.flags &= -16777217;
	}
	function r1(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !yx(t)) {
			if (c4()) e.flags |= 8192;
			else throw vd = md, fd;
		}
	}
	function i1(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : ln(), e.lanes |= t, n2 |= t);
	}
	function a1(e, t) {
		if (!B) switch (e.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var n = e.tail, r = null; n !== null;) n.alternate !== null && (r = n), n = n.sibling;
				r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
				break;
			default:
				for (t = e.tail, n = null; t !== null;) t.alternate !== null && (n = t), t = t.sibling;
				n === null ? e.tail = null : n.sibling = null;
		}
	}
	function o1(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function s1(e, t, n) {
		var r = t.pendingProps;
		switch (bl(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14:
			case 1: return o1(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), uu(Su), Ee(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (ru(t) ? t1(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, au())), o1(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (t1(t), o === null ? (o1(t), n1(t, a, null, r, n)) : (o1(t), r1(t, o))) : o ? o === e.memoizedState ? (o1(t), t.flags &= -16777217) : (t1(t), o1(t), r1(t, o)) : ((e = e.memoizedProps) !== r && t1(t), o1(t), n1(t, a, e, r, n)), null;
			case 27:
				if (tt(t), n = Ce.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && t1(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return o1(t), t.subtreeFlags &= -33554433, null;
					}
					e = xe.current, ru(t) ? tu(t, e) : (e = S8(a, r, n), t.stateNode = e, t1(t));
				}
				return o1(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (tt(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && t1(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return o1(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = xe.current, ru(t)) tu(t, o);
					else {
						var s = S6(Ce.current);
						switch (o) {
							case 1:
								o = s.createElementNS("http://www.w3.org/2000/svg", a);
								break;
							case 2:
								o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
								break;
							default: switch (a) {
								case "svg":
									o = s.createElementNS("http://www.w3.org/2000/svg", a);
									break;
								case "math":
									o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
									break;
								case "script":
									o = s.createElement("div"), o.innerHTML = "<script><\/script>", o = o.removeChild(o.firstChild);
									break;
								case "select":
									o = typeof r.is == "string" ? s.createElement("select", { is: r.is }) : s.createElement("select"), r.multiple ? o.multiple = !0 : r.size && (o.size = r.size);
									break;
								default: o = typeof r.is == "string" ? s.createElement(a, { is: r.is }) : s.createElement(a);
							}
						}
						o[bn] = t, o[xn] = r;
						e: for (s = t.child; s !== null;) {
							if (s.tag === 5 || s.tag === 6) o.appendChild(s.stateNode);
							else if (s.tag !== 4 && s.tag !== 27 && s.child !== null) {
								s.child.return = s, s = s.child;
								continue;
							}
							if (s === t) break;
							for (; s.sibling === null;) {
								if (s.return === null || s.return === t) break e;
								s = s.return;
							}
							s.sibling.return = s.return, s = s.sibling;
						}
						switch (t.stateNode = o, g6(o, a, r), a) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								r = !!r.autoFocus;
								break;
							case "img":
								r = !0;
								break;
							default: r = !1;
						}
						r && t1(t);
					}
				}
				return o1(t), t.subtreeFlags &= -33554433, n1(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && t1(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = Ce.current, ru(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, (a = Sl) !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[bn] = t, (e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || m6(e.nodeValue, n))) || eu(t, !0);
					} else e = S6(e).createTextNode(r), e[bn] = t, t.stateNode = e;
				}
				return o1(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = ru(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(557));
							e[bn] = t;
						} else iu(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						o1(t), e = !1;
					} else n = au(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (Ef(t), t) : (Ef(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return o1(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = ru(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, !(a = a === null ? null : a.dehydrated)) throw Error(i(317));
							a[bn] = t;
						} else iu(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						o1(t), a = !1;
					} else a = au(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (Ef(t), t) : (Ef(t), null);
				}
				return Ef(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), i1(t, t.updateQueue), o1(t), null);
			case 4: return Ee(), e === null && i6(t.stateNode.containerInfo), t.flags |= 67108864, o1(t), null;
			case 10: return uu(t.type), o1(t), null;
			case 19:
				if (np(t), (r = t.memoizedState) === null) return o1(t), null;
				if (a = !!(t.flags & 128), (o = r.rendering) === null) {
					if (a) a1(r, !1);
					else {
						if (wy !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if ((o = rp(e)) !== null) {
								for (t.flags |= 128, a1(r, !1), e = o.updateQueue, t.updateQueue = e, i1(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) el(n, e), n = n.sibling;
								return tp(t, ep.current & 1 | 2), B && _l(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && pt() > c2 && (t.flags |= 128, a = !0, a1(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if ((e = rp(o)) !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, i1(t, e), a1(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !B) return o1(t), null;
						} else 2 * pt() - r.renderingStartTime > c2 && n !== 536870912 && (t.flags |= 128, a = !0, a1(r, !1), t.lanes = 4194304);
					}
					r.isBackwards ? (o.sibling = t.child, t.child = o) : ((e = r.last) === null ? t.child = o : e.sibling = o, r.last = o);
				}
				if (r.tail !== null) {
					e = r.tail;
					e: {
						for (n = e; n !== null;) {
							if (n.alternate !== null) {
								n = !1;
								break e;
							}
							n = n.sibling;
						}
						n = !0;
					}
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = pt(), e.sibling = null, o = ep.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || B ? tp(t, o) : (n = o, be(bf, t), be(ep, n), xf === null && (xf = t)), B && _l(t, r.treeForkCount), e;
				}
				return o1(t), null;
			case 22:
			case 23: return Ef(t), yf(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (o1(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : o1(t), (n = t.updateQueue) !== null && i1(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && ye(sd), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), uu(Su), o1(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, o1(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function c1(e, t) {
		switch (bl(t), t.tag) {
			case 1: return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return uu(Su), Ee(), (e = t.flags) & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return tt(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (Ef(t), t.alternate === null) throw Error(i(340));
					iu();
				}
				return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (Ef(t), (e = t.memoizedState) !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					iu();
				}
				return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return np(t), (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, (e = t.memoizedState) !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Ee(), null;
			case 10: return uu(t.type), null;
			case 22:
			case 23: return Ef(t), yf(), e !== null && ye(sd), (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return uu(Su), null;
			default: return null;
		}
	}
	function l1(e, t) {
		switch (bl(t), t.tag) {
			case 3:
				uu(Su), Ee();
				break;
			case 26:
			case 27:
			case 5:
				tt(t);
				break;
			case 4:
				Ee();
				break;
			case 31:
				t.memoizedState !== null && Ef(t);
				break;
			case 13:
				Ef(t);
				break;
			case 19:
				np(t);
				break;
			case 10:
				uu(t.type);
				break;
			case 22:
			case 23:
				Ef(t), yf(), e !== null && ye(sd);
				break;
			case 24: uu(Su);
		}
	}
	function u1(e, t) {
		try {
			var n = t.updateQueue, r = n === null ? null : n.lastEffect;
			if (r !== null) {
				var i = r.next;
				n = i;
				do {
					if ((n.tag & e) === e) {
						r = void 0;
						var a = n.create, o = n.inst;
						r = a(), o.destroy = r;
					}
					n = n.next;
				} while (n !== i);
			}
		} catch (e) {
			r3(t, t.return, e);
		}
	}
	function d1(e, t, n) {
		try {
			var r = t.updateQueue, i = r === null ? null : r.lastEffect;
			if (i !== null) {
				var a = i.next;
				r = a;
				do {
					if ((r.tag & e) === e) {
						var o = r.inst, s = o.destroy;
						if (s !== void 0) {
							o.destroy = void 0, i = t;
							var c = n, l = s;
							try {
								l();
							} catch (e) {
								r3(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			r3(t, t.return, e);
		}
	}
	function f1(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				mf(t, n);
			} catch (t) {
				r3(e, e.return, t);
			}
		}
	}
	function p1(e, t, n) {
		n.props = fg(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			r3(e, t, n);
		}
	}
	function m1(e, t) {
		try {
			var n = e.ref;
			if (n !== null) {
				switch (e.tag) {
					case 26:
					case 27:
					case 5:
						var r = e.stateNode;
						break;
					case 30:
						var i = e.stateNode, a = lc(e.memoizedProps, i);
						(i.ref === null || i.ref.name !== a) && (i.ref = vb(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new yb(e);
							d(e.child, !1, s8, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			r3(e, t, n);
		}
	}
	function h1(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				r3(e, t, n);
			} finally {
				e.refCleanup = null, (e = e.alternate) != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				r3(e, t, n);
			}
			else n.current = null;
		}
	}
	function g1(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) l8(e.stateNode, t[n]);
	}
	function _1(e) {
		for (var t = e.return; t !== null && (b1(t) && l8(e.stateNode, t.stateNode), !y1(t));) t = t.return;
	}
	function v1(e) {
		for (var t = e.return; t !== null && (b1(t) && u8(e.stateNode, t.stateNode), !y1(t));) t = t.return;
	}
	function y1(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function b1(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function x1(e) {
		var t = e.type, n = e.memoizedProps, r = e.stateNode;
		try {
			switch (t) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					n.autoFocus && r.focus();
					break;
				case "img": n.src ? r.src = n.src : n.srcSet && (r.srcset = n.srcSet);
			}
		} catch (t) {
			r3(e, e.return, t);
		}
	}
	function S1(e, t, n) {
		try {
			var r = e.stateNode;
			v6(r, e.type, n, t), r[xn] = t;
		} catch (t) {
			r3(e, e.return, t);
		}
	}
	function C1(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && sb(e.type) || e.tag === 4;
	}
	function w1(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || C1(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && sb(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function T1(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : ((t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).appendChild(i), (n = n._reactRootContainer) != null || t.onclick !== null || (t.onclick = pi)), g1(e, r), hr = !0;
		else if (i !== 4 && (i === 27 && (g1(e, r), r = null, sb(e.type) && (n = e.stateNode, t = null)), (e = e.child) !== null)) for (T1(e, t, n, r), e = e.sibling; e !== null;) T1(e, t, n, r), e = e.sibling;
	}
	function E1(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), g1(e, r), hr = !0;
		else if (i !== 4 && (i === 27 && (g1(e, r), r = null, sb(e.type) && (n = e.stateNode)), (e = e.child) !== null)) for (E1(e, t, n, r), e = e.sibling; e !== null;) E1(e, t, n, r), e = e.sibling;
	}
	function e0(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			g6(t, r, n), t[bn] = e, t[xn] = n;
		} catch (t) {
			r3(e, e.return, t);
		}
	}
	var t0 = !1, n0 = null;
	function r0(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (t0 = !0);
	}
	var i0 = null;
	function a0() {
		var e = i0;
		return i0 = null, e;
	}
	var o0 = 0;
	function s0(e, t, n, r, i) {
		return o0 = 0, c0(e.child, t, n, r, i);
	}
	function c0(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = pb(o);
					r.push(s), s.view && (a = !0);
				} else a || pb(o).view && (a = !0);
				t0 = !0, ub(o, o0 === 0 ? t : t + "_" + o0, n), o0++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || c0(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function l0(e, t) {
		for (; e !== null;) e.tag === 5 ? db(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || l0(e.child, t), e = e.sibling;
	}
	function u0(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (u0(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				(t = dc(t.default, t.share)) !== "none" && (s0(e, n, t, null, !1) || l0(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function d0(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = lc(r, n), a = dc(r.default, n.paired ? r.share : r.enter);
			a === "none" ? u0(e) : s0(e, i, a, null, !1) ? (u0(e), n.paired || t || T2(e, r.onEnter)) : l0(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) d0(e, t), e = e.sibling;
		else u0(e);
	}
	function f0(e) {
		if (n0 !== null && n0.size !== 0) {
			var t = n0;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = dc(n.default, n.share);
								if (a !== "none" && (s0(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, T2(e, n.onShare)) : l0(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					f0(e);
				}
				e = e.sibling;
			}
		}
	}
	function p0(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = lc(t, e.stateNode), r = n0 === null ? void 0 : n0.get(n), i = dc(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (s0(e, n, i, null, !1) ? r === void 0 ? T2(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, n0.delete(n), T2(e, t.onShare)) : l0(e.child, !1)), n0 !== null && f0(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) p0(e), e = e.sibling;
		else n0 !== null && f0(e);
	}
	function m0(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = lc(t, e.stateNode);
				t = dc(t.default, t.update), e.flags &= -5, t !== "none" && s0(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && m0(e);
			e = e.sibling;
		}
	}
	function h0(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, l0(e.child, !1));
				}
				h0(e);
			}
			e = e.sibling;
		}
	}
	function g0(e) {
		if (e.tag === 30) e.stateNode.paired = null, l0(e.child, !1), h0(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) g0(e), e = e.sibling;
		else h0(e);
	}
	function _0(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? l0(e.child, !1) : e.subtreeFlags & 33554432 && _0(e), e = e.sibling;
	}
	function v0(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && o0 < a.length) {
					var l = a[o0], u = pb(c);
					(l.view || u.view) && (s = !0);
					var d;
					if (d = !(e.flags & 4)) {
						if (u.clip) d = !0;
						else {
							d = l.rect;
							var f = u.rect;
							d = d.y !== f.y || d.x !== f.x || d.height !== f.height || d.width !== f.width;
						}
					}
					d && (e.flags |= 4), u.abs ? u = !l.abs : (l = l.rect, u = u.rect, u = l.height !== u.height || l.width !== u.width), u && (e.flags |= 32);
				} else e.flags |= 32;
				e.flags & 4 && ub(c, o0 === 0 ? n : n + "_" + o0, i), s && e.flags & 4 || (i0 === null && (i0 = []), i0.push(c, o0 === 0 ? r : r + "_" + o0, t.memoizedProps)), o0++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : v0(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function y0(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = lc(n, r), a = dc(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(mb);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				o0 = 0, i = v0(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || T2(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && y0(e, t);
			e = e.sibling;
		}
	}
	var b0 = !1, x0 = !1, S0 = !1, C0 = !1, w0 = typeof WeakSet == "function" ? WeakSet : Set, T0 = null, E0 = !1, ev = !1, tv = !1, nv = !1;
	function rv(e, t, n) {
		if (e = e.containerInfo, b6 = u5, e = fs(e), ps(e)) {
			if ("selectionStart" in e) var r = {
				start: e.selectionStart,
				end: e.selectionEnd
			};
			else e: {
				r = (r = e.ownerDocument) && r.defaultView || window;
				var i = r.getSelection && r.getSelection();
				if (i && i.rangeCount !== 0) {
					r = i.anchorNode;
					var a = i.anchorOffset, o = i.focusNode;
					i = i.focusOffset;
					try {
						r.nodeType, o.nodeType;
					} catch {
						r = null;
						break e;
					}
					var s = 0, c = -1, l = -1, u = 0, d = 0, f = e, p = null;
					t: for (;;) {
						for (var m; f !== r || a !== 0 && f.nodeType !== 3 || (c = s + a), f !== o || i !== 0 && f.nodeType !== 3 || (l = s + i), f.nodeType === 3 && (s += f.nodeValue.length), (m = f.firstChild) !== null;) p = f, f = m;
						for (;;) {
							if (f === e) break t;
							if (p === r && ++u === a && (c = s), p === o && ++d === i && (l = s), (m = f.nextSibling) !== null) break;
							f = p, p = f.parentNode;
						}
						f = m;
					}
					r = c === -1 || l === -1 ? null : {
						start: c,
						end: l
					};
				} else r = null;
			}
			r ||= {
				start: 0,
				end: 0
			};
		} else r = null;
		for (x6 = {
			focusedElem: e,
			selectionRange: r
		}, u5 = !1, n = (n & 335544064) === n, T0 = t, t = n ? 9270 : 1024; T0 !== null;) {
			if (e = T0, n && (r = e.deletions) !== null) for (a = 0; a < r.length; a++) n && p0(r[a]);
			if (e.alternate === null && e.flags & 2) n && r0(e), iv(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && p0(r), iv(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && r0(e), iv(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, T0 = r) : (n && m0(e), iv(n));
			}
		}
		n0 = null;
	}
	function iv(e) {
		for (; T0 !== null;) {
			var t = T0, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = fg(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							r3(t, t.return, e);
						}
					}
					break;
				case 3:
					if (a & 1024) {
						if (r = t.stateNode.containerInfo, (n = r.nodeType) === 9) d8(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								d8(r);
								break;
							default: r.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					n && r !== null && (n = lc(r.memoizedProps, r.stateNode), a = t.memoizedProps, (a = dc(a.default, a.update)) !== "none" && s0(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if ((r = t.sibling) !== null) {
				r.return = t.return, T0 = r;
				break;
			}
			T0 = t.return;
		}
	}
	function av(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				wv(e, n), r & 4 && u1(5, n);
				break;
			case 1:
				if (wv(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						r3(n, n.return, e);
					}
					else {
						var i = fg(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							r3(n, n.return, e);
						}
					}
				}
				r & 64 && f1(n), r & 512 && m1(n, n.return);
				break;
			case 3:
				if (wv(e, n), r & 64 && (e = n.updateQueue) !== null) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
						case 1: t = n.child.stateNode;
					}
					try {
						mf(e, t);
					} catch (e) {
						r3(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && e0(n);
			case 26:
			case 5:
				wv(e, n), t === null && r & 4 && x1(n), r & 512 && m1(n, n.return);
				break;
			case 12:
				wv(e, n);
				break;
			case 31:
				wv(e, n), r & 4 && mv(e, n);
				break;
			case 13:
				wv(e, n), r & 4 && hv(e, n), r & 64 && (e = n.memoizedState) !== null && (e = e.dehydrated) !== null && (n = s3.bind(null, n), _8(e, n));
				break;
			case 22:
				if (!(r = n.memoizedState !== null || b0)) {
					var a = t !== null && t.memoizedState !== null || x0;
					t = b0, i = x0, b0 = r, (x0 = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Ev(e, n, r)) : wv(e, n), b0 = t, x0 = i;
				}
				break;
			case 30:
				wv(e, n), r & 512 && m1(n, n.return);
				break;
			case 7: r & 512 && m1(n, n.return);
			default: wv(e, n);
		}
	}
	function ov(e, t) {
		for (e = e.child; e !== null;) sv(e, t), e = e.sibling;
	}
	function sv(e, t) {
		switch (e.tag) {
			case 5:
			case 26:
				try {
					var n = e.stateNode;
					if (t) {
						var r = n.style;
						typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
					} else {
						var i = e.stateNode, a = e.memoizedProps.style, o = a != null && a.hasOwnProperty("display") ? a.display : null;
						i.style.display = o == null || typeof o == "boolean" ? "" : ("" + o).trim();
					}
				} catch (t) {
					r3(e, e.return, t);
				}
				cv(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, hr = !0;
				} catch (t) {
					r3(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? lb(s, !0) : lb(e.stateNode, !1);
				} catch (t) {
					r3(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && ov(e, t);
				break;
			default: ov(e, t);
		}
	}
	function cv(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						sv(n, r);
						break e;
					case 22:
						n.memoizedState === null && cv(n, r);
						break e;
					default: cv(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function lv(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, lv(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode) !== null && nr(t), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var uv = null, dv = !1;
	function fv(e, t, n) {
		for (n = n.child; n !== null;) pv(e, t, n), n = n.sibling;
	}
	function pv(e, t, n) {
		if (Ct && typeof Ct.onCommitFiberUnmount == "function") try {
			Ct.onCommitFiberUnmount(St, n);
		} catch {}
		switch (n.tag) {
			case 26:
				x0 || h1(n, t), fv(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !x0 && (n = n.stateNode).parentNode.removeChild(n);
				break;
			case 27:
				x0 || h1(n, t), v1(n);
				var r = uv, i = dv;
				sb(n.type) && (uv = n.stateNode, dv = !1), fv(e, t, n), C8(n.stateNode, n.type, n.memoizedProps), uv = r, dv = i;
				break;
			case 5: x0 || h1(n, t), v1(n);
			case 6:
				if (n.tag === 6 && v1(n), r = uv, i = dv, uv = null, fv(e, t, n), uv = r, dv = i, uv !== null) {
					if (dv) try {
						(uv.nodeType === 9 ? uv.body : uv.nodeName === "HTML" ? uv.ownerDocument.body : uv).removeChild(n.stateNode), hr = !0;
					} catch (e) {
						r3(n, t, e);
					}
					else try {
						uv.removeChild(n.stateNode), hr = !0;
					} catch (e) {
						r3(n, t, e);
					}
				}
				break;
			case 18:
				uv !== null && (dv ? (e = uv, cb(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), s7(e)) : cb(uv, n.stateNode));
				break;
			case 4:
				r = uv, i = dv, uv = n.stateNode.containerInfo, dv = !0, fv(e, t, n), uv = r, dv = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				d1(2, n, t), x0 || d1(4, n, t), fv(e, t, n);
				break;
			case 1:
				x0 || (h1(n, t), typeof (r = n.stateNode).componentWillUnmount == "function" && p1(n, t, r)), fv(e, t, n);
				break;
			case 21:
				fv(e, t, n);
				break;
			case 22:
				x0 = (r = x0) || n.memoizedState !== null, fv(e, t, n), x0 = r;
				break;
			case 30:
				h1(n, t), fv(e, t, n);
				break;
			case 7:
				x0 || h1(n, t), fv(e, t, n);
				break;
			default: fv(e, t, n);
		}
	}
	function mv(e, t) {
		if (t.memoizedState === null && (e = t.alternate) !== null && (e = e.memoizedState) !== null) {
			e = e.dehydrated;
			try {
				s7(e);
			} catch (e) {
				r3(t, t.return, e);
			}
		}
	}
	function hv(e, t) {
		if (t.memoizedState === null && (e = t.alternate) !== null && (e = e.memoizedState) !== null && (e = e.dehydrated) !== null) try {
			s7(e);
		} catch (e) {
			r3(t, t.return, e);
		}
	}
	function gv(e, t) {
		var n = function(e) {
			switch (e.tag) {
				case 31:
				case 13:
				case 19:
					var t = e.stateNode;
					return t === null && (t = e.stateNode = new w0()), t;
				case 22: return e = e.stateNode, (t = e._retryCache) === null && (t = e._retryCache = new w0()), t;
				default: throw Error(i(435, e.tag));
			}
		}(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = c3.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function _v(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			e: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (sb(l.type)) {
							uv = l.stateNode, dv = !1;
							break e;
						}
						break;
					case 5:
						uv = l.stateNode, dv = !1;
						break e;
					case 3:
					case 4:
						uv = l.stateNode.containerInfo, dv = !0;
						break e;
				}
				l = l.return;
			}
			if (uv === null) throw Error(i(160));
			pv(s, c, o), uv = null, dv = !1, (s = o.alternate) !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) yv(t, e, n), t = t.sibling;
	}
	var vv = null;
	function yv(e, t, n) {
		var r = e.alternate, a = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (a & 4 && (r = e.updateQueue, (r = r === null ? null : r.events) !== null)) for (var o = 0; o < r.length; o++) {
					var s = r[o];
					s.ref.impl = s.nextImpl;
				}
				_v(t, e, n), bv(e), a & 4 && (d1(3, e, e.return), u1(3, e), d1(5, e, e.return));
				break;
			case 1:
				_v(t, e, n), bv(e), a & 512 && (x0 || r === null || h1(r, r.return)), a & 64 && b0 && (e = e.updateQueue) !== null && (t = e.callbacks) !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t));
				break;
			case 26:
				if (o = vv, _v(t, e, n), bv(e), a & 512 && (x0 || r === null || h1(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (b0) e.stateNode = T6(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									e: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										t: switch (t) {
											case "title":
												(!(r = a.getElementsByTagName("title")[0]) || r[er] || r[bn] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), g6(r, t, n), r[bn] = e, sr(r), t = r;
												break e;
											case "link":
												if (o = gx("link", "href", a).get(t + (n.href || ""))) {
													for (s = 0; s < o.length; s++) if ((r = o[s]).getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), g6(r, t, n), a.head.appendChild(r);
												break;
											case "meta":
												if (o = gx("meta", "content", a).get(t + (n.content || ""))) {
													for (s = 0; s < o.length; s++) if ((r = o[s]).getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), g6(r, t, n), a.head.appendChild(r);
												break;
											default: throw Error(i(468, t));
										}
										r[bn] = e, sr(r), t = r;
									}
									e.stateNode = t;
								}
							} else b0 || _x(o, e.type, e.stateNode);
						} else e.stateNode = dx(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && S1(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode) === null || x0 || t.parentNode.removeChild(t) : a.count--, n === null ? b0 || _x(o, e.type, e.stateNode) : dx(o, n, e.memoizedProps));
				}
				break;
			case 27:
				_v(t, e, n), bv(e), a & 512 && (x0 || r === null || h1(r, r.return)), r !== null && a & 4 && S1(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = S0, S0 = !1, _v(t, e, n), S0 = o, bv(e), a & 512 && (x0 || r === null || h1(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						ai(t, ""), hr = !0;
					} catch (t) {
						r3(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, S1(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (C0 = !0);
				break;
			case 6:
				if (_v(t, e, n), bv(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, hr = !0;
					} catch (t) {
						r3(e, e.return, t);
					}
				}
				break;
			case 3:
				if (hr = !1, hx = null, o = vv, vv = ex(t.containerInfo), _v(t, e, n), vv = o, bv(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					s7(t.containerInfo);
				} catch (t) {
					r3(e, e.return, t);
				}
				C0 && (C0 = !1, xv(e)), hr = !1;
				break;
			case 4:
				a = S0, S0 = b0, r = gr(), o = vv, vv = ex(e.stateNode.containerInfo), _v(t, e, n), bv(e), vv = o, hr && ev && (tv = !0), hr = r, S0 = a;
				break;
			case 12:
				_v(t, e, n), bv(e);
				break;
			case 31:
				_v(t, e, n), bv(e), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, gv(e, t));
				break;
			case 13:
				_v(t, e, n), bv(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (o2 = pt()), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, gv(e, t));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = b0, l = x0, u = S0;
				b0 = c || o, S0 = u || o, x0 = l || s, _v(t, e, n), x0 = l, S0 = u, b0 = c, bv(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || b0 || x0 || (t = s || x0, n = b0, r = x0, b0 = o || b0, x0 = t, Tv(e, 2), b0 = n, x0 = r), !o && S0 || ov(e, o)), a & 4 && (t = e.updateQueue) !== null && (n = t.retryQueue) !== null && (t.retryQueue = null, gv(e, n));
				break;
			case 19:
				_v(t, e, n), bv(e), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, gv(e, t));
				break;
			case 30:
				a & 512 && (x0 || r === null || h1(r, r.return)), a = gr(), o = ev, s = (n & 335544064) === n, c = e.memoizedProps, ev = s && dc(c.default, c.update) !== "none", _v(t, e, n), bv(e), s && r !== null && hr && (e.flags |= 4), ev = o, hr = a;
				break;
			case 21: break;
			case 7: a & 512 && (x0 || r === null || h1(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: _v(t, e, n), bv(e);
		}
	}
	function bv(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (C1(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (b1(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (y1(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						E1(e, w1(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (ai(l, ""), n.flags &= -33), E1(e, w1(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						T1(e, w1(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				r3(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function xv(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			xv(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, u5 = !0, t.reset(), u5 = !1), e = e.sibling;
		}
	}
	function Sv(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Cv(t, e), t = t.sibling;
		else y0(t, !1);
	}
	function Cv(e, t) {
		var n = e.alternate;
		if (n === null) d0(e, !1);
		else switch (e.tag) {
			case 3:
				if (nv = E0 = !1, a0(), Sv(t, e), !E0 && !tv) {
					if ((e = i0) !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						db(n, e[r + 2]), (n = n.ownerDocument.documentElement) !== null && n.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + i + ")"
						});
					}
					e = t.containerInfo, (e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement) !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), e.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					})), nv = !0;
				}
				i0 = null;
				break;
			case 5:
				Sv(t, e);
				break;
			case 4:
				r = E0, E0 = !1, Sv(t, e), E0 && (tv = !0), E0 = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Sv(t, e) : d0(e, !1));
				break;
			case 30:
				r = E0, i = a0(), E0 = !1, Sv(t, e), E0 && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = lc(a, o), o = lc(n.memoizedProps, o);
				var s = dc(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, o0 = 0, t = v0(e, n, t, o, s, a, !0), o0 !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (T2(e, e.memoizedProps.onUpdate), i0 = i) : i !== null && (i.push.apply(i, i0), i0 = i), E0 = e.flags & 32 ? !0 : r;
				break;
			default: Sv(t, e);
		}
	}
	function wv(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) av(e, t.alternate, t), t = t.sibling;
	}
	function Tv(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					d1(4, n, n.return), Tv(n, r);
					break;
				case 1:
					h1(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && p1(n, n.return, i), Tv(n, r);
					break;
				case 27: r & 2 && C8(n.stateNode, n.type, n.memoizedProps);
				case 5:
					h1(n, n.return), n.tag !== 5 && n.tag !== 27 || v1(n), Tv(n, r);
					break;
				case 6:
					v1(n);
					break;
				case 26:
					h1(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || x0 || i.parentNode.removeChild(i), Tv(n, r);
					break;
				case 22:
					n.memoizedState === null && Tv(n, r);
					break;
				case 30:
					h1(n, n.return), Tv(n, r);
					break;
				case 7: h1(n, n.return);
				default: Tv(n, r);
			}
			e = e.sibling;
		}
	}
	function Ev(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					Ev(i, a, n), u1(4, a);
					break;
				case 1:
					if (Ev(i, a, n), r = a, typeof (i = r.stateNode).componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						r3(r, r.return, e);
					}
					if (r = a, (i = r.updateQueue) !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) pf(l[i], c);
						} catch (e) {
							r3(r, r.return, e);
						}
					}
					s && o & 64 && f1(a), m1(a, a.return);
					break;
				case 27: n & 2 && e0(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || _1(a), Ev(i, a, n), s && r === null && o & 4 && x1(a), m1(a, a.return);
					break;
				case 6:
					_1(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || b0 || _x(ex(c.ownerDocument), a.type, c), Ev(i, a, n), s && r === null && o & 4 && x1(a), m1(a, a.return);
					break;
				case 12:
					Ev(i, a, n);
					break;
				case 31:
					Ev(i, a, n), s && o & 4 && mv(i, a);
					break;
				case 13:
					Ev(i, a, n), s && o & 4 && hv(i, a);
					break;
				case 22:
					a.memoizedState === null && Ev(i, a, n), m1(a, a.return);
					break;
				case 30:
					Ev(i, a, n), m1(a, a.return);
					break;
				case 7: m1(a, a.return);
				default: Ev(i, a, n);
			}
			t = t.sibling;
		}
	}
	function ey(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && wu(n));
	}
	function ty(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), (t = t.memoizedState.cache) !== e && (t.refCount++, e != null && wu(e));
	}
	function ny(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) ry(e, t, n, r), t = t.sibling;
		else i && _0(t);
	}
	function ry(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && g0(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				ny(e, t, n, r), a & 2048 && u1(9, t);
				break;
			case 1:
				ny(e, t, n, r);
				break;
			case 3:
				ny(e, t, n, r), i && nv && (e = e.containerInfo, (e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e).style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), (e = e.ownerDocument.documentElement) !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), (t = t.memoizedState.cache) !== a && (t.refCount++, a != null && wu(a)));
				break;
			case 12:
				if (a & 2048) {
					ny(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						r3(t, t.return, e);
					}
				} else ny(e, t, n, r);
				break;
			case 31:
			case 13:
				ny(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && g0(t), o._visibility & 2 ? ny(e, t, n, r) : (o._visibility |= 2, iy(e, t, n, r, !!(t.subtreeFlags & 10256)))) : (i && s !== null && s.memoizedState === null && g0(s), o._visibility & 2 ? ny(e, t, n, r) : ay(e, t)), a & 2048 && ey(s, t);
				break;
			case 24:
				ny(e, t, n, r), a & 2048 && ty(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate) !== null && (l0(a.child, !0), l0(t.child, !0)), ny(e, t, n, r);
				break;
			default: ny(e, t, n, r);
		}
	}
	function iy(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256), t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					iy(a, o, s, c, i), u1(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, iy(a, o, s, c, i)) : u._visibility & 2 ? iy(a, o, s, c, i) : ay(a, o), i && l & 2048 && ey(o.alternate, o);
					break;
				case 24:
					iy(a, o, s, c, i), i && l & 2048 && ty(o.alternate, o);
					break;
				default: iy(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function ay(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					ay(n, r), i & 2048 && ey(r.alternate, r);
					break;
				case 24:
					ay(n, r), i & 2048 && ty(r.alternate, r);
					break;
				default: ay(n, r);
			}
			t = t.sibling;
		}
	}
	var oy = 8192;
	function sy(e, t, n) {
		if (e.subtreeFlags & oy) for (e = e.child; e !== null;) cy(e, t, n), e = e.sibling;
	}
	function cy(e, t, n) {
		switch (e.tag) {
			case 26:
				sy(e, t, n), e.flags & oy && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && xx(n, e)) : Sx(n, vv, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				sy(e, t, n), e.flags & oy && (e = e.stateNode, (t & 335544128) === t && xx(n, e));
				break;
			case 3:
			case 4:
				var r = vv;
				vv = ex(e.stateNode.containerInfo), sy(e, t, n), vv = r;
				break;
			case 22:
				e.memoizedState === null && ((r = e.alternate) !== null && r.memoizedState !== null ? (r = oy, oy = 16777216, sy(e, t, n), oy = r) : sy(e, t, n));
				break;
			case 30:
				if ((e.flags & oy) !== 0 && (r = e.memoizedProps.name) != null && r !== "auto") {
					var i = e.stateNode;
					i.paired = null, n0 === null && (n0 = /* @__PURE__ */ new Map()), n0.set(r, i);
				}
				sy(e, t, n);
				break;
			default: sy(e, t, n);
		}
	}
	function ly(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child) !== null) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function uy(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				T0 = r, py(r, e);
			}
			ly(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) dy(e), e = e.sibling;
	}
	function dy(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				uy(e), e.flags & 2048 && d1(9, e, e.return);
				break;
			case 3:
			case 12:
				uy(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, fy(e)) : uy(e);
				break;
			default: uy(e);
		}
	}
	function fy(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				T0 = r, py(r, e);
			}
			ly(e);
		}
		for (e = e.child; e !== null;) {
			switch ((t = e).tag) {
				case 0:
				case 11:
				case 15:
					d1(8, t, t.return), fy(t);
					break;
				case 22:
					(n = t.stateNode)._visibility & 2 && (n._visibility &= -3, fy(t));
					break;
				default: fy(t);
			}
			e = e.sibling;
		}
	}
	function py(e, t) {
		for (; T0 !== null;) {
			var n = T0;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					d1(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: wu(n.memoizedState.cache);
			}
			if ((r = n.child) !== null) r.return = n, T0 = r;
			else for (n = e; T0 !== null;) {
				r = T0;
				var i = r.sibling, a = r.return;
				if (lv(r), r === n) {
					T0 = null;
					break;
				}
				if (i !== null) {
					i.return = a, T0 = i;
					break;
				}
				T0 = a;
			}
		}
	}
	var my = {
		getCacheForType: function(e) {
			var t = gu(Su), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return gu(Su).controller.signal;
		}
	}, hy = typeof WeakMap == "function" ? WeakMap : Map, gy = 0, _y = null, U = null, W = 0, vy = 0, yy = null, by = !1, xy = !1, Sy = !1, Cy = 0, wy = 0, Ty = 0, Ey = 0, e2 = 0, t2 = 0, n2 = 0, r2 = null, i2 = null, a2 = !1, o2 = 0, s2 = 0, c2 = 1e400, l2 = null, u2 = null, d2 = 0, f2 = null, p2 = null, m2 = 0, h2 = 0, g2 = null, _2 = null, v2 = null, y2 = null, b2 = null, x2 = 0, S2 = null;
	function C2() {
		return gy & 2 && W !== 0 ? W & -W : P.T === null ? _n() : S3();
	}
	function w2() {
		if (t2 === 0) {
			if (!(W & 536870912) || B) {
				var e = nn;
				!((nn <<= 1) & 3932160) && (nn = 262144), t2 = e;
			} else t2 = 536870912;
		}
		return (e = bf.current) !== null && (e.flags |= 32), t2;
	}
	function T2(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = vb(lc(e.memoizedProps, n))), y2 === null && (y2 = []), y2.push(t.bind(null, r));
		}
	}
	function E2(e, t, n) {
		(e === _y && (vy === 2 || vy === 9) || e.cancelPendingCommit !== null) && (o4(e, 0), r4(e, W, t2, !1)), dn(e, n), gy & 2 && e === _y || (e === _y && (!(gy & 2) && (Ey |= n), wy === 4 && r4(e, W, t2, !1)), h3(e));
	}
	function e4(e, t, n) {
		if (gy & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || sn(e, t), a = r ? function(e, t) {
			var n = gy;
			gy |= 2;
			var r = l4(), a = u4();
			_y !== e || W !== t ? (l2 = null, c2 = pt() + 500, o4(e, t)) : xy = sn(e, t);
			e: do
				try {
					if (vy !== 0 && U !== null) {
						t = U;
						var o = yy;
						t: switch (vy) {
							case 1:
								vy = 0, yy = null, _4(e, t, o, 1);
								break;
							case 2:
							case 9:
								if (hd(o)) {
									vy = 0, yy = null, g4(t);
									break;
								}
								t = function() {
									vy !== 2 && vy !== 9 || _y !== e || (vy = 7), h3(e);
								}, o.then(t, t);
								break e;
							case 3:
								vy = 7;
								break e;
							case 4:
								vy = 5;
								break e;
							case 7:
								hd(o) ? (vy = 0, yy = null, g4(t)) : (vy = 0, yy = null, _4(e, t, o, 7));
								break;
							case 5:
								var s = null;
								switch (U.tag) {
									case 26: s = U.memoizedState;
									case 5:
									case 27:
										var c = U;
										if (s ? yx(s) : c.stateNode.complete) {
											vy = 0, yy = null;
											var l = c.sibling;
											if (l !== null) U = l;
											else {
												var u = c.return;
												u === null ? U = null : (U = u, v4(u));
											}
											break t;
										}
								}
								vy = 0, yy = null, _4(e, t, o, 5);
								break;
							case 6:
								vy = 0, yy = null, _4(e, t, o, 6);
								break;
							case 8:
								a4(), wy = 6;
								break e;
							default: throw Error(i(462));
						}
					}
					m4();
					break;
				} catch (t) {
					s4(e, t);
				}
			while (1);
			return lu = cu = null, P.H = r, P.A = a, gy = n, U === null ? (_y = null, W = 0, gc(), wy) : 0;
		}(e, t) : f4(e, t, !0), o = r;
		do {
			if (a === 0) {
				xy && !r && r4(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, o && !n4(n)) a = f4(e, t, !1), o = !1;
			else {
				if (a === 2) {
					if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
					else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
					if (s !== 0) {
						t = s;
						e: {
							var c = e;
							a = r2;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (o4(c, s).flags |= 256), (s = f4(c, s, !1)) !== 2 && s !== 6) {
								if (Sy && !l) {
									c.errorRecoveryDisabledLanes |= o, Ey |= o, a = 4;
									break e;
								}
								o = i2, i2 = a, o !== null && (i2 === null ? i2 = o : i2.push.apply(i2, o));
							}
							a = s;
						}
						if (o = !1, a !== 2) continue;
					}
				}
				if (a === 1) {
					o4(e, 0), r4(e, t, 0, !0);
					break;
				}
				e: {
					switch (r = e, o = a) {
						case 0:
						case 1: throw Error(i(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							r4(r, t, t2, !by);
							break e;
						case 2:
							i2 = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = o2 + 300 - pt(), 10 < a)) {
						if (r4(r, t, t2, !by), on(r, 0, !0) !== 0) break e;
						m2 = t, r.timeoutHandle = tb(t4.bind(null, r, n, i2, l2, a2, t, t2, Ey, n2, by, o, "Throttled", -0, 0), a);
						break e;
					}
					t4(r, n, i2, l2, a2, t, t2, Ey, n2, by, o, null, -0, 0);
				}
				break;
			}
		} while (1);
		h3(e);
	}
	function t4(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
		e.timeoutHandle = -1;
		var m = t.subtreeFlags, h = (a & 335544064) === a;
		d = null, (h || m & 8192 || (m & 16785408) == 16785408) && (d = {
			stylesheets: null,
			count: 0,
			imgCount: 0,
			imgBytes: 0,
			suspenseyImages: [],
			waitingForImages: !0,
			waitingForViewTransition: !1,
			unsuspend: pi
		}, n0 = null, cy(t, a, d), h && (m = d, h = e.containerInfo, (h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition) != null && (m.count++, m.waitingForViewTransition = !0, m = Tx.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? o2 - pt() : (a & 4194048) === a ? s2 - pt() : 0, (m = function(e, t) {
			return e.stylesheets && e.count === 0 && t5(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
				var r = setTimeout(function() {
					if (e.stylesheets && t5(e, e.stylesheets), e.unsuspend) {
						var t = e.unsuspend;
						e.unsuspend = null, t();
					}
				}, 6e4 + t);
				0 < e.imgBytes && Cx === 0 && (Cx = 62500 * function() {
					if (typeof performance.getEntriesByType == "function") {
						for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
							var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
							if (a && s && y6(o)) {
								for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
									var c = n[r], l = c.startTime;
									if (l > s) break;
									var u = c.transferSize, d = c.initiatorType;
									u && y6(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
								}
								if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
							}
						}
						if (0 < e) return t / e / 1e6;
					}
					return navigator.connection && typeof (e = navigator.connection.downlink) == "number" ? e : 5;
				}());
				var i = setTimeout(function() {
					if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && t5(e, e.stylesheets), e.unsuspend)) {
						var t = e.unsuspend;
						e.unsuspend = null, t();
					}
				}, (e.imgBytes > Cx ? 50 : 800) + t);
				return e.unsuspend = n, function() {
					e.unsuspend = null, clearTimeout(r), clearTimeout(i);
				};
			} : null;
		}(d, m)) !== null) ? (m2 = a, e.cancelPendingCommit = m(b4.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), r4(e, a, o, !l)) : b4(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function n4(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue) !== null && (n = n.stores) !== null) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!z(a(), i)) return !1;
				} catch {
					return !1;
				}
			}
			if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
			else {
				if (t === e) break;
				for (; t.sibling === null;) {
					if (t.return === null || t.return === e) return !0;
					t = t.return;
				}
				t.sibling.return = t.return, t = t.sibling;
			}
		}
		return !0;
	}
	function r4(e, t, n, r) {
		t = cn(e, t), t &= ~e2, t &= ~Ey, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - Tt(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && fn(e, n, t);
	}
	function i4() {
		return gy & 6 ? !0 : (g3(0, !1), !1);
	}
	function a4() {
		if (U !== null) {
			if (vy === 0) var e = U.return;
			else e = U, lu = cu = null, Sp(e), xd = null, Sd = 0, e = U;
			for (; e !== null;) l1(e.alternate, e), e = e.return;
			U = null;
		}
	}
	function o4(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, nb(n)), (n = e.cancelPendingCommit) !== null && (e.cancelPendingCommit = null, n()), m2 = 0, a4(), _y = e, U = n = Ec(e.current, null), W = t, vy = 0, yy = null, by = !1, xy = sn(e, t), Sy = !1, n2 = t2 = e2 = Ey = Ty = wy = 0, i2 = r2 = null, a2 = !1, Cy = cn(e, t), gc(), n;
	}
	function s4(e, t) {
		H = null, P.H = ig, t === dd || t === pd ? (t = yd(), vy = 3) : t === fd ? (t = yd(), vy = 4) : vy = t === Sg ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, yy = t, U === null && (wy = 1, gg(e, sl(t, e.current)));
	}
	function c4() {
		var e = bf.current;
		return e === null ? !0 : (W & 4194048) === W ? xf === null : (W & 62914560) === W || W & 536870912 ? e === xf : !1;
	}
	function l4() {
		var e = P.H;
		return P.H = ig, e === null ? ig : e;
	}
	function u4() {
		var e = P.A;
		return P.A = my, e;
	}
	function d4() {
		wy = 4, by || (W & 4194048) !== W && bf.current !== null || (xy = !0), !(Ty & 0x7ffffff) && !(Ey & 0x7ffffff) || _y === null || r4(_y, W, t2, !1);
	}
	function f4(e, t, n) {
		var r = gy;
		gy |= 2;
		var i = l4(), a = u4();
		(_y !== e || W !== t) && (l2 = null, o4(e, t)), t = !1;
		var o = wy;
		e: do
			try {
				if (vy !== 0 && U !== null) {
					var s = U, c = yy;
					switch (vy) {
						case 8:
							a4(), o = 6;
							break e;
						case 3:
						case 2:
						case 9:
						case 6:
							bf.current === null && (t = !0);
							var l = vy;
							if (vy = 0, yy = null, _4(e, s, c, l), n && xy) {
								o = 0;
								break e;
							}
							break;
						default: l = vy, vy = 0, yy = null, _4(e, s, c, l);
					}
				}
				p4(), o = wy;
				break;
			} catch (t) {
				s4(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, lu = cu = null, gy = r, P.H = i, P.A = a, U === null && (_y = null, W = 0, gc()), o;
	}
	function p4() {
		for (; U !== null;) h4(U);
	}
	function m4() {
		for (; U !== null && !dt();) h4(U);
	}
	function h4(e) {
		var t = e1(e.alternate, e, Cy);
		e.memoizedProps = e.pendingProps, t === null ? v4(e) : U = t;
	}
	function g4(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = l_(n, t, t.pendingProps, t.type, void 0, W);
				break;
			case 11:
				t = l_(n, t, t.pendingProps, t.type.render, t.ref, W);
				break;
			case 5:
				Sp(t);
				var r = t;
				r === Sl && (B ? (nu(r), r.tag === 5 && r.stateNode != null && (Cl = r.stateNode)) : (nu(r), B = !0));
			default: l1(n, t), t = U = el(t, Cy), t = e1(n, t, Cy);
		}
		e.memoizedProps = e.pendingProps, t === null ? v4(e) : U = t;
	}
	function _4(e, t, n, r) {
		lu = cu = null, Sp(t), xd = null, Sd = 0;
		var i = t.return;
		try {
			if (xg(e, i, t, n, W)) {
				wy = 1, gg(e, sl(n, e.current)), U = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw U = i, t;
			wy = 1, gg(e, sl(n, e.current)), U = null;
			return;
		}
		t.flags & 32768 ? (B || r === 1 ? e = !0 : xy || W & 536870912 ? e = !1 : (by = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = bf.current) !== null && r.tag === 13 && (r.flags |= 16384)), y4(t, e)) : v4(t);
	}
	function v4(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				y4(t, by);
				return;
			}
			e = t.return;
			var n = s1(t.alternate, t, Cy);
			if (n !== null) {
				U = n;
				return;
			}
			if ((t = t.sibling) !== null) {
				U = t;
				return;
			}
			U = t = e;
		} while (t !== null);
		wy === 0 && (wy = 5);
	}
	function y4(e, t) {
		do {
			var n = c1(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, U = n;
				return;
			}
			if ((n = e.return) !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling) !== null) {
				U = e;
				return;
			}
			U = e = n;
		} while (e !== null);
		wy = 6, U = null;
	}
	function b4(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			e3();
		while (d2 !== 0);
		if (gy & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === _y && (U = _y = null, W = 0), p2 = t, f2 = e, m2 = n, g2 = a, _2 = r, function(e, t, n, r, i, a, o) {
				var s = t.lanes | t.childLanes;
				if (h2 = s, s |= hc, function(e, t, n, r, i, a) {
					var o = e.pendingLanes;
					e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
					var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
					for (n = o & ~n; 0 < n;) {
						var u = 31 - Tt(n), d = 1 << u;
						s[u] = 0, c[u] = -1;
						var f = l[u];
						if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
							var p = f[u];
							p !== null && (p.lane &= -536870913);
						}
						n &= ~d;
					}
					r !== 0 && fn(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
				}(e, n, s, r, i, a), y2 = null, (n & 335544064) === n ? (b2 = function(e) {
					var t = e.transitionTypes;
					return e.transitionTypes = null, t;
				}(e), r = 10262) : (b2 = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, function(e, t) {
					return ut(e, t);
				}(_t, function() {
					return t3(), null;
				})) : (e.callbackNode = null, e.callbackPriority = 0), t0 = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
					r = P.T, P.T = null, i = F.p, F.p = 2, a = gy, gy |= 4;
					try {
						rv(e, t, n);
					} finally {
						gy = a, F.p = i, P.T = r;
					}
				}
				d2 = 1, t0 ? v2 = function(e, t, n, r, i, a, o, s, c) {
					var l = t.nodeType === 9 ? t : t.ownerDocument;
					try {
						var u = l.startViewTransition({
							update: function() {
								var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
								r();
								var s = [];
								if (o === "loaded" && (hb(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
									var f = c[d];
									if (!f.complete) {
										var p = f.getBoundingClientRect();
										if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
											if ((u += bx(f)) > Cx) {
												s.length = o;
												break;
											}
											f = new Promise(gb.bind(f)), s.push(f);
										}
									}
								}
								if (0 < s.length) return t = Promise.race([Promise.all(s), new Promise(function(e) {
									return setTimeout(e, 500);
								})]).then(i, i), (n ? Promise.allSettled([n.finished, t]) : t).then(a, a);
								if (i(), n) return n.finished.then(a, a);
								a();
							},
							types: n
						});
						l.__reactViewTransition = u;
						var d = [];
						return u.ready.then(function() {
							for (var e = l.documentElement.getAnimations({ subtree: !0 }), t = 0; t < e.length; t++) {
								var n = e[t], r = n.effect, i = r.pseudoElement;
								if (i != null && i.startsWith("::view-transition")) {
									d.push(n), n = r.getKeyframes();
									for (var a = i = void 0, s = !0, c = 0; c < n.length; c++) {
										var u = n[c], f = u.width;
										if (i === void 0) i = f;
										else if (i !== f) {
											s = !1;
											break;
										}
										if (f = u.height, a === void 0) a = f;
										else if (a !== f) {
											s = !1;
											break;
										}
										delete u.width, delete u.height, u.transform === "none" && delete u.transform;
									}
									s && i !== void 0 && a !== void 0 && (r.setKeyframes(n), (s = getComputedStyle(r.target, r.pseudoElement)).width !== i || s.height !== a) && (s = n[0], s.width = i, s.height = a, s = n[n.length - 1], s.width = i, s.height = a, r.setKeyframes(n));
								}
							}
							o();
						}, function(e) {
							l.__reactViewTransition === u && (l.__reactViewTransition = null);
							try {
								if (typeof e == "object" && e) switch (e.name) {
									case "InvalidStateError": (e.message === "View transition was skipped because document visibility state is hidden." || e.message === "Skipping view transition because document visibility state has become hidden." || e.message === "Skipping view transition because viewport size changed." || e.message === "Transition was aborted because of invalid state") && (e = null);
								}
								e !== null && c(e);
							} finally {
								r(), i(), o();
							}
						}), u.finished.finally(function() {
							for (var e = 0; e < d.length; e++) d[e].cancel();
							l.__reactViewTransition === u && (l.__reactViewTransition = null), s();
						}), u;
					} catch {
						return r(), i(), o(), null;
					}
				}(o, e.containerInfo, b2, C4, w4, S4, T4, t3, x4, null, null) : (C4(), w4(), T4());
			}(e, t, n, s, c, l, f);
		}
	}
	function x4(e) {
		d2 !== 0 && (0, f2.onRecoverableError)(e, { componentStack: null });
	}
	function S4() {
		d2 === 3 && (d2 = 0, Cv(p2, f2), d2 = 4);
	}
	function C4() {
		if (d2 === 1) {
			d2 = 0;
			var e = f2, t = p2, n = m2, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = P.T, P.T = null;
				var i = F.p;
				F.p = 2;
				var a = gy;
				gy |= 4;
				try {
					ev = tv = !1, yv(t, e, n), n = x6;
					var o = fs(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && ds(s.ownerDocument.documentElement, s)) {
						if (c !== null && ps(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = us(s, h), v = us(s, g);
									if (_ && v && (p.rangeCount !== 1 || p.anchorNode !== _.node || p.anchorOffset !== _.offset || p.focusNode !== v.node || p.focusOffset !== v.offset)) {
										var y = d.createRange();
										y.setStart(_.node, _.offset), p.removeAllRanges(), h > g ? (p.addRange(y), p.extend(v.node, v.offset)) : (y.setEnd(v.node, v.offset), p.addRange(y));
									}
								}
							}
						}
						for (d = [], p = s; p = p.parentNode;) p.nodeType === 1 && d.push({
							element: p,
							left: p.scrollLeft,
							top: p.scrollTop
						});
						for (typeof s.focus == "function" && s.focus(), s = 0; s < d.length; s++) {
							var b = d[s];
							b.element.scrollLeft = b.left, b.element.scrollTop = b.top;
						}
					}
					u5 = !!b6, x6 = b6 = null;
				} finally {
					gy = a, F.p = i, P.T = r;
				}
			}
			e.current = t, d2 = 2;
		}
	}
	function w4() {
		if (d2 === 2) {
			d2 = 0;
			var e = f2, t = p2, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = P.T, P.T = null;
				var r = F.p;
				F.p = 2;
				var i = gy;
				gy |= 4;
				try {
					av(e, t.alternate, t);
				} finally {
					gy = i, F.p = r, P.T = n;
				}
			}
			d2 = 3;
		}
	}
	function T4() {
		if (d2 === 4 || d2 === 3) {
			d2 = 0;
			var e = v2;
			v2 = null, ft();
			var t = f2, n = p2, r = m2, i = _2, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? d2 = 5 : (d2 = 0, p2 = f2 = null, E4(t, t.pendingLanes)), (a = t.pendingLanes) === 0 && (u2 = null), gn(r), n = n.stateNode, Ct && typeof Ct.onCommitFiberRoot == "function") try {
				Ct.onCommitFiberRoot(St, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = P.T, a = F.p, F.p = 2, P.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					P.T = n, F.p = a;
				}
			}
			if (i = y2, o = b2, b2 = null, i !== null && (y2 = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) (n = (0, i[c])(o)) !== void 0 && e.finished.finally(n);
			m2 & 3 && e3(), h3(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === S2 ? x2++ : (x2 = 0, S2 = t) : (x2 = 0, S2 = null), g3(0, !1);
		}
	}
	function E4(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache) != null && (e.pooledCache = null, wu(t));
	}
	function e3() {
		return v2 !== null && (v2.skipTransition(), v2 = null), C4(), w4(), T4(), t3();
	}
	function t3() {
		if (d2 !== 5) return !1;
		var e = f2, t = h2;
		h2 = 0;
		var n = gn(m2), r = P.T, a = F.p;
		try {
			F.p = 32 > n ? 32 : n, P.T = null, n = g2, g2 = null;
			var o = f2, s = m2;
			if (d2 = 0, p2 = f2 = null, m2 = 0, gy & 6) throw Error(i(331));
			var c = gy;
			if (gy |= 4, dy(o.current), ry(o, o.current, s, n), gy = c, g3(0, !1), Ct && typeof Ct.onPostCommitFiberRoot == "function") try {
				Ct.onPostCommitFiberRoot(St, o);
			} catch {}
			return !0;
		} finally {
			F.p = a, P.T = r, E4(e, t);
		}
	}
	function n3(e, t, n) {
		t = sl(n, t), t = vg(e.stateNode, t, 2), (e = sf(e, t, 2)) !== null && (dn(e, 2), h3(e));
	}
	function r3(e, t, n) {
		if (e.tag === 3) n3(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				n3(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (u2 === null || !u2.has(r))) {
					e = sl(n, e), n = yg(2), (r = sf(t, n, 2)) !== null && (bg(n, r, t, e), dn(r, 2), h3(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function i3(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new hy();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else (i = r.get(t)) === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (Sy = !0, i.add(n), e = a3.bind(null, e, t, n), t.then(e, e));
	}
	function a3(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, _y === e && (W & n) === n && (wy === 4 || wy === 3 && (W & 62914560) === W && 300 > pt() - o2 ? gy & 2 ? e2 |= n : o4(e, 0) : e2 |= n, n2 === W && (n2 = 0)), h3(e);
	}
	function o3(e, t) {
		t === 0 && (t = ln()), (e = yc(e, t)) !== null && (dn(e, t), h3(e));
	}
	function s3(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), o3(e, n);
	}
	function c3(e, t) {
		var n = 0;
		switch (e.tag) {
			case 31:
			case 13:
				var r = e.stateNode, a = e.memoizedState;
				a !== null && (n = a.retryLane);
				break;
			case 19:
				r = e.stateNode;
				break;
			case 22:
				r = e.stateNode._retryCache;
				break;
			default: throw Error(i(314));
		}
		r !== null && r.delete(t), o3(e, n);
	}
	var l3 = null, u3 = null, d3 = !1, f3 = !1, p3 = !1, m3 = 0;
	function h3(e) {
		e !== u3 && e.next === null && (u3 === null ? l3 = u3 = e : u3 = u3.next = e), f3 = !0, d3 || (d3 = !0, ab(function() {
			gy & 6 ? ut(ht, _3) : v3();
		}));
	}
	function g3(e, t) {
		if (!p3 && f3) {
			p3 = !0;
			do
				for (var n = !1, r = l3; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - Tt(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, x3(r, a));
						} else a = W, !((a = on(r, r === _y ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1)) & 3) || sn(r, a) || (n = !0, x3(r, a));
					}
					r = r.next;
				}
			while (n);
			p3 = !1;
		}
	}
	function _3() {
		v3();
	}
	function v3() {
		f3 = d3 = !1;
		var e = 0;
		m3 !== 0 && function() {
			var e = window.event;
			return e && e.type === "popstate" ? e !== eb && (eb = e, !0) : (eb = null, !1);
		}() && (e = m3);
		for (var t = pt(), n = null, r = l3; r !== null;) {
			var i = r.next, a = y3(r, t);
			a === 0 ? (r.next = null, n === null ? l3 = i : n.next = i, i === null && (u3 = n)) : (n = r, (e !== 0 || a & 3) && (f3 = !0)), r = i;
		}
		d2 !== 0 && d2 !== 5 || g3(e, !1), m3 !== 0 && (m3 = 0);
	}
	function y3(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - Tt(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = L(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = _y, n = W, n = on(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (vy === 2 || vy === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && I(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || sn(e, n)) {
			if ((t = n & -n) === e.callbackPriority) return t;
			switch (r !== null && I(r), gn(n)) {
				case 2:
				case 8:
					n = gt;
					break;
				case 32:
					n = _t;
					break;
				case 268435456:
					n = yt;
					break;
				default: n = _t;
			}
			return r = b3.bind(null, e), n = ut(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && I(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function b3(e, t) {
		if (d2 !== 0 && d2 !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (e3() && e.callbackNode !== n) return null;
		var r = W;
		return (r = on(e, e === _y ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1)) === 0 ? null : (e4(e, r, t), y3(e, pt()), e.callbackNode != null && e.callbackNode === n ? b3.bind(null, e) : null);
	}
	function x3(e, t) {
		if (e3()) return null;
		e4(e, t, !0);
	}
	function S3() {
		if (m3 === 0) {
			var e = nd;
			e === 0 && (e = tn, !((tn <<= 1) & 261888) && (tn = 256)), m3 = e;
		}
		return m3;
	}
	function C3(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : fi(e);
	}
	for (var w3 = 0; w3 < oc.length; w3++) {
		var T3 = oc[w3];
		sc(T3.toLowerCase(), "on" + (T3[0].toUpperCase() + T3.slice(1)));
	}
	sc(Ts, "onAnimationEnd"), sc(Es, "onAnimationIteration"), sc(ec, "onAnimationStart"), sc("dblclick", "onDoubleClick"), sc("focusin", "onFocus"), sc("focusout", "onBlur"), sc(tc, "onTransitionRun"), sc(nc, "onTransitionStart"), sc(rc, "onTransitionCancel"), sc(ic, "onTransitionEnd"), dr("onMouseEnter", ["mouseout", "mouseover"]), dr("onMouseLeave", ["mouseout", "mouseover"]), dr("onPointerEnter", ["pointerout", "pointerover"]), dr("onPointerLeave", ["pointerout", "pointerover"]), ur("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), ur("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), ur("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), ur("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), ur("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), ur("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var E3 = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), e6 = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(E3));
	function t6(e, t) {
		t = !!(t & 4);
		for (var n = 0; n < e.length; n++) {
			var r = e[n], i = r.event;
			r = r.listeners;
			e: {
				var a = void 0;
				if (t) for (var o = r.length - 1; 0 <= o; o--) {
					var s = r[o], c = s.instance, l = s.currentTarget;
					if (s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						fc(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						fc(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function G(e, t) {
		var n = t[Cn];
		n === void 0 && (n = t[Cn] = /* @__PURE__ */ new Set());
		var r = e + "__bubble";
		n.has(r) || (a6(t, e, 2, !1), n.add(r));
	}
	function n6(e, t, n) {
		var r = 0;
		t && (r |= 4), a6(n, e, r, t);
	}
	var r6 = "_reactListening" + Math.random().toString(36).slice(2);
	function i6(e) {
		if (!e[r6]) {
			e[r6] = !0, cr.forEach(function(t) {
				t !== "selectionchange" && (e6.has(t) || n6(t, !1, e), n6(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[r6] || (t[r6] = !0, n6("selectionchange", !1, t));
		}
	}
	function a6(e, t, n, r) {
		switch (_5(t)) {
			case 2:
				var i = d5;
				break;
			case 8:
				i = f5;
				break;
			default: i = p5;
		}
		n = i.bind(null, t, n, e), i = void 0, !Ci || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function o6(e, t, n, r, i) {
		var o = r;
		if (!(t & 1) && !(t & 2) && r !== null) e: for (;;) {
			if (r === null) return;
			var s = r.tag;
			if (s === 3 || s === 4) {
				var c = r.stateNode.containerInfo;
				if (c === i) break;
				if (s === 4) for (s = r.return; s !== null;) {
					var l = s.tag;
					if ((l === 3 || l === 4) && s.stateNode.containerInfo === i) return;
					s = s.return;
				}
				for (; c !== null;) {
					if ((s = rr(c)) === null) return;
					if ((l = s.tag) === 5 || l === 6 || l === 26 || l === 27) {
						r = o = s;
						continue e;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		bi(function() {
			var r = o, i = hi(n), s = [];
			e: {
				var c = ac.get(e);
				if (c !== void 0) {
					var l = sa, u = e;
					switch (e) {
						case "keypress": if (na(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = Ta;
							break;
						case "focusin":
							u = "focus", l = ga;
							break;
						case "focusout":
							u = "blur", l = ga;
							break;
						case "beforeblur":
						case "afterblur":
							l = ga;
							break;
						case "click": if (n.button === 2) break e;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							l = ma;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = ha;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = to;
							break;
						case Ts:
						case Es:
						case ec:
							l = _a;
							break;
						case ic:
							l = no;
							break;
						case "scroll":
						case "scrollend":
							l = la;
							break;
						case "wheel":
							l = ro;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = va;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = Ea;
							break;
						case "submit":
							l = eo;
							break;
						case "toggle":
						case "beforetoggle": l = io;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, (g = g.tag) !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = xi(m, p)) != null && d.push(s6(m, g, h)), f) break;
						m = m.return;
					}
					0 < d.length && (c = new l(c, u, null, n, i), s.push({
						event: c,
						listeners: d
					}));
				}
			}
			if (!(t & 7)) {
				e: {
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== mi && (u = n.relatedTarget || n.fromElement) && (rr(u) || u[Sn])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, (l = l ? rr(l) : null) !== null && (f = a(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = ma, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = Ea, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : ar(c), h = l == null ? u : ar(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, rr(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? w(c, l, l6) : null, c !== null && u6(s, u, c, d, !1), l !== null && f !== null && u6(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? ar(r) : window, (l = c.nodeName && c.nodeName.toLowerCase()) === "select" || l === "input" && c.type === "file") var _ = Co;
					else if (_o(c)) {
						if (wo) _ = os;
						else {
							_ = is;
							var v = rs;
						}
					} else !(l = c.nodeName) || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && li(r.elementType) && (_ = Co) : _ = as;
					if (_ &&= _(e, r)) {
						vo(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? ar(r) : window, e) {
					case "focusin":
						(_o(v) || v.contentEditable === "true") && (hs = v, gs = r, _s = null);
						break;
					case "focusout":
						_s = gs = hs = null;
						break;
					case "mousedown":
						vs = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						vs = !1, ys(s, n, i);
						break;
					case "selectionchange": if (ms) break;
					case "keydown":
					case "keyup": ys(s, n, i);
				}
				var y;
				if (oo) e: {
					switch (e) {
						case "compositionstart":
							var b = "onCompositionStart";
							break e;
						case "compositionend":
							b = "onCompositionEnd";
							break e;
						case "compositionupdate":
							b = "onCompositionUpdate";
							break e;
					}
					b = void 0;
				}
				else ho ? po(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (lo && n.locale !== "ko" && (ho || b !== "onCompositionStart" ? b === "onCompositionEnd" && ho && (y = ta()) : (Ti = i, Ei = "value" in Ti ? Ti.value : Ti.textContent, ho = !0)), v = c6(r, b), 0 < v.length && (b = new ya(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), (y || (y = mo(n)) !== null) && (b.data = y))), (y = co ? function(e, t) {
					switch (e) {
						case "compositionend": return mo(t);
						case "keypress": return t.which === 32 ? (fo = !0, uo) : null;
						case "textInput": return (e = t.data) === uo && fo ? null : e;
						default: return null;
					}
				}(e, n) : function(e, t) {
					if (ho) return e === "compositionend" || !oo && po(e, t) ? (e = ta(), ea = Ei = Ti = null, ho = !1, e) : null;
					switch (e) {
						case "paste": return null;
						case "keypress":
							if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
								if (t.char && 1 < t.char.length) return t.char;
								if (t.which) return String.fromCharCode(t.which);
							}
							return null;
						case "compositionend": return lo && t.locale !== "ko" ? null : t.data;
						default: return null;
					}
				}(e, n)) && (b = c6(r, "onBeforeInput"), 0 < b.length && (v = new ya("onBeforeInput", "beforeinput", null, n, i), s.push({
					event: v,
					listeners: b
				}), v.data = y)), function(e, t, n, r, i) {
					if (t === "submit" && n && n.stateNode === i) {
						var a = C3((i[xn] || null).action), o = r.submitter;
						o && (t = (t = o[xn] || null) ? C3(t.formAction) : o.getAttribute("formAction")) !== null && (a = t, o = null);
						var s = new sa("action", "action", null, r, i);
						e.push({
							event: s,
							listeners: [{
								instance: null,
								listener: function() {
									if (r.defaultPrevented) {
										if (m3 !== 0) {
											var e = new FormData(i, o);
											_h(n, {
												pending: !0,
												data: e,
												method: i.method,
												action: a
											}, null, e);
										}
									} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), _h(n, {
										pending: !0,
										data: e,
										method: i.method,
										action: a
									}, a, e));
								},
								currentTarget: i
							}]
						});
					}
				}(s, e, r, n, i);
			}
			t6(s, t);
		});
	}
	function s6(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function c6(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if ((i = i.tag) !== 5 && i !== 26 && i !== 27 || a === null || ((i = xi(e, n)) != null && r.unshift(s6(e, i, a)), (i = xi(e, t)) != null && r.push(s6(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function l6(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function u6(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = xi(n, a)) != null && o.unshift(s6(n, l, c)) : i || (l = xi(n, a)) != null && o.push(s6(n, l, c))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var d6 = /\r\n?/g, f6 = /\u0000|\uFFFD/g;
	function p6(e) {
		return (typeof e == "string" ? e : "" + e).replace(d6, "\n").replace(f6, "");
	}
	function m6(e, t) {
		return t = p6(t), p6(e) === t;
	}
	function K(e, t, n, r, a, o) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || ai(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && ai(e, "" + r);
				else return;
				break;
			case "className":
				vr(e, "class", r);
				break;
			case "tabIndex":
				vr(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				vr(e, n, r);
				break;
			case "style":
				ci(e, r, o);
				return;
			case "data": if (t !== "object") {
				vr(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = fi(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && K(e, t, "name", a.name, a, null), K(e, t, "formEncType", a.formEncType, a, null), K(e, t, "formMethod", a.formMethod, a, null), K(e, t, "formTarget", a.formTarget, a, null)) : (K(e, t, "encType", a.encType, a, null), K(e, t, "method", a.method, a, null), K(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = fi(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = pi);
				return;
			case "onScroll":
				r != null && G("scroll", e);
				return;
			case "onScrollEnd":
				r != null && G("scrollend", e);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if ((n = r.__html) != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "multiple":
				e.multiple = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "muted":
				e.muted = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref":
			case "autoFocus": break;
			case "xlinkHref":
				if (r == null || typeof r == "function" || typeof r == "boolean" || typeof r == "symbol") {
					e.removeAttribute("xlink:href");
					break;
				}
				n = fi(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				r && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
				break;
			case "capture":
			case "download":
				!0 === r ? e.setAttribute(n, "") : !1 !== r && r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				r != null && typeof r != "function" && typeof r != "symbol" && !isNaN(r) && 1 <= r ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "rowSpan":
			case "start":
				r == null || typeof r == "function" || typeof r == "symbol" || isNaN(r) ? e.removeAttribute(n) : e.setAttribute(n, r);
				break;
			case "popover":
				G("beforetoggle", e), G("toggle", e), _r(e, "popover", r);
				break;
			case "xlinkActuate":
				yr(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				yr(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				yr(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				yr(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				yr(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				yr(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				yr(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				yr(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				yr(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				_r(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = ui.get(n) || n, _r(e, n, r);
			else return;
		}
		hr = !0;
	}
	function h6(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				ci(e, r, o);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if ((n = r.__html) != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "children":
				if (typeof r == "string") ai(e, r);
				else if (typeof r == "number" || typeof r == "bigint") ai(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && G("scroll", e);
				return;
			case "onScrollEnd":
				r != null && G("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = pi);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref":
			case "innerText":
			case "textContent": return;
			default:
				if (!lr.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[xn] || null, typeof (t = t == null ? null : t[n]) == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					hr = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : _r(e, n, r);
				}
				return;
		}
		hr = !0;
	}
	function g6(e, t, n) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				G("error", e), G("load", e);
				var r = !1, a = !1, o;
				for (o in n) if (n.hasOwnProperty(o)) {
					var s = n[o];
					if (s != null) switch (o) {
						case "src":
							r = !0;
							break;
						case "srcSet":
							a = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(i(137, t));
						default: K(e, t, o, s, n, null);
					}
				}
				a && K(e, t, "srcSet", n.srcSet, n, null), r && K(e, t, "src", n.src, n, null);
				return;
			case "input":
				G("invalid", e);
				var c = o = s = a = null, l = null, u = null;
				for (r in n) if (n.hasOwnProperty(r)) {
					var d = n[r];
					if (d != null) switch (r) {
						case "name":
							a = d;
							break;
						case "type":
							s = d;
							break;
						case "checked":
							l = d;
							break;
						case "defaultChecked":
							u = d;
							break;
						case "value":
							o = d;
							break;
						case "defaultValue":
							c = d;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (d != null) throw Error(i(137, t));
							break;
						default: K(e, t, r, d, n, null);
					}
				}
				ei(e, o, c, l, u, s, a, !1);
				return;
			case "select":
				for (a in G("invalid", e), r = s = o = null, n) if (n.hasOwnProperty(a) && (c = n[a]) != null) switch (a) {
					case "value":
						o = c;
						break;
					case "defaultValue":
						s = c;
						break;
					case "multiple": r = c;
					default: K(e, t, a, c, n, null);
				}
				t = o, n = s, e.multiple = !!r, t == null ? n != null && ni(e, !!r, n, !0) : ni(e, !!r, t, !1);
				return;
			case "textarea":
				for (s in G("invalid", e), o = a = r = null, n) if (n.hasOwnProperty(s) && (c = n[s]) != null) switch (s) {
					case "value":
						r = c;
						break;
					case "defaultValue":
						a = c;
						break;
					case "children":
						o = c;
						break;
					case "dangerouslySetInnerHTML":
						if (c != null) throw Error(i(91));
						break;
					default: K(e, t, s, c, n, null);
				}
				ii(e, r, a, o);
				return;
			case "option":
				for (l in n) n.hasOwnProperty(l) && (r = n[l]) != null && (l === "selected" ? e.selected = r && typeof r != "function" && typeof r != "symbol" : K(e, t, l, r, n, null));
				return;
			case "dialog":
				G("beforetoggle", e), G("toggle", e), G("cancel", e), G("close", e);
				break;
			case "iframe":
			case "object":
				G("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < E3.length; r++) G(E3[r], e);
				break;
			case "image":
				G("error", e), G("load", e);
				break;
			case "details":
				G("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": G("error", e), G("load", e);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (u in n) if (n.hasOwnProperty(u) && (r = n[u]) != null) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(i(137, t));
					default: K(e, t, u, r, n, null);
				}
				return;
			default: if (li(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d]) !== void 0 && h6(e, t, d, r, n, void 0);
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c]) != null && K(e, t, c, r, n, null);
	}
	var _6 = {};
	function v6(e, t, n, r) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var a = null, o = null, s = null, c = null, l = null, u = null, d = null;
				for (m in n) {
					var f = n[m];
					if (n.hasOwnProperty(m) && f != null) switch (m) {
						case "checked":
						case "value": break;
						case "defaultValue": l = f;
						default: r.hasOwnProperty(m) || K(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (hr = !0), o = m;
							break;
						case "name":
							m !== f && (hr = !0), a = m;
							break;
						case "checked":
							m !== f && (hr = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (hr = !0), d = m;
							break;
						case "value":
							m !== f && (hr = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (hr = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && K(e, t, p, m, r, f);
					}
				}
				Er(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || K(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (hr = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (hr = !0), c = o;
						break;
					case "multiple": o !== l && (hr = !0), s = o;
					default: o !== l && K(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? ni(e, !!n, n ? [] : "", !1) : ni(e, !!n, t, !0)) : ni(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: K(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (hr = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (hr = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && K(e, t, s, a, r, o);
				}
				ri(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : K(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (hr = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : K(e, t, l, p, r, m));
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && K(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(i(137, t));
						break;
					default: K(e, t, u, p, r, m);
				}
				return;
			default: if (li(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && h6(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || h6(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && K(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || K(e, t, f, p, r, m);
	}
	function y6(e) {
		switch (e) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	var b6 = null, x6 = null;
	function S6(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function C6(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function w6(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function T6(e, t, n, r) {
		return n = S6(n).createElement(e), n[bn] = r, n[xn] = t, g6(n, e, t), sr(n), n;
	}
	function E6(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var eb = null, tb = typeof setTimeout == "function" ? setTimeout : void 0, nb = typeof clearTimeout == "function" ? clearTimeout : void 0, rb = typeof Promise == "function" ? Promise : void 0, ib = typeof requestAnimationFrame == "function" ? requestAnimationFrame : tb, ab = typeof queueMicrotask == "function" ? queueMicrotask : rb === void 0 ? tb : function(e) {
		return rb.resolve(null).then(e).catch(ob);
	};
	function ob(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function sb(e) {
		return e === "head";
	}
	function cb(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if ((n = i.data) === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), s7(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") w8(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, w8(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[er] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && w8(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		s7(t);
	}
	function lb(e, t) {
		var n = e;
		e = 0;
		do {
			var r = n.nextSibling;
			if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), r && r.nodeType === 8) {
				if ((n = r.data) === "/$") {
					if (e === 0) break;
					e--;
				} else n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
			}
			n = r;
		} while (n);
	}
	function ub(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), (n = getComputedStyle(e)).display === "inline") {
			if ((t = e.getClientRects()).length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function db(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, (n = t.margin) == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function fb(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function pb(e) {
		return fb(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function mb(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return fb(t, n, e);
	}
	function hb(e) {
		return e.documentElement.clientHeight;
	}
	function gb(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function _b(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	function vb(e) {
		return {
			name: e,
			group: new _b("group", e),
			imagePair: new _b("image-pair", e),
			old: new _b("old", e),
			new: new _b("new", e)
		};
	}
	function yb(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	function bb(e, t, n, r) {
		return v(e).addEventListener(t, n, r), !1;
	}
	function xb(e, t, n, r) {
		return v(e).removeEventListener(t, n, r), !1;
	}
	function Sb(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function Cb(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function wb(e, t, n, r) {
		if (e.length === 0) return -1;
		r = Cb(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && Cb(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	function Tb(e, t) {
		return e.tag !== 6 && (e = v(e), function(e, t) {
			function n() {
				r = !0;
			}
			if (e.ownerDocument.activeElement === e) return !0;
			var r = !1;
			try {
				e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
			} finally {
				e.ownerDocument.removeEventListener("focus", n, !0);
			}
			return r;
		}(e, t));
	}
	function Eb(e, t) {
		return t.push(e), !1;
	}
	function e8(e, t) {
		return e.tag === 6 ? !1 : (e = v(e)) === t || e.contains(t) ? (t.blur(), !0) : !1;
	}
	function t8(e, t) {
		return e.tag === 6 || (e = v(e), t.observe(e)), !1;
	}
	_b.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : T({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, _b.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, _b.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	}, yb.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null) !== null && r.aborted)) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (wb(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = Sb(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), d(this._fragmentFiber.child, !1, bb, e, s, r);
			}
			this._eventListeners = a;
		}
	}, yb.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = wb(r, e, t, n)) !== -1) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = Sb(i.optionsOrUseCapture), d(this._fragmentFiber.child, !1, xb, e, n, i), r.splice(t, 1), a !== null && a();
		}
	}, yb.prototype.dispatchEvent = function(e) {
		var t = p(this._fragmentFiber);
		if (t === null) return !0;
		t = v(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, Sb(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, Sb(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, yb.prototype.focus = function(e) {
		d(this._fragmentFiber.child, !0, Tb, e, void 0, void 0);
	}, yb.prototype.focusLast = function(e) {
		var t = [];
		d(this._fragmentFiber.child, !0, Eb, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !Tb(t[n], e); n--);
	}, yb.prototype.blur = function() {
		var e = p(this._fragmentFiber);
		e !== null && (e = v(e), (e = S6(e).activeElement) !== null && d(this._fragmentFiber.child, !1, e8, e, void 0, void 0));
	}, yb.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), d(this._fragmentFiber.child, !1, t8, e, void 0, void 0);
	}, yb.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), d(this._fragmentFiber.child, !1, n8, e, void 0, void 0);
			for (var n = t = 0; n < r8.length; n++) {
				var r = r8[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : r8[t++] = r;
			}
			r8.length = t;
		}
	};
	function n8(e, t) {
		return e.tag === 6 || (e = v(e), t.unobserve(e)), !1;
	}
	var r8 = [], i8 = !1;
	function a8(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = v(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	function o8(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	yb.prototype.getClientRects = function() {
		var e = [];
		return d(this._fragmentFiber.child, !1, a8, e, void 0, void 0), e;
	}, yb.prototype.getRootNode = function(e) {
		var t = p(this._fragmentFiber);
		return t === null ? this : v(t).getRootNode(e);
	}, yb.prototype.compareDocumentPosition = function(e) {
		var t = p(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		d(this._fragmentFiber.child, !1, Eb, n, void 0, void 0);
		var r = v(t);
		if (n.length === 0) {
			if (n = r, h(this._fragmentFiber)) {
				e: {
					for (t = this._fragmentFiber.return; t !== null;) {
						if (t.tag === 4) {
							t = t.stateNode.containerInfo;
							break e;
						}
						if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
						t = t.return;
					}
					t = null;
				}
				t != null && (n = t);
			}
			t = this._fragmentFiber;
			var i = r = n.compareDocumentPosition(e);
			return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && ((n = g(t)[1]) === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = v(n).compareDocumentPosition(e), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		t = v(n[0]), i = v(n[n.length - 1]);
		var a = h(this._fragmentFiber) ? t.parentElement : r;
		if (a == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		r = a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, a = a.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var o = t.compareDocumentPosition(e), s = i.compareDocumentPosition(e), c = o & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, (t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o) & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || function(e, t, n, r, i) {
			var a = rr(i);
			if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
				if (n = !!a) e: {
					for (; a !== null;) {
						if (a.tag === 7 && (a === t || a.alternate === t)) {
							n = !0;
							break e;
						}
						a = a.return;
					}
					n = !1;
				}
				return n;
			}
			if (e & Node.DOCUMENT_POSITION_CONTAINS) {
				if (a === null) return a = i.ownerDocument, i === a || i === a.documentElement || i === a.body;
				e: {
					for (a = t, t = p(t); a !== null;) {
						if (!(a.tag !== 5 && a.tag !== 3 && a.tag !== 27 || a !== t && a.alternate !== t)) {
							a = !0;
							break e;
						}
						a = a.return;
					}
					a = !1;
				}
				return a;
			}
			return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && ((t = w(n, a, C)) === null ? t = !1 : (d(t, !0, x, a, n), a = y, y = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && ((t = w(r, a, C)) === null ? t = !1 : (d(t, !0, S, a, r), a = y, b = y = null, t = a !== null)), t) : !1;
		}(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	}, yb.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		d(this._fragmentFiber.child, !1, Eb, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = g(this._fragmentFiber);
			if ((r = n ? r[1] || r[0] || p(this._fragmentFiber) : r[0] || r[1]) === null) return;
			if (r.tag === 6) {
				e = v(r), o8(e, n);
				return;
			}
			if ((r = v(r)).nodeType !== 9) {
				if (r.nodeType === 11) {
					(n = "host" in r ? r.host : null) !== null && n.scrollIntoView(e);
					return;
				}
				r.scrollIntoView(e);
			}
		}
		for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length);) {
			var a = t[r];
			a.tag === 6 ? (a = v(a), o8(a, n)) : v(a).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function s8(e, t) {
		return e = v(e), c8(e, t), !1;
	}
	function c8(e, t) {
		e.reactFragments ??= /* @__PURE__ */ new Set(), e.reactFragments.add(t);
	}
	function l8(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, Sb(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && ((n = t._observers) !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < r8.length; i++) {
				var a = r8[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (r8[r++] = a);
			}
			r8.length = r, n.observe(e);
		}), c8(e, t));
	}
	function u8(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, Sb(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && ((n = t._observers) !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? function(e, t, n) {
				r8.push({
					fragmentInstance: e,
					observer: t,
					instance: n
				}), i8 || (i8 = !0, function(e) {
					ib(function() {
						ib(function(t) {
							return e(t);
						});
					});
				}(function() {
					i8 = !1;
					var e = r8;
					r8 = [];
					for (var t = 0; t < e.length; t++) {
						var n = e[t];
						n.observer.unobserve(n.instance);
					}
				}));
			}(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function d8(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					d8(n), nr(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function f8(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[er]) switch (t) {
				case "meta":
					if (!e.hasAttribute("itemprop")) break;
					return e;
				case "link":
					if ((a = e.getAttribute("rel")) === "stylesheet" && e.hasAttribute("data-precedence") || a !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title)) break;
					return e;
				case "style":
					if (e.hasAttribute("data-precedence")) break;
					return e;
				case "script":
					if (((a = e.getAttribute("src")) !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && a && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
					return e;
				default: return e;
			}
			if ((e = v8(e.nextSibling)) === null) break;
		}
		return null;
	}
	function p8(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = v8(e.nextSibling)) === null) return null;
		return e;
	}
	function m8(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = v8(e.nextSibling)) === null) return null;
		return e;
	}
	function h8(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function g8(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function _8(e, t) {
		var n = e.ownerDocument;
		if (e.data === "$~") e._reactRetry = t;
		else if (e.data !== "$?" || n.readyState !== "loading") t();
		else {
			var r = function() {
				t(), n.removeEventListener("DOMContentLoaded", r);
			};
			n.addEventListener("DOMContentLoaded", r), e._reactRetry = r;
		}
	}
	function v8(e) {
		for (; e != null; e = e.nextSibling) {
			var t = e.nodeType;
			if (t === 1 || t === 3) break;
			if (t === 8) {
				if ((t = e.data) === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
				if (t === "/$" || t === "/&") return null;
			}
		}
		return e;
	}
	var y8 = null;
	function b8(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return v8(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function x8(e) {
		e = e.previousSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
					if (t === 0) return e;
					t--;
				} else n !== "/$" && n !== "/&" || t++;
			}
			e = e.previousSibling;
		}
		return null;
	}
	function S8(e, t, n) {
		switch (t = S6(n), e) {
			case "html":
				if (!(e = t.documentElement)) throw Error(i(452));
				return e;
			case "head":
				if (!(e = t.head)) throw Error(i(453));
				return e;
			case "body":
				if (!(e = t.body)) throw Error(i(454));
				return e;
			default: throw Error(i(451));
		}
	}
	function C8(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && K(e, t, r, null, _6, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === pi && (e.onclick = null), nr(e);
	}
	function w8(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		nr(e);
	}
	var T8 = /* @__PURE__ */ new Map(), E8 = /* @__PURE__ */ new Set();
	function ex(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var tx = F.d;
	F.d = {
		f: function() {
			var e = tx.f(), t = i4();
			return e || t;
		},
		r: function(e) {
			var t = ir(e);
			t !== null && t.tag === 5 && t.type === "form" ? yh(t) : tx.r(e);
		},
		D: function(e) {
			tx.D(e), rx("dns-prefetch", e, null);
		},
		C: function(e, t) {
			tx.C(e, t), rx("preconnect", e, t);
		},
		L: function(e, t, n) {
			tx.L(e, t, n);
			var r = nx;
			if (r && e && t) {
				var i = "link[rel=\"preload\"][as=\"" + Tr(t) + "\"]";
				t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + Tr(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + Tr(n.imageSizes) + "\"]")) : i += "[href=\"" + Tr(e) + "\"]";
				var a = i;
				switch (t) {
					case "style":
						a = ax(e);
						break;
					case "script": a = lx(e);
				}
				if (!(T8.has(a) || (e = T({
					rel: "preload",
					href: t === "image" && n && n.imageSrcSet ? void 0 : e,
					as: t
				}, n), T8.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(ox(a)) || t === "script" && r.querySelector(ux(a))))) {
					var o = r.createElement("link");
					g6(o, "link", e), t === "style" && (o[tr] = !0, o.onload = o.onerror = function() {
						R(o);
					}), sr(o), r.head.appendChild(o);
				}
			}
		},
		m: function(e, t) {
			tx.m(e, t);
			var n = nx;
			if (n && e) {
				var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + Tr(r) + "\"][href=\"" + Tr(e) + "\"]", a = i;
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": a = lx(e);
				}
				if (!T8.has(a) && (e = T({
					rel: "modulepreload",
					href: e
				}, t), T8.set(a, e), n.querySelector(i) === null)) {
					switch (r) {
						case "audioworklet":
						case "paintworklet":
						case "serviceworker":
						case "sharedworker":
						case "worker":
						case "script": if (n.querySelector(ux(a))) return;
					}
					r = n.createElement("link"), g6(r, "link", e), sr(r), n.head.appendChild(r);
				}
			}
		},
		X: function(e, t) {
			tx.X(e, t);
			var n = nx;
			if (n && e) {
				var r = or(n).hoistableScripts, i = lx(e), a = r.get(i);
				a || ((a = n.querySelector(ux(i))) || (e = T({
					src: e,
					async: !0
				}, t), (t = T8.get(i)) && mx(e, t), a = n.createElement("script"), sr(a), g6(a, "link", e), n.head.appendChild(a)), a = {
					type: "script",
					instance: a,
					count: 1,
					state: null
				}, r.set(i, a));
			}
		},
		S: function(e, t, n) {
			tx.S(e, t, n);
			var r = nx;
			if (r && e) {
				var i = or(r).hoistableStyles, a = ax(e);
				t ||= "default";
				var o = i.get(a);
				if (!o) {
					var s = {
						loading: 0,
						preload: null
					};
					if (o = r.querySelector(ox(a))) s.loading = 5;
					else {
						e = T({
							rel: "stylesheet",
							href: e,
							"data-precedence": t
						}, n), (n = T8.get(a)) && px(e, n);
						var c = o = r.createElement("link");
						sr(c), g6(c, "link", e), c._p = new Promise(function(e, t) {
							c.onload = e, c.onerror = t;
						}), c.addEventListener("load", function() {
							s.loading |= 1;
						}), c.addEventListener("error", function() {
							s.loading |= 2;
						}), s.loading |= 4, fx(o, t, r);
					}
					o = {
						type: "stylesheet",
						instance: o,
						count: 1,
						state: s
					}, i.set(a, o);
				}
			}
		},
		M: function(e, t) {
			tx.M(e, t);
			var n = nx;
			if (n && e) {
				var r = or(n).hoistableScripts, i = lx(e), a = r.get(i);
				a || ((a = n.querySelector(ux(i))) || (e = T({
					src: e,
					async: !0,
					type: "module"
				}, t), (t = T8.get(i)) && mx(e, t), a = n.createElement("script"), sr(a), g6(a, "link", e), n.head.appendChild(a)), a = {
					type: "script",
					instance: a,
					count: 1,
					state: null
				}, r.set(i, a));
			}
		}
	};
	var nx = typeof document > "u" ? null : document;
	function rx(e, t, n) {
		var r = nx;
		if (r && typeof t == "string" && t) {
			var i = Tr(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), E8.has(i) || (E8.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), g6(t, "link", e), sr(t), r.head.appendChild(t)));
		}
	}
	function ix(e, t, n, r) {
		var a = (a = Ce.current) ? ex(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = ax(n.href), t = or(a).hoistableStyles, (r = t.get(n)) || (r = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
					e = ax(n.href);
					var o = or(a).hoistableStyles, s = o.get(e);
					if (s || (a = a.ownerDocument || a, s = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, o.set(e, s), (o = a.querySelector(ox(e))) ? o._p || (s.instance = o, s.state.loading = 5) : ((o = T8.get(e)) || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, T8.set(e, o)), cx(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
					return s;
				}
				if (t && r !== null) throw Error(i(529, ""));
				return null;
			case "script": return t = n.async, typeof (n = n.src) == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = lx(n), t = or(a).hoistableScripts, (r = t.get(n)) || (r = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(i(444, e));
		}
	}
	function ax(e) {
		return "href=\"" + Tr(e) + "\"";
	}
	function ox(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function sx(e) {
		return T({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function cx(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[tr]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[tr] = !0, t.onload = t.onerror = R.bind(null, t), g6(t, "link", n), sr(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function lx(e) {
		return "[src=\"" + Tr(e) + "\"]";
	}
	function ux(e) {
		return "script[async]" + e;
	}
	function dx(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + Tr(n.href) + "\"]");
				if (r) return t.instance = r, sr(r), r;
				var a = T({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), sr(r), g6(r, "style", a), fx(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = ax(n.href);
				var o = e.querySelector(ox(a));
				if (o) return t.state.loading |= 4, t.instance = o, sr(o), o;
				r = sx(n), (a = T8.get(a)) && px(r, a), o = (e.ownerDocument || e).createElement("link"), sr(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), g6(o, "link", r), t.state.loading |= 4, fx(o, n.precedence, e), t.instance = o;
			case "script": return o = lx(n.src), (a = e.querySelector(ux(o))) ? (t.instance = a, sr(a), a) : (r = n, (a = T8.get(o)) && (r = T({}, n), mx(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), sr(a), g6(a, "link", r), e.head.appendChild(a), t.instance = a);
			case "void": return null;
			default: throw Error(i(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, fx(r, n.precedence, e));
		return t.instance;
	}
	function fx(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n).insertBefore(e, t.firstChild);
	}
	function px(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.title ??= t.title;
	}
	function mx(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.integrity ??= t.integrity;
	}
	var hx = null;
	function gx(e, t, n) {
		if (hx === null) {
			var r = /* @__PURE__ */ new Map(), i = hx = /* @__PURE__ */ new Map();
			i.set(n, r);
		} else i = hx, (r = i.get(n)) || (r = /* @__PURE__ */ new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[er] || a[bn] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function _x(e, t, n) {
		(e = e.ownerDocument || e).head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function vx(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function yx(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function bx(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function xx(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += bx(t), e.suspenseyImages.push(t)), e = Ex.bind(e), t.decode().then(e, e));
	}
	function Sx(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = ax(r.href), a = t.querySelector(ox(i));
				if (a) {
					typeof (t = a._p) == "object" && t && typeof t.then == "function" && (e.count++, e = Tx.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, sr(a);
					return;
				}
				a = t.ownerDocument || t, r = sx(r), (i = T8.get(i)) && px(r, i), a = a.createElement("link"), sr(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), g6(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = Tx.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var Cx = 0;
	function wx(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) t5(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function Tx() {
		this.count--, wx(this);
	}
	function Ex() {
		this.imgCount--, wx(this);
	}
	var e5 = null;
	function t5(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, e5 = /* @__PURE__ */ new Map(), t.forEach(n5, e), e5 = null, Tx.call(e));
	}
	function n5(e, t) {
		if (!(t.state.loading & 4)) {
			var n = e5.get(e);
			if (n) var r = n.get(null);
			else {
				n = /* @__PURE__ */ new Map(), e5.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), (a = n.get(o) || r) === r && n.set(null, i), n.set(o, i), this.count++, r = Tx.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e).insertBefore(i, e.firstChild), t.state.loading |= 4;
		}
	}
	var r5 = {
		$$typeof: M,
		Provider: null,
		Consumer: null,
		_currentValue: he,
		_currentValue2: he,
		_threadCount: 0
	};
	function i5(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = un(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = un(0), this.hiddenUpdates = un(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function a5(e, t, n, r, i, a) {
		i = function(e) {
			return e ? e = Sc : Sc;
		}(i), r.context === null ? r.context = i : r.pendingContext = i, r = of(t), r.payload = { element: n }, (a = a === void 0 ? null : a) !== null && (r.callback = a), (n = sf(e, r, t)) !== null && (E2(n, e, t), cf(n, e, t));
	}
	function o5(e, t) {
		if ((e = e.memoizedState) !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function s5(e, t) {
		o5(e, t), (e = e.alternate) && o5(e, t);
	}
	function c5(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = yc(e, 67108864);
			t !== null && E2(t, e, 67108864), s5(e, 67108864);
		}
	}
	function l5(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = C2();
			t = hn(t);
			var n = yc(e, t);
			n !== null && E2(n, e, t), s5(e, t);
		}
	}
	var u5 = !0;
	function d5(e, t, n, r) {
		var i = P.T;
		P.T = null;
		var a = F.p;
		try {
			F.p = 2, p5(e, t, n, r);
		} finally {
			F.p = a, P.T = i;
		}
	}
	function f5(e, t, n, r) {
		var i = P.T;
		P.T = null;
		var a = F.p;
		try {
			F.p = 8, p5(e, t, n, r);
		} finally {
			F.p = a, P.T = i;
		}
	}
	function p5(e, t, n, r) {
		if (u5) {
			var i = m5(r);
			if (i === null) o6(e, t, r, h5, n), E5(e, r);
			else if (function(e, t, n, r, i) {
				switch (t) {
					case "focusin": return y5 = q(y5, e, t, n, r, i), !0;
					case "dragenter": return b5 = q(b5, e, t, n, r, i), !0;
					case "mouseover": return x5 = q(x5, e, t, n, r, i), !0;
					case "pointerover":
						var a = i.pointerId;
						return S5.set(a, q(S5.get(a) || null, e, t, n, r, i)), !0;
					case "gotpointercapture": return a = i.pointerId, C5.set(a, q(C5.get(a) || null, e, t, n, r, i)), !0;
				}
				return !1;
			}(i, e, t, n, r)) r.stopPropagation();
			else if (E5(e, r), t & 4 && -1 < T5.indexOf(e)) {
				for (; i !== null;) {
					var a = ir(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if ((a = a.stateNode).current.memoizedState.isDehydrated) {
								var o = an(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - Tt(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									h3(a), !(gy & 6) && (c2 = pt() + 500, g3(0, !1));
								}
							}
							break;
						case 31:
						case 13: (s = yc(a, 2)) !== null && E2(s, a, 2), i4(), s5(a, 2);
					}
					if ((a = m5(r)) === null && o6(e, t, r, h5, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else o6(e, t, r, null, n);
		}
	}
	function m5(e) {
		return e = hi(e), g5(e);
	}
	var h5 = null;
	function g5(e) {
		if (h5 = null, (e = rr(e)) !== null) {
			var t = a(e);
			if (t === null) e = null;
			else {
				var n = t.tag;
				if (n === 13) {
					if ((e = o(t)) !== null) return e;
					e = null;
				} else if (n === 31) {
					if ((e = s(t)) !== null) return e;
					e = null;
				} else if (n === 3) {
					if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
					e = null;
				} else t !== e && (e = null);
			}
		}
		return h5 = e, null;
	}
	function _5(e) {
		switch (e) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (mt()) {
				case ht: return 2;
				case gt: return 8;
				case _t:
				case vt: return 32;
				case yt: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var v5 = !1, y5 = null, b5 = null, x5 = null, S5 = /* @__PURE__ */ new Map(), C5 = /* @__PURE__ */ new Map(), w5 = [], T5 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function E5(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				y5 = null;
				break;
			case "dragenter":
			case "dragleave":
				b5 = null;
				break;
			case "mouseover":
			case "mouseout":
				x5 = null;
				break;
			case "pointerover":
			case "pointerout":
				S5.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": C5.delete(t.pointerId);
		}
	}
	function q(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = ir(t)) !== null && c5(t)) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i)), e;
	}
	function e7(e) {
		var t = rr(e.target);
		if (t !== null) {
			var n = a(t);
			if (n !== null) {
				if ((t = n.tag) === 13) {
					if ((t = o(n)) !== null) {
						e.blockedOn = t, vn(e.priority, function() {
							l5(n);
						});
						return;
					}
				} else if (t === 31) {
					if ((t = s(n)) !== null) {
						e.blockedOn = t, vn(e.priority, function() {
							l5(n);
						});
						return;
					}
				} else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
					e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
					return;
				}
			}
		}
		e.blockedOn = null;
	}
	function t7(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = m5(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				mi = r, n.target.dispatchEvent(r), mi = null;
			} else return (t = ir(n)) !== null && c5(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function n7(e, t, n) {
		t7(e) && n.delete(t);
	}
	function r7() {
		v5 = !1, y5 !== null && t7(y5) && (y5 = null), b5 !== null && t7(b5) && (b5 = null), x5 !== null && t7(x5) && (x5 = null), S5.forEach(n7), C5.forEach(n7);
	}
	function i7(e, n) {
		e.blockedOn === n && (e.blockedOn = null, v5 || (v5 = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, r7)));
	}
	var a7 = null;
	function o7(e) {
		a7 !== e && (a7 = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			a7 === e && (a7 = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (g5(r || n) === null) continue;
					break;
				}
				var a = ir(n);
				a !== null && (e.splice(t, 3), t -= 3, _h(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function s7(e) {
		function t(t) {
			return i7(t, e);
		}
		y5 !== null && i7(y5, e), b5 !== null && i7(b5, e), x5 !== null && i7(x5, e), S5.forEach(t), C5.forEach(t);
		for (var n = 0; n < w5.length; n++) {
			var r = w5[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < w5.length && (n = w5[0]).blockedOn === null;) e7(n), n.blockedOn === null && w5.shift();
		if ((n = (e.ownerDocument || e).$$reactFormReplay) != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[xn] || null;
			if (typeof a == "function") o || o7(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[xn] || null) s = o.formAction;
					else if (g5(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), o7(n);
			}
		}
	}
	function c7() {
		function e(e) {
			e.canIntercept && e.info === "react-transition" && e.intercept({
				handler: function() {
					return new Promise(function(e) {
						return i = e;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function t() {
			i !== null && (i(), i = null), r || setTimeout(n, 20);
		}
		function n() {
			if (!r && !navigation.transition) {
				var e = navigation.currentEntry;
				e && e.url != null && navigation.navigate(e.url, {
					state: e.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if (typeof navigation == "object") {
			var r = !1, i = null;
			return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
				r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), i !== null && (i(), i = null);
			};
		}
	}
	function l7(e) {
		this._internalRoot = e;
	}
	function u7(e) {
		this._internalRoot = e;
	}
	u7.prototype.render = l7.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(i(409));
		a5(t.current, C2(), e, t, null, null);
	}, u7.prototype.unmount = l7.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			a5(e.current, 2, null, e, null, null), i4(), t[Sn] = null;
		}
	}, u7.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = _n();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < w5.length && t !== 0 && t < w5[n].priority; n++);
			w5.splice(n, 0, e), n === 0 && e7(e);
		}
	};
	var d7 = n.version;
	if (d7 !== "19.3.1") throw Error(i(527, d7, "19.3.1"));
	F.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = function(e) {
			var t = e.alternate;
			if (!t) {
				if ((t = a(e)) === null) throw Error(i(188));
				return t === e ? e : null;
			}
			for (var n = e, r = t;;) {
				var o = n.return;
				if (o === null) break;
				var s = o.alternate;
				if (s === null) {
					if ((r = o.return) !== null) {
						n = r;
						continue;
					}
					break;
				}
				if (o.child === s.child) {
					for (s = o.child; s;) {
						if (s === n) return c(o), e;
						if (s === r) return c(o), t;
						s = s.sibling;
					}
					throw Error(i(188));
				}
				if (n.return !== r.return) n = o, r = s;
				else {
					for (var l = !1, u = o.child; u;) {
						if (u === n) {
							l = !0, n = o, r = s;
							break;
						}
						if (u === r) {
							l = !0, r = o, n = s;
							break;
						}
						u = u.sibling;
					}
					if (!l) {
						for (u = s.child; u;) {
							if (u === n) {
								l = !0, n = s, r = o;
								break;
							}
							if (u === r) {
								l = !0, r = s, n = o;
								break;
							}
							u = u.sibling;
						}
						if (!l) throw Error(i(189));
					}
				}
				if (n.alternate !== r) throw Error(i(190));
			}
			if (n.tag !== 3) throw Error(i(188));
			return n.stateNode.current === n ? e : t;
		}(t), e = e === null ? null : l(e), e = e === null ? null : e.stateNode;
	};
	var f7 = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: P,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var p7 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!p7.isDisabled && p7.supportsFiber) try {
			St = p7.inject(f7), Ct = p7;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11) throw Error(i(299));
		var n = !1, r = "", a = pg, o = mg, s = hg;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (a = t.onUncaughtError), t.onCaughtError !== void 0 && (o = t.onCaughtError), t.onRecoverableError !== void 0 && (s = t.onRecoverableError)), t = function(e, t, n, r, i, a, o, s, c, l, u, d) {
			return e = new i5(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = wc(3, null, null, t), e.current = a, a.stateNode = e, t = Cu(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
				element: r,
				isDehydrated: n,
				cache: t
			}, rf(a), e;
		}(e, 1, !1, null, null, n, r, null, a, o, s, c7), e[Sn] = t.current, i6(e), new l7(t);
	};
})), 
// src/lib/portal.tsx
g = (/* @__PURE__ */ e(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = h();
})))(), _ = /* @__PURE__ */ t(f(), 1), v = /* @__PURE__ */ t(f()), y = _.createContext(null);
function b() {
	return _.useContext(y);
}
// src/lib/host.ts
var x = "stx-host-scroll-fix", 
// node_modules/.pnpm/react@19.3.1/node_modules/react/cjs/react-jsx-runtime.production.js
S = /* @__PURE__ */ e(((e) => {
	var t = Symbol.for("react.transitional.element");
	function n(e, n, r) {
		var i = null;
		if (r !== void 0 && (i = "" + r), n.key !== void 0 && (i = "" + n.key), "key" in n) for (var a in r = {}, n) a !== "key" && (r[a] = n[a]);
		else r = n;
		return n = r.ref, {
			$$typeof: t,
			type: e,
			key: i,
			ref: n === void 0 ? null : n,
			props: r
		};
	}
	e.Fragment = Symbol.for("react.fragment"), e.jsx = n, e.jsxs = n;
})), 
// src/lib/bridge.tsx
C = (/* @__PURE__ */ e(((e, t) => {
	t.exports = S();
})))(), w = _.createContext(null);
function T({ value: e, children: t }) {
	let n = {
		kind: e.kind,
		props: e.props ?? {},
		initialState: e.initialState ?? {},
		events: e.events ?? [],
		frontendKey: e.frontendKey,
		setState: e.setState,
		setTrigger: e.setTrigger
	};
	return /* @__PURE__ */ C.jsx(w.Provider, {
		value: n,
		children: t
	});
}
function E() {
	let e = _.useContext(w);
	if (!e) throw Error("stx component rendered outside StxProvider");
	return e;
}
function D() {
	let e = E();
	return _.useCallback((t, n) => {
		e.events.includes(t) && e.setTrigger(t, n);
	}, [e]);
}
function O(e, t) {
	if (Object.is(e, t)) return !0;
	if (typeof e != typeof t) return !1;
	if (e && t && typeof e == "object") try {
		return JSON.stringify(e) === JSON.stringify(t);
	} catch {}
	return !1;
}
function k(e, t) {
	let n = E(), r = n.initialState && e in n.initialState ? n.initialState[e] : t, [i, a] = _.useState(r), o = _.useRef(r), s = _.useRef(r);
	return s.current = r, _.useEffect(() => {
		O(r, o.current) || (o.current = r, a(r));
	}, [r]), [i, _.useCallback((t) => {
		a((r) => {
			let i = typeof t == "function" ? t(r) : t;
			return O(i, o.current) || (o.current = i, n.setState(e, i)), i;
		});
	}, [n, e])];
}
// src/generated/themes.ts
var ee = [
	{
		name: "light",
		label: "Light",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(100% 0 0)",
			card: "oklch(98% 0 0)",
			primary: "oklch(45% 0.24 277.023)",
			accent: "oklch(77% 0.152 181.912)",
			fg: "oklch(21% 0.006 285.885)"
		}
	},
	{
		name: "dark",
		label: "Dark",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(25.33% 0.016 252.42)",
			card: "oklch(23.26% 0.014 253.1)",
			primary: "oklch(58% 0.233 277.117)",
			accent: "oklch(77% 0.152 181.912)",
			fg: "oklch(97.807% 0.029 256.847)"
		}
	},
	{
		name: "abyss",
		label: "Abyss",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(20% 0.08 209)",
			card: "oklch(15% 0.08 209)",
			primary: "oklch(92% 0.2653 125)",
			accent: "oklch(43% 0 0)",
			fg: "oklch(90% 0.076 70.697)"
		}
	},
	{
		name: "acid",
		label: "Acid",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(98% 0 0)",
			card: "oklch(95% 0 0)",
			primary: "oklch(71.9% 0.357 330.759)",
			accent: "oklch(92.78% 0.264 122.962)",
			fg: "oklch(0% 0 0)"
		}
	},
	{
		name: "aqua",
		label: "Aqua",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(37% 0.146 265.522)",
			card: "oklch(28% 0.091 267.935)",
			primary: "oklch(85.661% 0.144 198.645)",
			accent: "oklch(93.426% 0.102 94.555)",
			fg: "oklch(90% 0.058 230.902)"
		}
	},
	{
		name: "autumn",
		label: "Autumn",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(95.814% 0 0)",
			card: "oklch(89.107% 0 0)",
			primary: "oklch(40.723% 0.161 17.53)",
			accent: "oklch(73.425% 0.094 60.729)",
			fg: "oklch(19.162% 0 0)"
		}
	},
	{
		name: "black",
		label: "Black",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(0% 0 0)",
			card: "oklch(19% 0 0)",
			primary: "oklch(35% 0 0)",
			accent: "oklch(35% 0 0)",
			fg: "oklch(87.609% 0 0)"
		}
	},
	{
		name: "bumblebee",
		label: "Bumblebee",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(100% 0 0)",
			card: "oklch(97% 0 0)",
			primary: "oklch(85% 0.199 91.936)",
			accent: "oklch(0% 0 0)",
			fg: "oklch(20% 0 0)"
		}
	},
	{
		name: "business",
		label: "Business",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(24.353% 0 0)",
			card: "oklch(22.648% 0 0)",
			primary: "oklch(41.703% 0.099 251.473)",
			accent: "oklch(67.271% 0.167 35.791)",
			fg: "oklch(84.87% 0 0)"
		}
	},
	{
		name: "caramellatte",
		label: "Caramellatte",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(98% 0.016 73.684)",
			card: "oklch(95% 0.038 75.164)",
			primary: "oklch(0% 0 0)",
			accent: "oklch(46.44% 0.111 37.85)",
			fg: "oklch(40% 0.123 38.172)"
		}
	},
	{
		name: "cmyk",
		label: "Cmyk",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(100% 0 0)",
			card: "oklch(95% 0 0)",
			primary: "oklch(71.772% 0.133 239.443)",
			accent: "oklch(94.228% 0.189 105.306)",
			fg: "oklch(20% 0 0)"
		}
	},
	{
		name: "coffee",
		label: "Coffee",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(24% 0.023 329.708)",
			card: "oklch(21% 0.021 329.708)",
			primary: "oklch(71.996% 0.123 62.756)",
			accent: "oklch(42.621% 0.074 224.389)",
			fg: "oklch(72.354% 0.092 79.129)"
		}
	},
	{
		name: "corporate",
		label: "Corporate",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(100% 0 0)",
			card: "oklch(93% 0 0)",
			primary: "oklch(58% 0.158 241.966)",
			accent: "oklch(60% 0.118 184.704)",
			fg: "oklch(22.389% 0.031 278.072)"
		}
	},
	{
		name: "cupcake",
		label: "Cupcake",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(97.788% 0.004 56.375)",
			card: "oklch(93.982% 0.007 61.449)",
			primary: "oklch(85% 0.138 181.071)",
			accent: "oklch(90% 0.076 70.697)",
			fg: "oklch(23.574% 0.066 313.189)"
		}
	},
	{
		name: "cyberpunk",
		label: "Cyberpunk",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(94.51% 0.179 104.32)",
			card: "oklch(91.51% 0.179 104.32)",
			primary: "oklch(74.22% 0.209 6.35)",
			accent: "oklch(71.86% 0.217 310.43)",
			fg: "oklch(0% 0 0)"
		}
	},
	{
		name: "dim",
		label: "Dim",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(30.857% 0.023 264.149)",
			card: "oklch(28.036% 0.019 264.182)",
			primary: "oklch(86.133% 0.141 139.549)",
			accent: "oklch(74.229% 0.133 311.379)",
			fg: "oklch(82.901% 0.031 222.959)"
		}
	},
	{
		name: "dracula",
		label: "Dracula",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(28.822% 0.022 277.508)",
			card: "oklch(26.805% 0.02 277.508)",
			primary: "oklch(75.461% 0.183 346.812)",
			accent: "oklch(83.392% 0.124 66.558)",
			fg: "oklch(97.747% 0.007 106.545)"
		}
	},
	{
		name: "emerald",
		label: "Emerald",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(100% 0 0)",
			card: "oklch(93% 0 0)",
			primary: "oklch(76.662% 0.135 153.45)",
			accent: "oklch(72.772% 0.149 33.2)",
			fg: "oklch(35.519% 0.032 262.988)"
		}
	},
	{
		name: "fantasy",
		label: "Fantasy",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(100% 0 0)",
			card: "oklch(93% 0 0)",
			primary: "oklch(37.45% 0.189 325.02)",
			accent: "oklch(75.98% 0.204 56.72)",
			fg: "oklch(27.807% 0.029 256.847)"
		}
	},
	{
		name: "forest",
		label: "Forest",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(20.84% 0.008 17.911)",
			card: "oklch(18.522% 0.007 17.911)",
			primary: "oklch(68.628% 0.185 148.958)",
			accent: "oklch(70.628% 0.119 185.713)",
			fg: "oklch(83.768% 0.001 17.911)"
		}
	},
	{
		name: "garden",
		label: "Garden",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(92.951% 0.002 17.197)",
			card: "oklch(86.445% 0.002 17.197)",
			primary: "oklch(62.45% 0.278 3.836)",
			accent: "oklch(56.273% 0.054 154.39)",
			fg: "oklch(16.961% 0.001 17.32)"
		}
	},
	{
		name: "halloween",
		label: "Halloween",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(21% 0.006 56.043)",
			card: "oklch(14% 0.004 49.25)",
			primary: "oklch(77.48% 0.204 60.62)",
			accent: "oklch(64.8% 0.223 136.073)",
			fg: "oklch(84.955% 0 0)"
		}
	},
	{
		name: "lemonade",
		label: "Lemonade",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(98.71% 0.02 123.72)",
			card: "oklch(91.8% 0.018 123.72)",
			primary: "oklch(58.92% 0.199 134.6)",
			accent: "oklch(85.39% 0.201 100.73)",
			fg: "oklch(19.742% 0.004 123.72)"
		}
	},
	{
		name: "lofi",
		label: "Lofi",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(100% 0 0)",
			card: "oklch(97% 0 0)",
			primary: "oklch(15.906% 0 0)",
			accent: "oklch(26.861% 0 0)",
			fg: "oklch(0% 0 0)"
		}
	},
	{
		name: "luxury",
		label: "Luxury",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(14.076% 0.004 285.822)",
			card: "oklch(20.219% 0.004 308.229)",
			primary: "oklch(100% 0 0)",
			accent: "oklch(36.674% 0.051 338.825)",
			fg: "oklch(75.687% 0.123 76.89)"
		}
	},
	{
		name: "night",
		label: "Night",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(20.768% 0.039 265.754)",
			card: "oklch(19.314% 0.037 265.754)",
			primary: "oklch(75.351% 0.138 232.661)",
			accent: "oklch(72.36% 0.176 350.048)",
			fg: "oklch(84.153% 0.007 265.754)"
		}
	},
	{
		name: "nord",
		label: "Nord",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(95.127% 0.007 260.731)",
			card: "oklch(93.299% 0.01 261.788)",
			primary: "oklch(59.435% 0.077 254.027)",
			accent: "oklch(77.464% 0.062 217.469)",
			fg: "oklch(32.437% 0.022 264.182)"
		}
	},
	{
		name: "pastel",
		label: "Pastel",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(100% 0 0)",
			card: "oklch(98.462% 0.001 247.838)",
			primary: "oklch(90% 0.063 306.703)",
			accent: "oklch(90% 0.093 164.15)",
			fg: "oklch(20% 0 0)"
		}
	},
	{
		name: "retro",
		label: "Retro",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(91.637% 0.034 90.515)",
			card: "oklch(88.272% 0.049 91.774)",
			primary: "oklch(80% 0.114 19.571)",
			accent: "oklch(68% 0.162 75.834)",
			fg: "oklch(41% 0.112 45.904)"
		}
	},
	{
		name: "silk",
		label: "Silk",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(97% 0.0035 67.78)",
			card: "oklch(95% 0.0081 61.42)",
			primary: "oklch(23.27% 0.0249 284.3)",
			accent: "oklch(23.27% 0.0249 284.3)",
			fg: "oklch(40% 0.0081 61.42)"
		}
	},
	{
		name: "sunset",
		label: "Sunset",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(22% 0.019 237.69)",
			card: "oklch(20% 0.019 237.69)",
			primary: "oklch(74.703% 0.158 39.947)",
			accent: "oklch(71.294% 0.166 299.844)",
			fg: "oklch(77.383% 0.043 245.096)"
		}
	},
	{
		name: "synthwave",
		label: "Synthwave",
		category: "DaisyUI",
		source: "daisyui",
		mode: "dark",
		description: "DaisyUI built-in dark theme.",
		preview: {
			bg: "oklch(15% 0.09 281.288)",
			card: "oklch(20% 0.09 281.288)",
			primary: "oklch(71% 0.202 349.761)",
			accent: "oklch(75% 0.183 55.934)",
			fg: "oklch(78% 0.115 274.713)"
		}
	},
	{
		name: "valentine",
		label: "Valentine",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(97% 0.014 343.198)",
			card: "oklch(94% 0.028 342.258)",
			primary: "oklch(65% 0.241 354.308)",
			accent: "oklch(82% 0.111 230.318)",
			fg: "oklch(52% 0.223 3.958)"
		}
	},
	{
		name: "winter",
		label: "Winter",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(100% 0 0)",
			card: "oklch(97.466% 0.011 259.822)",
			primary: "oklch(56.86% 0.255 257.57)",
			accent: "oklch(59.939% 0.191 335.171)",
			fg: "oklch(41.886% 0.053 255.824)"
		}
	},
	{
		name: "wireframe",
		label: "Wireframe",
		category: "DaisyUI",
		source: "daisyui",
		mode: "light",
		description: "DaisyUI built-in light theme.",
		preview: {
			bg: "oklch(100% 0 0)",
			card: "oklch(97% 0 0)",
			primary: "oklch(87% 0 0)",
			accent: "oklch(87% 0 0)",
			fg: "oklch(20% 0 0)"
		}
	},
	{
		name: "arc",
		label: "Arc Pastel Glass",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Translucent spatial browser chrome: soft pastel iris/peach backdrop, frosted blur panels, vivid iris (#7C3AED), and rose shimmer.",
		preview: {
			bg: "#F6F1FF",
			card: "#FFFFFF",
			primary: "#7C3AED",
			accent: "#EC4899",
			fg: "#1E1633"
		}
	},
	{
		name: "aurora_glass",
		label: "Aurora Frosted Glass",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "VisionOS / Arc frosted glass aesthetic: ambient mesh gradient canvas, translucent panels, sapphire iris (#5B5FE8) & cyan aura.",
		preview: {
			bg: "#EEF3FF",
			card: "#FFFFFF",
			primary: "#5B5FE8",
			accent: "#06B6D4",
			fg: "#13172B"
		}
	},
	{
		name: "bauhaus",
		label: "Bauhaus Swiss Poster",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Gallery chalk backdrop paired with signal vermilion, architectural cobalt accent, and crisp structural geometry.",
		preview: {
			bg: "#F7F6F1",
			card: "#FFFFFF",
			primary: "#D64531",
			accent: "#25539C",
			fg: "#141413"
		}
	},
	{
		name: "catppuccin",
		label: "Catppuccin Mocha & Mauve",
		category: "Curated",
		source: "curated",
		mode: "dark",
		description: "Beloved pastel dark/light theme: Catppuccin Mocha (#1E1E2E) + Mauve (#CBA6F7) dark default, Latte (#EFF1F5) daylight mode.",
		preview: {
			bg: "#1E1E2E",
			card: "#262637",
			primary: "#CBA6F7",
			accent: "#F5C2E7",
			fg: "#CDD6F4"
		}
	},
	{
		name: "claude",
		label: "Claude Editorial (Warm Classical)",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Warm parchment paper (#FAF9F5), iconic terracotta coral (#D97757), warm charcoal ink, and classical serif headings inspired by Claude web.",
		preview: {
			bg: "#FAF9F5",
			card: "#FFFFFF",
			primary: "#D97757",
			accent: "#C96A4B",
			fg: "#1A1915"
		}
	},
	{
		name: "claude_retro",
		label: "Claude Retro Study",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Antique vellum paper, sienna terracotta, library sage accent, and classical serif typography for timeless web journals and tools.",
		preview: {
			bg: "#F5EFE4",
			card: "#FBF8F1",
			primary: "#C85A32",
			accent: "#4E6E58",
			fg: "#231B15"
		}
	},
	{
		name: "cursor",
		label: "Cursor IDE Slate",
		category: "Curated",
		source: "curated",
		mode: "dark",
		description: "AI-native code editor chrome: deep carbon midnight (#09090D), sharp electric cobalt (#3B82F6) focus rings, and quiet slate panels.",
		preview: {
			bg: "#09090D",
			card: "#12131A",
			primary: "#60A5FA",
			accent: "#6366F1",
			fg: "#F4F4F7"
		}
	},
	{
		name: "cyber_neo",
		label: "Cyber Yellow Brutalist",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "High-voltage cyber neo-brutalism: warm cream paper (#FFFBEB), electric voltage yellow (#FACC15) CTAs, magenta accent, and 2.5px ink blocks.",
		preview: {
			bg: "#FFFBEB",
			card: "#FFFFFF",
			primary: "#FACC15",
			accent: "#EC4899",
			fg: "#09090B"
		}
	},
	{
		name: "espresso",
		label: "Espresso & Brass",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Warm oat cream, roasted mahogany copper, and golden crema highlights crafted for cozy developer studios and notebooks.",
		preview: {
			bg: "#F8F4EE",
			card: "#FFFDF9",
			primary: "#A3582B",
			accent: "#C88D48",
			fg: "#211712"
		}
	},
	{
		name: "figma",
		label: "Figma Multiplayer",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Design studio canvas: neutral light workbench (#F5F5F5), vibrant selection blue (#0D99FF), and FigJam orchid accent (#A259FF).",
		preview: {
			bg: "#F5F5F5",
			card: "#FFFFFF",
			primary: "#0D99FF",
			accent: "#A259FF",
			fg: "#1E1E1E"
		}
	},
	{
		name: "gitdiagram",
		label: "GitDiagram Lilac (Neo-Brutalist)",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Inspired by gitdiagram.com: pastel lilac canvas (#F2E6FF), electric orchid (#BF81FD) CTAs, crisp 2.5px ink borders, and hard offset block shadows.",
		preview: {
			bg: "#F2E6FF",
			card: "#FFFFFF",
			primary: "#BF81FD",
			accent: "#8B5CF6",
			fg: "#0A0A0A"
		}
	},
	{
		name: "lavender",
		label: "Lavender Atelier",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Crisp alabaster canvas accented by refined soft iris and periwinkle slate for modern AI workspaces and SaaS apps.",
		preview: {
			bg: "#F9F8FD",
			card: "#FFFFFF",
			primary: "#6A57CE",
			accent: "#8C7AE6",
			fg: "#1C192B"
		}
	},
	{
		name: "linear",
		label: "Linear Precision Dark",
		category: "Curated",
		source: "curated",
		mode: "dark",
		description: "Signature Linear desktop aesthetic: deep steel obsidian (#0B0C10), translucent hairline surfaces, and crisp #5E6AD2 indigo.",
		preview: {
			bg: "#0B0C10",
			card: "#13151C",
			primary: "#5E6AD2",
			accent: "#26B5CE",
			fg: "#F2F4F8"
		}
	},
	{
		name: "matcha",
		label: "Kyoto Matcha",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Calming washi rice paper canvas with ceremonial matcha green, bamboo sage, and soft classical serif headers.",
		preview: {
			bg: "#F6F8F3",
			card: "#FFFFFF",
			primary: "#3D6E4C",
			accent: "#859D6A",
			fg: "#1C271E"
		}
	},
	{
		name: "midnight_ink",
		label: "Midnight Ink & Copper",
		category: "Curated",
		source: "curated",
		mode: "dark",
		description: "Low-glare nocturne obsidian surface with luminous copper-amber primary and teal slate highlights (defaults to dark mode).",
		preview: {
			bg: "#111318",
			card: "#181C23",
			primary: "#D97E38",
			accent: "#3D7A80",
			fg: "#F2F4F8"
		}
	},
	{
		name: "mintlify",
		label: "Mintlify Docs Emerald",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Developer documentation aesthetic: luminous mint-white paper (#FAFFFD), emerald (#0D9373 / #18E299) highlights, and hairline clarity.",
		preview: {
			bg: "#FAFFFD",
			card: "#FFFFFF",
			primary: "#0D9373",
			accent: "#0EA5E9",
			fg: "#0B221B"
		}
	},
	{
		name: "monokai",
		label: "Monokai Pro Studio",
		category: "Curated",
		source: "curated",
		mode: "dark",
		description: "Iconic Monokai Pro dev palette: warm charcoal plum (#2D2A2E), bright amber gold (#FFD866) primary accents, and coral/cyan balance.",
		preview: {
			bg: "#2D2A2E",
			card: "#363237",
			primary: "#FFD866",
			accent: "#FF6188",
			fg: "#FCFCFA"
		}
	},
	{
		name: "neo_amber",
		label: "Retro Putty & Tangerine",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Teenage Engineering / retro Mac pop: warm putty canvas (#FFF6E5), bold tangerine (#FF6B35) buttons, and inked offset panels.",
		preview: {
			bg: "#FFF6E5",
			card: "#FFFFFF",
			primary: "#FF6B35",
			accent: "#FFD166",
			fg: "#18120B"
		}
	},
	{
		name: "neo_lime",
		label: "Acid Lime Brutalist",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Gumroad / acid brutalism: raw chalk paper (#FAF9F0), electric lime (#B8F227) CTAs, bold ink frames, and hard drop shadows.",
		preview: {
			bg: "#FAF9F0",
			card: "#FFFFFF",
			primary: "#B8F227",
			accent: "#FACC15",
			fg: "#09090B"
		}
	},
	{
		name: "neo_sky",
		label: "Blueprint Sky Brutalist",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Excalidraw / blueprint pop: cool ice sky canvas (#ECFEFF), cyan spark (#22D3EE) triggers, and architectural black frames.",
		preview: {
			bg: "#EFF6FF",
			card: "#FFFFFF",
			primary: "#38BDF8",
			accent: "#818CF8",
			fg: "#0F172A"
		}
	},
	{
		name: "nordic",
		label: "Nordic Fjord",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Airy Scandinavian gallery mist, deep fjord cobalt, and frosted teal balance with clean modernist geometry.",
		preview: {
			bg: "#F4F7FA",
			card: "#FFFFFF",
			primary: "#2B5B84",
			accent: "#4E878C",
			fg: "#18222D"
		}
	},
	{
		name: "notion",
		label: "Notion Clean Workspace",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Minimalist block workspace: crisp white canvas, warm stone sidebar (#F7F6F3), graphite ink (#37352F), and calm Notion blue (#2383E2).",
		preview: {
			bg: "#FFFFFF",
			card: "#FFFFFF",
			primary: "#2383E2",
			accent: "#D9730D",
			fg: "#37352F"
		}
	},
	{
		name: "openai",
		label: "OpenAI Studio",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Clean conversational AI aesthetic: ultra-crisp paper white (#FFFFFF), signature emerald (#10A37F), and calm carbon dark mode (#212121).",
		preview: {
			bg: "#FFFFFF",
			card: "#FFFFFF",
			primary: "#10A37F",
			accent: "#3B82F6",
			fg: "#0D0D0D"
		}
	},
	{
		name: "paperback",
		label: "Paperback Literary",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Warm ivory bookstock, oxblood crimson primary, and antique brass highlights built for long-form reading and scholarly interfaces.",
		preview: {
			bg: "#FAF7F0",
			card: "#FFFFFF",
			primary: "#8E2937",
			accent: "#B07D3C",
			fg: "#1F1B18"
		}
	},
	{
		name: "perplexity",
		label: "Perplexity Answer Teal",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Answer-engine clarity: off-white editorial surface (#FCFBF8), crisp serif display titles, and signature deep teal (#20808D).",
		preview: {
			bg: "#FCFBF8",
			card: "#FFFFFF",
			primary: "#20808D",
			accent: "#2E9FA8",
			fg: "#13343B"
		}
	},
	{
		name: "raycast",
		label: "Raycast Obsidian",
		category: "Curated",
		source: "curated",
		mode: "dark",
		description: "Sleek macOS command launcher aesthetic: obsidian slate (#0C0D10), vivid crimson coral (#FF6363) actions, hairline borders, and crisp contrast.",
		preview: {
			bg: "#0C0D10",
			card: "#15171C",
			primary: "#FF6363",
			accent: "#F59E0B",
			fg: "#F5F7FA"
		}
	},
	{
		name: "stripe",
		label: "Stripe Fintech Velvet",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Elevated fintech canvas (#F6F9FC) with multi-stop crisp shadows, Stripe blurple (#635BFF), and fresh mint accents.",
		preview: {
			bg: "#F6F9FC",
			card: "#FFFFFF",
			primary: "#635BFF",
			accent: "#00D4B6",
			fg: "#0A2540"
		}
	},
	{
		name: "sunset_retro",
		label: "70s Sunset Retro",
		category: "Curated",
		source: "curated",
		mode: "light",
		description: "Warm apricot paper, analog persimmon primary, and mustard gold accent with welcoming mid-century editorial curves.",
		preview: {
			bg: "#FDF6EE",
			card: "#FFFDF9",
			primary: "#D65D3B",
			accent: "#C48A2C",
			fg: "#271913"
		}
	},
	{
		name: "supabase",
		label: "Supabase Emerald Console",
		category: "Curated",
		source: "curated",
		mode: "dark",
		description: "Developer database & auth studio palette: matte charcoal (#121212), signature Supabase emerald (#3ECF8E), crisp borders.",
		preview: {
			bg: "#121212",
			card: "#1C1C1C",
			primary: "#3ECF8E",
			accent: "#3ECF8E",
			fg: "#EDEDED"
		}
	},
	{
		name: "tokyo_night",
		label: "Tokyo Night Storm",
		category: "Curated",
		source: "curated",
		mode: "dark",
		description: "Neon midnight indigo studio inspired by Tokyo Night: deep storm sky (#1A1B26), electric periwinkle blue (#7AA2F7).",
		preview: {
			bg: "#1A1B26",
			card: "#24283B",
			primary: "#7AA2F7",
			accent: "#BB9AF7",
			fg: "#C0CAF5"
		}
	},
	{
		name: "vercel",
		label: "Vercel Monochrome Edge",
		category: "Curated",
		source: "curated",
		mode: "dark",
		description: "Ultra-crisp Next.js / Vercel edge aesthetic: pure obsidian black (#000000), hairline #262626 borders, stark contrast CTAs.",
		preview: {
			bg: "#000000",
			card: "#0A0A0A",
			primary: "#FAFAFA",
			accent: "#0070F3",
			fg: "#EDEDED"
		}
	}
], A = Object.fromEntries(ee.map((e) => [e.name, e])), 
// src/generated/themeModes.ts
j = {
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
}, 
// src/lib/nativeTheme.ts
M = "(prefers-color-scheme: dark)", te = "[data-testid=\"stMainMenuButton\"]", ne = "[data-testid=\"stMainMenuItem-theme-System\"]", N = "[data-testid=\"stMainMenuPopover\"]", re = "stActiveTheme-", ie = "-v2", ae = null, oe = null, se = null, ce = null, le = null, ue = null, de = 0, fe = Promise.resolve(), pe = null, me = null;
function P() {
	return typeof window > "u" || typeof window.matchMedia != "function" ? null : se && window.matchMedia === se ? ae : (oe = window.matchMedia, ae = window.matchMedia.bind(window));
}
function F() {
	let e = P();
	return e ? e(M).matches : !1;
}
function he() {
	return `${re}${window.location.pathname}${ie}`;
}
function ge() {
	try {
		let e = window.localStorage.getItem(he());
		if (!e) return null;
		let t = JSON.parse(e);
		return typeof t == "string" ? t : null;
	} catch {
		return null;
	}
}
function _e(e) {
	try {
		window.localStorage.setItem(he(), JSON.stringify(e));
	} catch {}
}
function ve() {
	let e = ge();
	return e === "Light" || e === "Dark";
}
function ye(e) {
	let t = P();
	if (t && oe) {
		if (ce = e, !se) {
			let e = t;
			se = ((t) => {
				let n = e(t);
				return ce ? function(e, t, n) {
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
				}(n, t, ce) : n;
			});
		}
		window.matchMedia !== se && (window.matchMedia = se);
	}
}
function be() {
	ce = null, se && oe && window.matchMedia === se && (window.matchMedia = oe);
}
function xe() {
	try {
		window.dispatchEvent(new Event("afterprint"));
	} catch {}
}
function Se(e, t) {
	let n = document.querySelector(e);
	return n ? Promise.resolve(n) : new Promise((n) => {
		let r = Date.now(), i = window.setInterval(() => {
			let a = document.querySelector(e);
			a ? (window.clearInterval(i), n(a)) : Date.now() - r >= t && (window.clearInterval(i), n(null));
		}, 10);
	});
}
async function Ce(e) {
	if (ge() === "System") return !0;
	let t = Date.now();
	for (; Date.now() - t < e;) if (await new Promise((e) => window.setTimeout(e, 10)), ge() === "System") return !0;
	return ge() === "System";
}
async function we(e, t) {
	await new Promise((e) => window.setTimeout(e, 0)), document.querySelector(N) && (t ? e.click() : window.dispatchEvent(new KeyboardEvent("keydown", {
		key: "Escape",
		bubbles: !0
	})), await new Promise((e) => window.setTimeout(e, 0)), document.querySelector(N) && window.dispatchEvent(new KeyboardEvent("keydown", {
		key: "Escape",
		bubbles: !0
	})));
}
async function Te() {
	if (!ve()) return !0;
	if (typeof document > "u") return !1;
	let e = await Se(te, 600);
	if (!e) return _e("System"), !1;
	let t = document.createElement("style");
	t.textContent = `${N}{visibility:hidden !important;opacity:0 !important;pointer-events:none !important;}`, document.head.appendChild(t);
	let n = !1;
	try {
		let t = document.querySelector(ne);
		if (!(t ||= (e.click(), n = !0, await Se(ne, 350)))) return _e("System"), await we(e, n), !1;
		t.click();
		let r = await Ce(150);
		return await we(e, n), r;
	} finally {
		t.remove();
	}
}
// src/lib/theme.tsx
var Ee = "stx:theme-change", et = "light";
function tt(e) {
	return typeof e == "string" && (e === "system" || e in A);
}
function nt(e) {
	return e?.storageKey || "stx-theme";
}
function rt(e) {
	return typeof e == "string" && (e === "system" || e in A) ? e : et;
}
var it = _.createContext({
	theme: et,
	preference: et,
	setTheme: () => void 0
});
function at() {
	return _.useContext(it);
}
function ot({ config: e, children: t }) {
	let [n, r] = _.useState(() => function(e) {
		let t = rt(e?.defaultTheme);
		return function(e) {
			try {
				let t = (e?.persist === !1 ? window.sessionStorage : window.localStorage).getItem(nt(e));
				return tt(t) ? t : null;
			} catch {
				return null;
			}
		}(e) ?? t;
	}(e)), [i, a] = _.useState(() => F()), o = nt(e), s = e?.persist !== !1;
	_.useEffect(() => {
		let e = function() {
			let e = P();
			return e ? e(M) : null;
		}();
		if (!e) return;
		function t(e) {
			a(!!e.matches);
		}
		if (typeof e.addEventListener == "function") return e.addEventListener("change", t), () => e.removeEventListener("change", t);
		let n = e;
		return n.addListener?.(t), () => n.removeListener?.(t);
	}, []), _.useEffect(() => {
		function e(e) {
			let t = e.detail?.theme;
			tt(t) && r(t);
		}
		function t(e) {
			e.key === o && tt(e.newValue) && r(e.newValue);
		}
		return window.addEventListener(Ee, e), window.addEventListener("storage", t), () => {
			window.removeEventListener(Ee, e), window.removeEventListener("storage", t);
		};
	}, [o]), _.useEffect(() => {
		(function(e) {
			let t = e === "system" ? "system" : j[e] ?? "light";
			if (typeof document > "u" || document.querySelector(".stApp") === null || !P() || (function() {
				let e = P();
				if (!e || me) return;
				let t = e(M), n = () => {
					ce && window.setTimeout(() => {
						ce && xe();
					}, 0);
				};
				typeof t.addEventListener == "function" ? t.addEventListener("change", n) : t.addListener?.(n), me = n;
			}(), t === ue && t === le && ce === (t === "system" ? null : t) && !ve())) return Promise.resolve();
			ue = t;
			let n = ++de, r = async () => {
				if (n === de) {
					if (t === "system" ? be() : ye(t), ve()) {
						if (await (ve() ? pe ||= Te().finally(() => {
							pe = null;
						}) : Promise.resolve(!0)), n !== de) return;
						t === "system" ? be() : ye(t);
					}
					xe(), n === de && (le = t);
				}
			}, i = fe.then(r, r);
			return fe = i.catch(() => void 0), i;
		})(n);
	}, [n]);
	let c = _.useCallback((t) => {
		{
			let n = {
				defaultTheme: e?.defaultTheme,
				persist: s,
				storageKey: o
			}, r = rt(t), i = window.stx;
			i && typeof i.setTheme == "function" ? i.setTheme(r) : (function(e, t) {
				try {
					(t?.persist === !1 ? window.sessionStorage : window.localStorage).setItem(nt(t), rt(e));
				} catch {}
			}(r, n), function(e) {
				window.dispatchEvent(new CustomEvent(Ee, { detail: { theme: rt(e) } }));
			}(r));
		}
	}, [
		e?.defaultTheme,
		s,
		o
	]), l = function(e, t) {
		return e === "system" ? t ?? F() ? "dark" : "light" : rt(e);
	}(n, i), u = _.useMemo(() => ({
		theme: l,
		preference: n,
		setTheme: c
	}), [
		l,
		n,
		c
	]);
	return /* @__PURE__ */ C.jsx(it.Provider, {
		value: u,
		children: t
	});
}
// node_modules/.pnpm/@radix-ui+react-compose-refs@1.1.7_@types+react@19.3.4_react@19.3.1/node_modules/@radix-ui/react-compose-refs/dist/index.mjs
var st = Object.defineProperty, n = (e, t) => st(e, "name", {
	value: t,
	configurable: !0
});
function lt(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
function ut(...e) {
	return (t) => {
		let n = !1, r = e.map((e) => {
			let r = lt(e, t);
			return !n && typeof r == "function" && (n = !0), r;
		});
		if (n) return () => {
			for (let t = 0; t < r.length; t++) {
				let n = r[t];
				typeof n == "function" ? n() : lt(e[t], null);
			}
		};
	};
}
function I(...e) {
	return _.useCallback(ut(...e), e);
}
n(lt, "setRef"), n(ut, "composeRefs"), n(I, "useComposedRefs");
// node_modules/.pnpm/@radix-ui+utils@0.0.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@19.3.4__f7c63350f4d874a056d17ed6674174a5/node_modules/@radix-ui/utils/dist/type-checking.mjs
var dt = Object.defineProperty, r = (e, t) => dt(e, "name", {
	value: t,
	configurable: !0
});
function pt(e) {
	return typeof e == "object" && !!e && "then" in e;
}
r(function(e) {
	return !(!e || {}.toString.call(e) !== "[object Function]");
}, "isFunction"), r(pt, "isPromiseLike");
// node_modules/.pnpm/@radix-ui+utils@0.0.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@19.3.4__f7c63350f4d874a056d17ed6674174a5/node_modules/@radix-ui/utils/dist/react.mjs
var mt = Object.defineProperty, ht = (e, t) => mt(e, "name", {
	value: t,
	configurable: !0
}), gt = _.use, _t = Symbol.for("react.lazy");
function vt(e) {
	return typeof e == "object" && !!e && "$$typeof" in e && e.$$typeof === _t && "_payload" in e && pt(e._payload);
}
function yt(e) {
	let t = e;
	for (; vt(t) && typeof gt == "function";) t = gt(t._payload);
	return t;
}
ht(vt, "isLazyComponent"), ht(yt, "useUnwrappedLazy");
// node_modules/.pnpm/@radix-ui+react-slot@1.5.4_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@19_30c664df52377db59c6d9f8db99dd067/node_modules/@radix-ui/react-slot/dist/index.mjs
var bt = Object.defineProperty, xt = (e, t) => bt(e, "name", {
	value: t,
	configurable: !0
}), St = _.use;
// @__NO_SIDE_EFFECTS__
function Ct(e) {
	let t = _.forwardRef((t, n) => {
		let { children: r, ...i } = t, a = null, o = !1, s = [];
		r = yt(r), _.Children.forEach(r, (e) => {
			if (nn(e)) {
				o = !0;
				let t = "child" in e.props ? e.props.child : e.props.children;
				for (; vt(t) && typeof St == "function";) t = St(t._payload);
				a = Et(e, t), s.push(a?.props?.children);
			} else s.push(e);
		}), a ? a = _.cloneElement(a, void 0, s) : !o && _.Children.count(r) === 1 && _.isValidElement(r) && (a = r);
		let c = a ? tn(a) : void 0, l = I(n, c);
		if (!a) {
			if (r || r === 0) throw Error(o ? on(e) : an(e));
			return r;
		}
		let u = en(i, a.props ?? {});
		return a.type !== _.Fragment && (u.ref = n ? l : c), _.cloneElement(a, u);
	});
	return t.displayName = `${e}.Slot`, t;
}
xt(Ct, "createSlot");
var wt = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function Tt(e) {
	let t = /* @__PURE__ */ xt((e) => "child" in e ? e.children(e.child) : e.children, "Slottable");
	return t.displayName = `${e}.Slottable`, t.__radixId = wt, t;
}
xt(Tt, "createSlottable");
var Et = /* @__PURE__ */ xt((e, t) => "child" in e.props ? _.isValidElement(t) ? _.cloneElement(t, void 0, e.props.children(t.props.children)) : null : _.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function en(e, t) {
	let n = { ...t };
	for (let r in t) {
		let i = e[r], a = t[r];
		/^on[A-Z]/.test(r) ? i && a ? n[r] = (...e) => {
			let t = a(...e);
			return i(...e), t;
		} : i && (n[r] = i) : r === "style" ? n[r] = {
			...i,
			...a
		} : r === "className" ? n[r] = [i, a].filter(Boolean).join(" ") : r === "aria-describedby" && (n[r] = rn(a, i));
	}
	return {
		...e,
		...n
	};
}
function tn(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
function nn(e) {
	return _.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === wt;
}
function rn(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
xt(en, "mergeProps"), xt(tn, "getElementRef"), xt(nn, "isSlottable"), xt(rn, "concatAriaDescribedby");
var an = /* @__PURE__ */ xt((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), on = /* @__PURE__ */ xt((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), 
// node_modules/.pnpm/@radix-ui+react-primitive@2.2.4_@types+react-dom@19.3.0_@types+react@19.3.4__@types+rea_6f4ea67dd51c3701d29cc8117c6ad842/node_modules/@radix-ui/react-primitive/dist/index.mjs
sn = /* @__PURE__ */ t(m(), 1), cn = Object.defineProperty, L = [
	"a",
	"button",
	"div",
	"form",
	"h2",
	"h3",
	"img",
	"input",
	"label",
	"li",
	"nav",
	"ol",
	"p",
	"select",
	"span",
	"svg",
	"ul"
].reduce((e, t) => {
	let n = /* @__PURE__ */ Ct(`Primitive.${t}`), r = _.forwardRef((e, r) => {
		let { asChild: i, ...a } = e, o = i ? n : t;
		return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ C.jsx(o, {
			...a,
			ref: r
		});
	});
	return r.displayName = `Primitive.${t}`, {
		...e,
		[t]: r
	};
}, {});
function ln(e, t) {
	e && sn.flushSync(() => e.dispatchEvent(t));
}
((e, t) => cn(e, "name", {
	value: t,
	configurable: !0
}))(ln, "dispatchDiscreteCustomEvent");
// node_modules/.pnpm/@radix-ui+react-visually-hidden@1.2.17_@types+react-dom@19.3.0_@types+react@19.3.4__@ty_a4b032630062dd9d428e3d1ef5c1c291/node_modules/@radix-ui/react-visually-hidden/dist/index.mjs
var un = Object.defineProperty, dn = Object.freeze({
	position: "absolute",
	border: 0,
	width: 1,
	height: 1,
	padding: 0,
	margin: -1,
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	wordWrap: "normal"
}), fn = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ((e, t) => un(e, "name", {
	value: t,
	configurable: !0
}))(function(e, t) {
	return /* @__PURE__ */ C.jsx(L.span, {
		...e,
		ref: t,
		style: {
			...dn,
			...e.style
		}
	});
}, "VisuallyHidden")), 
// node_modules/.pnpm/@radix-ui+react-context@1.3.2_@types+react@19.3.4_react@19.3.1/node_modules/@radix-ui/react-context/dist/index.mjs
pn = Object.defineProperty, mn = (e, t) => pn(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function hn(e, t = []) {
	let n = [];
	function r(t, r) {
		let i = _.createContext(r);
		i.displayName = t + "Context";
		let a = n.length;
		n = [...n, r];
		let o = /* @__PURE__ */ mn((t) => {
			let { scope: n, children: r, ...o } = t, s = n?.[e]?.[a] || i, c = _.useMemo(() => o, Object.values(o));
			return /* @__PURE__ */ C.jsx(s.Provider, {
				value: c,
				children: r
			});
		}, "Provider");
		function s(n, o, s = {}) {
			let { optional: c = !1 } = s, l = o?.[e]?.[a] || i, u = _.useContext(l);
			if (u) return u;
			if (r !== void 0) return r;
			if (!c) throw Error(`\`${n}\` must be used within \`${t}\``);
		}
		return o.displayName = t + "Provider", mn(s, "useContext"), [o, s];
	}
	mn(r, "createContext");
	let i = /* @__PURE__ */ mn(() => {
		let t = n.map((e) => _.createContext(e));
		return /* @__PURE__ */ mn(function(n) {
			let r = n?.[e] || t;
			return _.useMemo(() => ({ [`__scope${e}`]: {
				...n,
				[e]: r
			} }), [n, r]);
		}, "useScope");
	}, "createScope");
	return i.scopeName = e, [r, gn(i, ...t)];
}
function gn(...e) {
	let t = e[0];
	if (e.length === 1) return t;
	let n = /* @__PURE__ */ mn(() => {
		let n = e.map((e) => ({
			useScope: e(),
			scopeName: e.scopeName
		}));
		return /* @__PURE__ */ mn(function(e) {
			let r = n.reduce((t, { useScope: n, scopeName: r }) => {
				let i = n(e)[`__scope${r}`];
				return {
					...t,
					...i
				};
			}, {});
			return _.useMemo(() => ({ [`__scope${t.scopeName}`]: r }), [r]);
		}, "useComposedScopes");
	}, "createScope");
	return n.scopeName = t.scopeName, n;
}
mn(// @__NO_SIDE_EFFECTS__
function(e, t) {
	let n = _.createContext(t);
	n.displayName = e + "Context";
	let r = /* @__PURE__ */ mn((e) => {
		let { children: t, ...r } = e, i = _.useMemo(() => r, Object.values(r));
		return /* @__PURE__ */ C.jsx(n.Provider, {
			value: i,
			children: t
		});
	}, "Provider");
	function i(r, i = {}) {
		let { optional: a = !1 } = i, o = _.useContext(n);
		if (o) return o;
		if (t !== void 0) return t;
		if (!a) throw Error(`\`${r}\` must be used within \`${e}\``);
	}
	return r.displayName = e + "Provider", mn(i, "useContext"), [r, i];
}, "createContext"), mn(hn, "createContextScope"), mn(gn, "composeContextScopes");
// node_modules/.pnpm/@radix-ui+react-use-layout-effect@1.1.6_@types+react@19.3.4_react@19.3.1/node_modules/@radix-ui/react-use-layout-effect/dist/index.mjs
var _n = globalThis?.document ? _.useLayoutEffect : () => {}, 
// node_modules/.pnpm/@radix-ui+react-collection@1.2.4_@types+react-dom@19.3.0_@types+react@19.3.4__@types+re_ff03fa98aac51df5f3f74bd769d98460/node_modules/@radix-ui/react-collection/dist/index.mjs
vn = Object.defineProperty, yn = (e, t) => vn(e, "name", {
	value: t,
	configurable: !0
});
// @__NO_SIDE_EFFECTS__
function bn(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ hn(t), [i, a] = n(t, {
		collectionRef: { current: null },
		itemMap: /* @__PURE__ */ new Map()
	}), o = /* @__PURE__ */ yn((e) => {
		let { scope: t, children: n } = e, r = _.useRef(null), a = _.useRef(/* @__PURE__ */ new Map()).current;
		return /* @__PURE__ */ C.jsx(i, {
			scope: t,
			itemMap: a,
			collectionRef: r,
			children: n
		});
	}, "CollectionProvider");
	o.displayName = t;
	let s = e + "CollectionSlot", c = /* @__PURE__ */ Ct(s), l = _.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = I(t, a(s, n).collectionRef);
		return /* @__PURE__ */ C.jsx(c, {
			ref: i,
			children: r
		});
	});
	l.displayName = s;
	let u = e + "CollectionItemSlot", d = "data-radix-collection-item", f = /* @__PURE__ */ Ct(u), p = _.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = _.useRef(null), s = I(t, o), c = a(u, n);
		return _.useEffect(() => (c.itemMap.set(o, {
			ref: o,
			...i
		}), () => void c.itemMap.delete(o))), /* @__PURE__ */ C.jsx(f, {
			[d]: "",
			ref: s,
			children: r
		});
	});
	function m(t) {
		let n = a(e + "CollectionConsumer", t);
		return _.useCallback(() => {
			let e = n.collectionRef.current;
			if (!e) return [];
			let t = Array.from(e.querySelectorAll(`[${d}]`));
			return Array.from(n.itemMap.values()).sort((e, n) => t.indexOf(e.ref.current) - t.indexOf(n.ref.current));
		}, [n.collectionRef, n.itemMap]);
	}
	return p.displayName = u, yn(m, "useCollection"), [
		{
			Provider: o,
			Slot: l,
			ItemSlot: p
		},
		m,
		r
	];
}
yn(bn, "createCollection");
var xn = /* @__PURE__ */ new WeakMap(), Sn = class e extends Map {
	static {
		yn(this, "OrderedDict");
	}
	#e;
	constructor(e) {
		super(e), this.#e = [...super.keys()], xn.set(this, !0);
	}
	set(e, t) {
		return xn.get(this) && !this.has(e) && this.#e.push(e), super.set(e, t), this;
	}
	insert(e, t, n) {
		let r = this.has(t), i = r ? this.size : this.size + 1, a = Tn(e), o = a >= 0 ? Math.min(a, i - 1) : Math.max(i + a, 0);
		if (r ? this.#e.indexOf(t) === o : o === this.size) return this.set(t, n), this;
		let s = this.#e.filter((e) => e !== t);
		s.splice(o, 0, t);
		let c = s.map((e) => [e, e === t ? n : this.get(e)]);
		this.clear();
		for (let [e, t] of c) this.set(e, t);
		return this;
	}
	with(t, n, r) {
		let i = new e(this);
		return i.insert(t, n, r), i;
	}
	before(e) {
		let t = this.#e.indexOf(e) - 1;
		if (!(t < 0)) return this.entryAt(t);
	}
	setBefore(e, t, n) {
		let r = this.#e.indexOf(e);
		if (r === -1) return this;
		let i = this.#e.indexOf(t), a = i !== -1 && i < r ? r - 1 : r;
		return this.insert(a, t, n);
	}
	after(e) {
		let t = this.#e.indexOf(e);
		if ((t = t === -1 || t === this.size - 1 ? -1 : t + 1) !== -1) return this.entryAt(t);
	}
	setAfter(e, t, n) {
		let r = this.#e.indexOf(e);
		if (r === -1) return this;
		let i = this.#e.indexOf(t), a = i !== -1 && i <= r ? r : r + 1;
		return this.insert(a, t, n);
	}
	first() {
		return this.entryAt(0);
	}
	last() {
		return this.entryAt(-1);
	}
	clear() {
		return this.#e = [], super.clear();
	}
	delete(e) {
		let t = super.delete(e);
		return t && this.#e.splice(this.#e.indexOf(e), 1), t;
	}
	deleteAt(e) {
		let t = this.keyAt(e);
		return t !== void 0 && this.delete(t);
	}
	at(e) {
		let t = Cn(this.#e, e);
		if (t !== void 0) return this.get(t);
	}
	entryAt(e) {
		let t = Cn(this.#e, e);
		if (t !== void 0) return [t, this.get(t)];
	}
	indexOf(e) {
		return this.#e.indexOf(e);
	}
	keyAt(e) {
		return Cn(this.#e, e);
	}
	from(e, t) {
		let n = this.indexOf(e);
		if (n === -1) return;
		let r = n + t;
		return r < 0 && (r = 0), r >= this.size && (r = this.size - 1), this.at(r);
	}
	keyFrom(e, t) {
		let n = this.indexOf(e);
		if (n === -1) return;
		let r = n + t;
		return r < 0 && (r = 0), r >= this.size && (r = this.size - 1), this.keyAt(r);
	}
	find(e, t) {
		let n = 0;
		for (let r of this) {
			if (Reflect.apply(e, t, [
				r,
				n,
				this
			])) return r;
			n++;
		}
	}
	findIndex(e, t) {
		let n = 0;
		for (let r of this) {
			if (Reflect.apply(e, t, [
				r,
				n,
				this
			])) return n;
			n++;
		}
		return -1;
	}
	filter(t, n) {
		let r = [], i = 0;
		for (let e of this) Reflect.apply(t, n, [
			e,
			i,
			this
		]) && r.push(e), i++;
		return new e(r);
	}
	map(t, n) {
		let r = [], i = 0;
		for (let e of this) r.push([e[0], Reflect.apply(t, n, [
			e,
			i,
			this
		])]), i++;
		return new e(r);
	}
	reduce(...e) {
		let [t, n] = e, r = e.length > 1;
		if (!r && this.size === 0) throw TypeError("Reduce of empty OrderedDict with no initial value");
		let i = 0, a = n;
		for (let e of this) a = i === 0 && !r ? e : Reflect.apply(t, this, [
			a,
			e,
			i,
			this
		]), i++;
		return a;
	}
	reduceRight(...e) {
		let [t, n] = e, r = e.length > 1;
		if (!r && this.size === 0) throw TypeError("Reduce of empty OrderedDict with no initial value");
		let i = n;
		for (let e = this.size - 1; e >= 0; e--) {
			let n = this.entryAt(e);
			i = e === this.size - 1 && !r ? n : Reflect.apply(t, this, [
				i,
				n,
				e,
				this
			]);
		}
		return i;
	}
	sort(e) {
		if (typeof e != "function") throw TypeError("OrderedDict.sort requires a compare function");
		let t = [...this.entries()].sort(e);
		this.clear();
		for (let [e, n] of t) this.set(e, n);
		return this;
	}
	toSorted(t) {
		if (typeof t != "function") throw TypeError("OrderedDict.toSorted requires a compare function");
		let n = [...this.entries()].sort(t);
		return new e(n);
	}
	toReversed() {
		let t = new e();
		for (let e = this.size - 1; e >= 0; e--) {
			let n = this.keyAt(e), r = this.get(n);
			t.set(n, r);
		}
		return t;
	}
	toSpliced(...t) {
		let n = [...this.entries()];
		return n.splice(...t), new e(n);
	}
	slice(t, n) {
		let r = new e();
		for (let e of this.#e.slice(t, n)) r.set(e, this.get(e));
		return r;
	}
	every(e, t) {
		let n = 0;
		for (let r of this) {
			if (!Reflect.apply(e, t, [
				r,
				n,
				this
			])) return !1;
			n++;
		}
		return !0;
	}
	some(e, t) {
		let n = 0;
		for (let r of this) {
			if (Reflect.apply(e, t, [
				r,
				n,
				this
			])) return !0;
			n++;
		}
		return !1;
	}
};
function Cn(e, t) {
	if ("at" in Array.prototype) return Array.prototype.at.call(e, t);
	let n = wn(e, t);
	return n === -1 ? void 0 : e[n];
}
function wn(e, t) {
	let n = e.length, r = Tn(t), i = r >= 0 ? r : n + r;
	return i < 0 || i >= n ? -1 : i;
}
function Tn(e) {
	return e !== e || e === 0 ? 0 : Math.trunc(e);
}
// @__NO_SIDE_EFFECTS__
function En(e) {
	let t = e + "CollectionProvider", [n, r] = /* @__PURE__ */ hn(t), [i, a] = n(t);
	i.displayName = e + "CollectionStableContextProvider";
	let [o, s] = n(t);
	o.displayName = e + "CollectionStatefulContextProvider";
	let c = /* @__PURE__ */ yn(({ state: e, ...t }) => e ? /* @__PURE__ */ C.jsx(u, {
		...t,
		state: e
	}) : /* @__PURE__ */ C.jsx(l, { ...t }), "CollectionProvider");
	c.displayName = t;
	let l = /* @__PURE__ */ yn((e) => {
		let t = v();
		return /* @__PURE__ */ C.jsx(u, {
			...e,
			state: t
		});
	}, "CollectionInit");
	l.displayName = e + "CollectionInit";
	let u = /* @__PURE__ */ yn((e) => {
		let { scope: t, children: n, state: r } = e, a = _.useRef(null), [s, c] = _.useState(null), l = I(a, c), [u, d] = r, f = _.useRef(new Sn()), p = _.useCallback(() => {
			let e = f.current;
			return nr(e) || e.sort(rr), e;
		}, []);
		return _.useEffect(() => {
			if (!s) return;
			let e = ir(() => {
				d((e) => {
					let t = e.toSorted(rr);
					return t.some(([t], n) => e.keyAt(n) !== t) ? t : e;
				});
			});
			return e.observe(s, {
				childList: !0,
				subtree: !0
			}), () => {
				e.disconnect();
			};
		}, [s, d]), /* @__PURE__ */ C.jsx(i, {
			scope: t,
			collectionElementRef: l,
			collectionElementRefObject: a,
			getCollection: p,
			setCollection: d,
			registryRef: f,
			children: /* @__PURE__ */ C.jsx(o, {
				scope: t,
				collectionElement: s,
				collection: u,
				children: n
			})
		});
	}, "CollectionProviderImpl");
	u.displayName = e + "CollectionProviderImpl";
	let d = e + "CollectionSlot", f = /* @__PURE__ */ Ct(d), p = _.forwardRef((e, t) => {
		let { scope: n, children: r } = e, i = I(t, a(d, n).collectionElementRef);
		return /* @__PURE__ */ C.jsx(f, {
			ref: i,
			children: r
		});
	});
	p.displayName = d;
	let m = e + "CollectionItemSlot", h = /* @__PURE__ */ Ct(m), g = _.forwardRef((e, t) => {
		let { scope: n, children: r, ...i } = e, o = _.useRef(null), { setCollection: s, registryRef: c } = a(m, n), l = _.useRef(i);
		er(l.current, i) || (l.current = i);
		let u = l.current, d = I(t, _.useCallback((e) => {
			let t = c.current;
			e ? t.set(e, {
				...l.current,
				element: e
			}) : o.current && t.delete(o.current);
		}, [c]), o);
		_n(() => {
			let e = o.current, t = c.current;
			e && t.has(e) && t.set(e, {
				...u,
				element: e
			});
		}, [u, c]);
		let f = _.useRef(null);
		return _.useEffect(() => {
			let e = o.current, t = f.current;
			((t?.element ?? null) !== e || e && t?.itemData !== u) && (f.current = e ? {
				element: e,
				itemData: u
			} : null, s((n) => {
				let r = new Sn(n);
				return t && t.element !== e && r.delete(t.element), e && r.set(e, {
					...u,
					element: e
				}), r.sort(rr);
			}));
		}), _.useEffect(() => () => {
			let e = f.current;
			f.current = null, e && s((t) => {
				if (!t.has(e.element)) return t;
				let n = new Sn(t);
				return n.delete(e.element), n;
			});
		}, [s]), /* @__PURE__ */ C.jsx(h, {
			"data-radix-collection-item": "",
			ref: d,
			children: r
		});
	});
	function v() {
		return _.useState(new Sn());
	}
	function y(t) {
		let { collection: n } = s(e + "CollectionConsumer", t);
		return n;
	}
	function b(t) {
		let { getCollection: n } = a(e + "CollectionConsumer", t);
		return n;
	}
	return g.displayName = m, yn(v, "useInitCollection"), yn(y, "useCollection"), yn(b, "useGetCollection"), [{
		Provider: c,
		Slot: p,
		ItemSlot: g
	}, {
		createCollectionScope: r,
		useCollection: y,
		useGetCollection: b,
		useInitCollection: v
	}];
}
function er(e, t) {
	if (e === t) return !0;
	if (typeof e != "object" || typeof t != "object" || e == null || t == null) return !1;
	let n = Object.keys(e), r = Object.keys(t);
	if (n.length !== r.length) return !1;
	for (let r of n) if (!Object.prototype.hasOwnProperty.call(t, r) || e[r] !== t[r]) return !1;
	return !0;
}
function tr(e, t) {
	return !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
}
function nr(e) {
	let t;
	for (let n of e.keys()) {
		if (t) {
			let e = t.compareDocumentPosition(n);
			if (!(e & Node.DOCUMENT_POSITION_DISCONNECTED) && e & Node.DOCUMENT_POSITION_PRECEDING) return !1;
		}
		t = n;
	}
	return !0;
}
function rr(e, t) {
	return !e[1].element || !t[1].element ? 0 : tr(e[1].element, t[1].element) ? -1 : 1;
}
function ir(e) {
	return new MutationObserver((t) => {
		for (let n of t) if (n.type === "childList") {
			e();
			return;
		}
	});
}
yn(Cn, "at"), yn(wn, "toSafeIndex"), yn(Tn, "toSafeInteger"), yn(En, "createCollection"), yn(er, "shallowEqual"), yn(tr, "isElementPreceding"), yn(nr, "isInDocumentOrder"), yn(rr, "sortByDocumentPosition"), yn(ir, "getChildListObserver");
// node_modules/.pnpm/@radix-ui+utils@0.0.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@19.3.4__f7c63350f4d874a056d17ed6674174a5/node_modules/@radix-ui/utils/dist/can-use-dom.mjs
var ar = !!(typeof window < "u" && window.document && window.document.createElement), 
// node_modules/.pnpm/@radix-ui+utils@0.0.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@19.3.4__f7c63350f4d874a056d17ed6674174a5/node_modules/@radix-ui/utils/dist/dom.mjs
or = Object.defineProperty, sr = (e, t) => or(e, "name", {
	value: t,
	configurable: !0
});
function R(e, t, { checkForDefaultPrevented: n = !0 } = {}) {
	return /* @__PURE__ */ sr(function(r) {
		if (e?.(r), n === !1 || !r || !r.defaultPrevented) return t?.(r);
	}, "handleEvent");
}
function cr(e) {
	if (!ar) throw Error("Cannot access document outside of the DOM");
	return e?.ownerDocument ?? document;
}
function lr(e, t = !1) {
	let { activeElement: n } = cr(e);
	if (!n?.nodeName) return null;
	if (ur(n) && n.contentDocument) return lr(n.contentDocument.body, t);
	if (t) {
		let e = n.getAttribute("aria-activedescendant");
		if (e) {
			let t = cr(n).getElementById(e);
			if (t) return t;
		}
	}
	return n;
}
function ur(e) {
	return e.tagName === "IFRAME";
}
sr(R, "composeEventHandlers"), sr(function(e) {
	if (!ar) throw Error("Cannot access window outside of the DOM");
	return e?.ownerDocument?.defaultView ?? window;
}, "getOwnerWindow"), sr(cr, "getOwnerDocument"), sr(lr, "getActiveElement"), sr(ur, "isFrame");
// node_modules/.pnpm/@radix-ui+react-use-effect-event@0.0.7_@types+react@19.3.4_react@19.3.1/node_modules/@radix-ui/react-use-effect-event/dist/index.mjs
var dr = Object.defineProperty, fr = _.useEffectEvent, pr = _.useInsertionEffect;
function mr(e) {
	if (typeof fr == "function") return fr(e);
	let t = _.useRef(() => {
		throw Error("Cannot call an event handler while rendering.");
	});
	return typeof pr == "function" ? pr(() => {
		t.current = e;
	}) : _n(() => {
		t.current = e;
	}), _.useMemo(() => ((...e) => t.current?.(...e)), []);
}
((e, t) => dr(e, "name", {
	value: t,
	configurable: !0
}))(mr, "useEffectEvent");
// node_modules/.pnpm/@radix-ui+react-use-controllable-state@1.3.4_@types+react-dom@19.3.0_@types+react@19.3._48309d41a26e46a7f1fe7347ac791803/node_modules/@radix-ui/react-use-controllable-state/dist/index.mjs
var hr = Object.defineProperty, gr = (e, t) => hr(e, "name", {
	value: t,
	configurable: !0
}), _r = _.useInsertionEffect || _n;
function vr({ prop: e, defaultProp: t, onChange: n = /* @__PURE__ */ gr(() => {}, "onChange"), caller: r }) {
	let [i, a, o] = yr({
		defaultProp: t,
		onChange: n
	}), s = e !== void 0;
	return [s ? e : i, _.useCallback((t) => {
		if (s) {
			let n = br(t) ? t(e) : t;
			n !== e && o.current?.(n);
		} else a(t);
	}, [
		s,
		e,
		a,
		o
	])];
}
function yr({ defaultProp: e, onChange: t }) {
	let [n, r] = _.useState(e), i = _.useRef(n), a = _.useRef(t);
	return _r(() => {
		a.current = t;
	}, [t]), _.useEffect(() => {
		i.current !== n && (a.current?.(n), i.current = n);
	}, [n, i]), [
		n,
		r,
		a
	];
}
function br(e) {
	return typeof e == "function";
}
gr(vr, "useControllableState"), gr(yr, "useUncontrolledState"), gr(br, "isFunction");
var xr = Symbol("RADIX:SYNC_STATE");
gr(function(e, t, n, r) {
	let { prop: i, defaultProp: a, onChange: o, caller: s } = t, c = i !== void 0, l = mr(o), u = [{
		...n,
		state: a
	}];
	r && u.push(r);
	let [d, f] = _.useReducer((t, n) => {
		if (n.type === xr) return {
			...t,
			state: n.state
		};
		let r = e(t, n);
		return c && !Object.is(r.state, t.state) && l(r.state), r;
	}, ...u), p = d.state, m = _.useRef(p);
	_.useEffect(() => {
		m.current !== p && (m.current = p, c || l(p));
	}, [
		p,
		m,
		c
	]);
	let h = _.useMemo(() => i === void 0 ? d : {
		...d,
		state: i
	}, [d, i]);
	return _.useEffect(() => {
		c && !Object.is(i, d.state) && f({
			type: xr,
			state: i
		});
	}, [
		i,
		d.state,
		c
	]), [h, f];
}, "useControllableStateReducer");
// node_modules/.pnpm/@radix-ui+react-presence@1.1.15_@types+react-dom@19.3.0_@types+react@19.3.4__@types+rea_a88830ddcf4f69a8364dc38339cbf39e/node_modules/@radix-ui/react-presence/dist/index.mjs
var Sr = Object.defineProperty, Cr = (e, t) => Sr(e, "name", {
	value: t,
	configurable: !0
});
function wr(e, t) {
	let [n, r] = _.useState(e), i = _.useRef(n);
	return [n, _.useCallback((e) => {
		let n = t[i.current][e];
		n !== void 0 && (i.current = n, r(n));
	}, [t])];
}
Cr(wr, "useStateMachine");
var Tr = /* @__PURE__ */ Cr((e) => {
	let { present: t, children: n } = e, r = ei(t), i = typeof n == "function" ? n({ present: r.isPresent }) : _.Children.only(n), a = ni(r.ref, ii(i));
	return typeof n == "function" || r.isPresent ? _.cloneElement(i, { ref: a }) : null;
}, "Presence"), Er = {
	mounted: {
		UNMOUNT: "unmounted",
		ANIMATION_OUT: "unmountSuspended"
	},
	unmountSuspended: {
		MOUNT: "mounted",
		ANIMATION_END: "unmounted"
	},
	unmounted: { MOUNT: "mounted" }
};
function ei(e) {
	let [t, n] = _.useState(), r = _.useRef(null), i = _.useRef(e), a = _.useRef("none"), o = _.useRef(void 0), [s, c] = wr(e ? "mounted" : "unmounted", Er);
	return _.useEffect(() => {
		s === "mounted" ? (a.current = o.current ?? ri(r.current), o.current = void 0) : a.current = "none";
	}, [s]), _n(() => {
		let t = r.current, n = i.current;
		if (n !== e) {
			let r = a.current, s = ri(t);
			e ? (o.current = s, c("MOUNT")) : s === "none" || t?.display === "none" ? c("UNMOUNT") : c(n && r !== s ? "ANIMATION_OUT" : "UNMOUNT"), i.current = e;
		}
	}, [e, c]), _n(() => {
		if (t) {
			let e, n = t.ownerDocument.defaultView ?? window, o = /* @__PURE__ */ Cr((a) => {
				let o = ri(r.current).includes(CSS.escape(a.animationName));
				if (a.target === t && o && (c("ANIMATION_END"), !i.current)) {
					let r = t.style.animationFillMode;
					t.style.animationFillMode = "forwards", e = n.setTimeout(() => {
						t.style.animationFillMode === "forwards" && (t.style.animationFillMode = r);
					});
				}
			}, "handleAnimationEnd"), s = /* @__PURE__ */ Cr((e) => {
				e.target === t && (a.current = ri(r.current));
			}, "handleAnimationStart");
			return t.addEventListener("animationstart", s), t.addEventListener("animationcancel", o), t.addEventListener("animationend", o), () => {
				n.clearTimeout(e), t.removeEventListener("animationstart", s), t.removeEventListener("animationcancel", o), t.removeEventListener("animationend", o);
			};
		}
		c("ANIMATION_END");
	}, [t, c]), {
		isPresent: ["mounted", "unmountSuspended"].includes(s),
		ref: _.useCallback((e) => {
			if (e) {
				let t = getComputedStyle(e);
				r.current = t, o.current = ri(t);
			} else r.current = null;
			n(e);
		}, [])
	};
}
function ti(e, t) {
	if (typeof e == "function") return e(t);
	e != null && (e.current = t);
}
function ni(...e) {
	let t = _.useRef(e);
	t.current = e;
	let n = _.useRef([]);
	return _.useCallback((e) => {
		if (e === null) {
			let e = n.current;
			n.current = [];
			for (let t of e) ti(t, null);
			return;
		}
		let r = t.current;
		n.current = r;
		let i = !1, a = r.map((t) => {
			let n = ti(t, e);
			return !i && typeof n == "function" && (i = !0), n;
		});
		if (i) return () => {
			n.current = [];
			for (let e = 0; e < a.length; e++) {
				let t = a[e];
				typeof t == "function" ? t() : ti(r[e], null);
			}
		};
	}, []);
}
function ri(e) {
	return e?.animationName || "none";
}
function ii(e) {
	let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, n = t && "isReactWarning" in t && t.isReactWarning;
	return n ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, (n = t && "isReactWarning" in t && t.isReactWarning) ? e.props.ref : e.props.ref || e.ref);
}
Cr(ei, "usePresence"), Cr(ti, "setRef"), Cr(ni, "useStableComposedRefs"), Cr(ri, "getAnimationName"), Cr(ii, "getElementRef");
// node_modules/.pnpm/@radix-ui+react-id@1.1.7_@types+react@19.3.4_react@19.3.1/node_modules/@radix-ui/react-id/dist/index.mjs
var ai = Object.defineProperty, oi = (e, t) => ai(e, "name", {
	value: t,
	configurable: !0
}), si = _.useId, ci = 0;
function li(e) {
	let t = si();
	return e || `radix-${t}`;
}
function ui(e) {
	let [t, n] = _.useState(void 0);
	return _n(() => {
		e || n((e) => e ?? String(ci++));
	}, [e]), e || (t ? `radix-${t}` : "");
}
oi(li, "useIdModern"), oi(ui, "useIdLegacy");
var di = typeof si == "function" ? li : ui, 
// node_modules/.pnpm/@radix-ui+react-collapsible@1.2.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+r_50e5e3101469519de7464c81f2a168cc/node_modules/@radix-ui/react-collapsible/dist/index.mjs
fi = Object.defineProperty, pi = (e, t) => fi(e, "name", {
	value: t,
	configurable: !0
}), mi = "Collapsible", [hi, gi] = /* @__PURE__ */ hn(mi), [_i, vi] = hi(mi), yi = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ pi(function(e, t) {
	let { __scopeCollapsible: n, open: r, defaultOpen: i, disabled: a, onOpenChange: o, ...s } = e, [c, l] = vr({
		prop: r,
		defaultProp: i ?? !1,
		onChange: o,
		caller: mi
	});
	return /* @__PURE__ */ C.jsx(_i, {
		scope: n,
		disabled: a,
		contentId: di(),
		open: c,
		onOpenToggle: _.useCallback(() => l((e) => !e), [l]),
		children: /* @__PURE__ */ C.jsx(L.div, {
			"data-state": Ti(c),
			"data-disabled": a ? "" : void 0,
			...s,
			ref: t
		})
	});
}, "Collapsible")), bi = "CollapsibleTrigger", xi = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ pi(function(e, t) {
	let { __scopeCollapsible: n, ...r } = e, i = vi(bi, n);
	return /* @__PURE__ */ C.jsx(L.button, {
		type: "button",
		"aria-controls": i.open ? i.contentId : void 0,
		"aria-expanded": i.open || !1,
		"data-state": Ti(i.open),
		"data-disabled": i.disabled ? "" : void 0,
		disabled: i.disabled,
		...r,
		ref: t,
		onClick: R(e.onClick, i.onOpenToggle)
	});
}, "CollapsibleTrigger")), Si = "CollapsibleContent", Ci = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ pi(function(e, t) {
	let { forceMount: n, ...r } = e, i = vi(Si, e.__scopeCollapsible);
	return /* @__PURE__ */ C.jsx(Tr, {
		present: n || i.open,
		children: ({ present: e }) => /* @__PURE__ */ C.jsx(wi, {
			...r,
			ref: t,
			present: e
		})
	});
}, "CollapsibleContent")), wi = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ pi(function(e, t) {
	let { __scopeCollapsible: n, present: r, children: i, ...a } = e, o = vi(Si, n), [s, c] = _.useState(r), l = _.useRef(null), u = I(t, l), d = _.useRef(void 0), f = d.current, p = _.useRef(void 0), m = p.current, h = o.open || s, g = _.useRef(h), v = _.useRef(void 0);
	return _.useEffect(() => {
		let e = requestAnimationFrame(() => g.current = !1);
		return () => cancelAnimationFrame(e);
	}, []), _n(() => {
		let e = l.current;
		if (e) {
			v.current = v.current || {
				transitionDuration: e.style.transitionDuration,
				animationName: e.style.animationName
			}, e.style.transitionDuration = "0s", e.style.animationName = "none";
			let t = e.getBoundingClientRect();
			d.current = t.height, p.current = t.width, g.current || (e.style.transitionDuration = v.current.transitionDuration, e.style.animationName = v.current.animationName), c(r);
		}
	}, [o.open, r]), /* @__PURE__ */ C.jsx(L.div, {
		"data-state": Ti(o.open),
		"data-disabled": o.disabled ? "" : void 0,
		id: o.contentId,
		hidden: !h,
		...a,
		ref: u,
		style: {
			"--radix-collapsible-content-height": f === void 0 ? void 0 : `${f}px`,
			"--radix-collapsible-content-width": m === void 0 ? void 0 : `${m}px`,
			...e.style
		},
		children: h && i
	});
}, "CollapsibleContentImpl"));
function Ti(e) {
	return e ? "open" : "closed";
}
pi(Ti, "getState");
// node_modules/.pnpm/@radix-ui+react-direction@1.2.2_@types+react@19.3.4_react@19.3.1/node_modules/@radix-ui/react-direction/dist/index.mjs
var Ei = Object.defineProperty, ea = {
	LTR: "ltr",
	RTL: "rtl"
}, ta = _.createContext(void 0);
function na(e) {
	let t = _.useContext(ta);
	return e || t || ea.LTR;
}
((e, t) => Ei(e, "name", {
	value: t,
	configurable: !0
}))(na, "useDirection");
// node_modules/.pnpm/@radix-ui+react-accordion@1.3.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+rea_ab08fee61311aac0fe2058bdeabba968/node_modules/@radix-ui/react-accordion/dist/index.mjs
var ra = Object.defineProperty, ia = (e, t) => ra(e, "name", {
	value: t,
	configurable: !0
}), aa = {
	Single: "single",
	Multiple: "multiple"
}, oa = {
	Vertical: "vertical",
	Horizontal: "horizontal"
}, sa = {
	LTR: "ltr",
	RTL: "rtl"
}, ca = "Accordion", la = [
	"Home",
	"End",
	"ArrowDown",
	"ArrowUp",
	"ArrowLeft",
	"ArrowRight"
], [ua, { useGetCollection: da, createCollectionScope: fa }] = /* @__PURE__ */ En(ca), [pa, ma] = /* @__PURE__ */ hn(ca, [fa, gi]), ha = gi(), ga = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ia(function(e, t) {
	let { type: n, ...r } = e, i = r, a = r;
	return /* @__PURE__ */ C.jsx(ua.Provider, {
		scope: e.__scopeAccordion,
		children: n === aa.Multiple ? /* @__PURE__ */ C.jsx(Sa, {
			...a,
			ref: t
		}) : /* @__PURE__ */ C.jsx(xa, {
			...i,
			ref: t
		})
	});
}, "Accordion")), [_a, va] = pa(ca), [ya, ba] = pa(ca, { collapsible: !1 }), xa = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ia(function(e, t) {
	let { value: n, defaultValue: r, onValueChange: i = /* @__PURE__ */ ia(() => {}, "onValueChange"), collapsible: a = !1, ...o } = e, [s, c] = vr({
		prop: n,
		defaultProp: r ?? "",
		onChange: i,
		caller: ca
	});
	return /* @__PURE__ */ C.jsx(_a, {
		scope: e.__scopeAccordion,
		value: _.useMemo(() => s ? [s] : [], [s]),
		onItemOpen: c,
		onItemClose: _.useCallback(() => a && c(""), [a, c]),
		children: /* @__PURE__ */ C.jsx(ya, {
			scope: e.__scopeAccordion,
			collapsible: a,
			children: /* @__PURE__ */ C.jsx(Ta, {
				...o,
				ref: t
			})
		})
	});
}, "AccordionImplSingle")), Sa = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ia(function(e, t) {
	let { value: n, defaultValue: r, onValueChange: i = /* @__PURE__ */ ia(() => {}, "onValueChange"), ...a } = e, [o, s] = vr({
		prop: n,
		defaultProp: r ?? [],
		onChange: i,
		caller: ca
	}), c = _.useCallback((e) => s((t = []) => [...t, e]), [s]), l = _.useCallback((e) => s((t = []) => t.filter((t) => t !== e)), [s]);
	return /* @__PURE__ */ C.jsx(_a, {
		scope: e.__scopeAccordion,
		value: o,
		onItemOpen: c,
		onItemClose: l,
		children: /* @__PURE__ */ C.jsx(ya, {
			scope: e.__scopeAccordion,
			collapsible: !0,
			children: /* @__PURE__ */ C.jsx(Ta, {
				...a,
				ref: t
			})
		})
	});
}, "AccordionImplMultiple")), [Ca, wa] = pa(ca), Ta = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ia(function(e, t) {
	let { __scopeAccordion: n, disabled: r, dir: i, orientation: a = oa.Vertical, ...o } = e, s = I(_.useRef(null), t), c = da(n), l = na(i) === sa.LTR, u = R(e.onKeyDown, (e) => {
		if (!la.includes(e.key)) return;
		let t = c(), n = e.target, r = t.filter(([, e]) => !e.element.disabled), i = r.findIndex(([, e]) => e.element === n), o = r.size;
		if (i === -1) return;
		e.preventDefault();
		let s = i, u = o - 1, d = /* @__PURE__ */ ia(() => {
			(s = i + 1) > u && (s = 0);
		}, "moveNext"), f = /* @__PURE__ */ ia(() => {
			(s = i - 1) < 0 && (s = u);
		}, "movePrev");
		switch (e.key) {
			case "Home":
				s = 0;
				break;
			case "End":
				s = u;
				break;
			case "ArrowRight":
				a === oa.Horizontal && (l ? d() : f());
				break;
			case "ArrowDown":
				a === oa.Vertical && d();
				break;
			case "ArrowLeft":
				a === oa.Horizontal && (l ? f() : d());
				break;
			case "ArrowUp": a === oa.Vertical && f();
		}
		let p = s % o;
		r.at(p)?.element.focus();
	});
	return /* @__PURE__ */ C.jsx(Ca, {
		scope: n,
		disabled: r,
		direction: i,
		orientation: a,
		children: /* @__PURE__ */ C.jsx(ua.Slot, {
			scope: n,
			children: /* @__PURE__ */ C.jsx(L.div, {
				...o,
				"data-orientation": a,
				ref: s,
				onKeyDown: r ? void 0 : u
			})
		})
	});
}, "AccordionImpl")), Ea = "AccordionItem", [eo, to] = pa(Ea), no = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ia(function(e, t) {
	let { __scopeAccordion: n, value: r, ...i } = e, a = wa(Ea, n), o = va(Ea, n), s = ha(n), c = di(), l = r && o.value.includes(r) || !1, u = a.disabled || e.disabled;
	return /* @__PURE__ */ C.jsx(eo, {
		scope: n,
		open: l,
		disabled: u,
		triggerId: c,
		children: /* @__PURE__ */ C.jsx(yi, {
			"data-orientation": a.orientation,
			"data-state": lo(l),
			...s,
			...i,
			ref: t,
			disabled: u,
			open: l,
			onOpenChange: (e) => {
				e ? o.onItemOpen(r) : o.onItemClose(r);
			}
		})
	});
}, "AccordionItem")), ro = "AccordionHeader", io = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ia(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = wa(ca, n), a = to(ro, n);
	return /* @__PURE__ */ C.jsx(L.h3, {
		"data-orientation": i.orientation,
		"data-state": lo(a.open),
		"data-disabled": a.disabled ? "" : void 0,
		...r,
		ref: t
	});
}, "AccordionHeader")), ao = "AccordionTrigger", oo = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ia(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = wa(ca, n), a = to(ao, n), o = ba(ao, n), s = ha(n);
	return /* @__PURE__ */ C.jsx(ua.ItemSlot, {
		scope: n,
		children: /* @__PURE__ */ C.jsx(xi, {
			"aria-disabled": a.open && !o.collapsible || void 0,
			"data-orientation": i.orientation,
			id: a.triggerId,
			...s,
			...r,
			ref: t
		})
	});
}, "AccordionTrigger")), so = "AccordionContent", co = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ia(function(e, t) {
	let { __scopeAccordion: n, ...r } = e, i = wa(ca, n), a = to(so, n), o = ha(n);
	return /* @__PURE__ */ C.jsx(Ci, {
		role: "region",
		"aria-labelledby": a.triggerId,
		"data-orientation": i.orientation,
		...o,
		...r,
		ref: t,
		style: {
			"--radix-accordion-content-height": "var(--radix-collapsible-content-height)",
			"--radix-accordion-content-width": "var(--radix-collapsible-content-width)",
			...e.style
		}
	});
}, "AccordionContent"));
function lo(e) {
	return e ? "open" : "closed";
}
ia(lo, "getState");
// node_modules/.pnpm/@radix-ui+react-use-callback-ref@1.1.7_@types+react@19.3.4_react@19.3.1/node_modules/@radix-ui/react-use-callback-ref/dist/index.mjs
var uo = Object.defineProperty, fo = _.useInsertionEffect;
function po(e) {
	let t = _.useRef(e);
	return typeof fo == "function" ? fo(() => {
		t.current = e;
	}) : _n(() => {
		t.current = e;
	}), _.useMemo(() => ((...e) => t.current?.(...e)), []);
}
((e, t) => uo(e, "name", {
	value: t,
	configurable: !0
}))(po, "useCallbackRef");
// node_modules/.pnpm/@radix-ui+react-dismissable-layer@1.2.5_@types+react-dom@19.3.0_@types+react@19.3.4__@t_87fcce002a264940acc64be984b953bf/node_modules/@radix-ui/react-dismissable-layer/dist/index.mjs
var mo = Object.defineProperty, ho = (e, t) => mo(e, "name", {
	value: t,
	configurable: !0
}), go = "dismissableLayer.update", _o = "dismissableLayer.pointerDownOutside", vo = "dismissableLayer.focusOutside", yo, bo = _.createContext({
	layers: /* @__PURE__ */ new Set(),
	layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
	branches: /* @__PURE__ */ new Set(),
	dismissableSurfaces: /* @__PURE__ */ new Set(),
	parentLayerRefs: /* @__PURE__ */ new WeakMap()
}), xo = _.createContext(null), So = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ho(function(e, t) {
	let { disableOutsidePointerEvents: n = !1, deferPointerDownOutside: r = !1, onEscapeKeyDown: i, onPointerDownOutside: a, onFocusOutside: o, onInteractOutside: s, onDismiss: c, ...l } = e, u = _.useContext(bo), d = _.useContext(xo), [f, p] = _.useState(null), m = _.useRef(null), h = f?.ownerDocument ?? globalThis?.document, [, g] = _.useState({}), v = I(t, p, m), y = Array.from(u.layers), b = Math.max(-1, ...Array.from(u.layersWithOutsidePointerEventsDisabled, (e) => y.indexOf(e))), x = f ? y.indexOf(f) : -1, S = u.layersWithOutsidePointerEventsDisabled.size > 0 || n, w = x >= b, T = _.useRef(!1), E = ns((e) => {
		a?.(e), s?.(e), e.defaultPrevented || c?.();
	}, {
		ownerDocument: h,
		deferPointerDownOutside: r,
		isDeferredPointerDownOutsideRef: T,
		dismissableSurfaces: u.dismissableSurfaces,
		shouldHandlePointerDownOutside: _.useCallback((e) => {
			if (!(e instanceof Node)) return !1;
			let t = [...u.branches].some((t) => t.contains(e));
			return w && !t;
		}, [u.branches, w])
	}), D = _.useRef(!0);
	_.useEffect(() => {
		D.current = !0;
		let e = window.setTimeout(() => {
			D.current = !1;
		}, 0);
		return () => window.clearTimeout(e);
	}, []);
	let O = rs((e) => {
		if (r && T.current) return;
		let t = e.target;
		[...u.branches].some((e) => e.contains(t)) || D.current && wo(u.parentLayerRefs, d, t) || (o?.(e), s?.(e), e.defaultPrevented || c?.());
	}, h), k = f ? x === y.length - 1 : !1, ee = po((e) => {
		e.key === "Escape" && (e.isComposing || e.keyCode === 229 || (i?.(e), !e.defaultPrevented && c && (e.preventDefault(), c())));
	});
	return _.useEffect(() => {
		if (k) return h.addEventListener("keydown", ee, { capture: !0 }), () => h.removeEventListener("keydown", ee, { capture: !0 });
	}, [
		h,
		k,
		ee
	]), _.useEffect(() => {
		if (f) return n && (u.layersWithOutsidePointerEventsDisabled.size === 0 && (yo = h.body.style.pointerEvents, h.body.style.pointerEvents = "none"), u.layersWithOutsidePointerEventsDisabled.add(f)), Co(u, f, d), is(), () => {
			n && (u.layersWithOutsidePointerEventsDisabled.delete(f), u.layersWithOutsidePointerEventsDisabled.size === 0 && (h.body.style.pointerEvents = yo));
		};
	}, [
		f,
		h,
		n,
		u,
		d
	]), _.useEffect(() => () => {
		f && (u.layers.delete(f), u.layersWithOutsidePointerEventsDisabled.delete(f), u.parentLayerRefs.delete(f), is());
	}, [f, u]), _.useEffect(() => {
		let e = /* @__PURE__ */ ho(() => g({}), "handleUpdate");
		return document.addEventListener(go, e), () => document.removeEventListener(go, e);
	}, []), /* @__PURE__ */ C.jsx(xo.Provider, {
		value: m,
		children: /* @__PURE__ */ C.jsx(L.div, {
			...l,
			ref: v,
			style: {
				pointerEvents: S ? w ? "auto" : "none" : void 0,
				...e.style
			},
			onFocusCapture: R(e.onFocusCapture, O.onFocusCapture),
			onBlurCapture: R(e.onBlurCapture, O.onBlurCapture),
			onPointerDownCapture: R(e.onPointerDownCapture, E.onPointerDownCapture)
		})
	});
}, "DismissableLayer"));
function Co(e, t, n) {
	if (n && e.parentLayerRefs.set(t, n), e.layers.has(t)) return;
	let r = [...e.layers], i = r.findIndex((n) => To(e.parentLayerRefs, n, t));
	if (i === -1) e.layers.add(t);
	else {
		r.splice(i, 0, t), e.layers.clear();
		for (let t of r) e.layers.add(t);
	}
}
function wo(e, t, n) {
	let r = t?.current;
	for (; r;) {
		if (r.contains(n)) return !0;
		r = e.get(r)?.current;
	}
	return !1;
}
function To(e, t, n) {
	let r = e.get(t)?.current;
	for (; r;) {
		if (r === n) return !0;
		r = e.get(r)?.current;
	}
	return !1;
}
ho(Co, "addLayer"), ho(wo, "isInsideAncestorLayer"), ho(To, "isNestedLayer");
var Eo = /* @__PURE__ */ ho(() => {}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function es() {
	let e = _.useContext(bo), [t, n] = _.useState(null);
	return _.useEffect(() => {
		if (t) return e.dismissableSurfaces.add(t), t.addEventListener("click", Eo), () => {
			e.dismissableSurfaces.delete(t), t.removeEventListener("click", Eo);
		};
	}, [t, e.dismissableSurfaces]), n;
}
ho(es, "useDismissableLayerSurface");
var ts = /* @__PURE__ */ ho(() => !0, "IS_TRUE");
function ns(e, t) {
	let { ownerDocument: n = globalThis?.document, deferPointerDownOutside: r = !1, isDeferredPointerDownOutsideRef: i, dismissableSurfaces: a, shouldHandlePointerDownOutside: o = ts } = t, s = po(e), c = _.useRef(!1), l = _.useRef(!1), u = _.useRef(/* @__PURE__ */ new Map()), d = _.useRef((e) => {});
	return _.useEffect(() => {
		let e = !0, t = /* @__PURE__ */ new Set();
		function f() {
			l.current = !1, i.current = !1, u.current.clear();
		}
		function p() {
			return Array.from(u.current.values()).some(Boolean);
		}
		function m(e) {
			if (!l.current) return;
			let n = e.target;
			if (n instanceof Node && [...a].some((e) => e.contains(n)) || u.current.set(e.type, !0), e.type === "click") {
				let n = window.setTimeout(() => {
					t.delete(n), l.current && d.current(e);
				}, 0);
				t.add(n);
			}
		}
		function h(e) {
			l.current && u.current.set(e.type, !1);
		}
		ho(f, "resetOutsideInteraction"), ho(p, "isOutsideInteractionIntercepted"), ho(m, "handleInteractionCapture"), ho(h, "handleInteractionBubble");
		let g = /* @__PURE__ */ ho((t) => {
			if (t.target && !c.current) {
				let a = function() {
					n.removeEventListener("click", d.current);
					let e = p();
					f(), e || as(_o, s, m, { discrete: !0 });
				};
				if (ho(a, "handleAndDispatchPointerDownOutsideEvent"), !o(t.target)) {
					n.removeEventListener("click", d.current), f(), c.current = !1;
					return;
				}
				let m = { originalEvent: t };
				l.current = !0, i.current = r && t.button === 0, u.current.clear(), !r || t.button !== 0 ? a() : (n.removeEventListener("click", d.current), d.current = (t) => {
					t.isTrusted ? a() : queueMicrotask(() => {
						e && l.current && a();
					});
				}, n.addEventListener("click", d.current, { once: !0 }));
			} else n.removeEventListener("click", d.current), f();
			c.current = !1;
		}, "handlePointerDown"), _ = [
			"pointerup",
			"mousedown",
			"mouseup",
			"touchstart",
			"touchend",
			"click"
		];
		for (let e of _) n.addEventListener(e, m, !0), n.addEventListener(e, h);
		let v = window.setTimeout(() => {
			t.delete(v), n.addEventListener("pointerdown", g);
		}, 0);
		return t.add(v), () => {
			e = !1, f();
			for (let e of t) window.clearTimeout(e);
			n.removeEventListener("pointerdown", g), n.removeEventListener("click", d.current);
			for (let e of _) n.removeEventListener(e, m, !0), n.removeEventListener(e, h);
		};
	}, [
		n,
		s,
		r,
		i,
		a,
		o
	]), { onPointerDownCapture: /* @__PURE__ */ ho(() => c.current = !0, "onPointerDownCapture") };
}
function rs(e, t = globalThis?.document) {
	let n = po(e), r = _.useRef(!1), i = _.useRef(null);
	return _.useEffect(() => {
		let e = t.defaultView, a, o = /* @__PURE__ */ ho((e) => {
			e.target && !r.current && e.target !== i.current && as(vo, n, { originalEvent: e }, { discrete: !1 });
		}, "handleFocus");
		if (t.addEventListener("focusin", o), !e) return () => {
			t.removeEventListener("focusin", o), i.current = null;
		};
		let s = /* @__PURE__ */ ho(() => {
			a !== void 0 && (e.clearTimeout(a), a = void 0), i.current = t.activeElement;
		}, "handleWindowBlur"), c = /* @__PURE__ */ ho(() => {
			a !== void 0 && e.clearTimeout(a), a = e.setTimeout(() => {
				i.current = null, a = void 0;
			}, 0);
		}, "handleWindowFocus");
		return e.addEventListener("blur", s), e.addEventListener("focus", c), () => {
			t.removeEventListener("focusin", o), e.removeEventListener("blur", s), e.removeEventListener("focus", c), a !== void 0 && e.clearTimeout(a), i.current = null;
		};
	}, [t, n]), {
		onFocusCapture: /* @__PURE__ */ ho(() => r.current = !0, "onFocusCapture"),
		onBlurCapture: /* @__PURE__ */ ho(() => r.current = !1, "onBlurCapture")
	};
}
function is() {
	let e = new CustomEvent(go);
	document.dispatchEvent(e);
}
function as(e, t, n, { discrete: r }) {
	let i = n.originalEvent.target, a = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && i.addEventListener(e, t, { once: !0 }), r ? ln(i, a) : i.dispatchEvent(a);
}
ho(ns, "usePointerDownOutside"), ho(rs, "useFocusOutside"), ho(is, "dispatchUpdate"), ho(as, "handleAndDispatchCustomEvent");
// node_modules/.pnpm/@radix-ui+react-focus-scope@1.3.5_@types+react-dom@19.3.0_@types+react@19.3.4__@types+r_d7a4320f0de735255baa8f35926a9c9d/node_modules/@radix-ui/react-focus-scope/dist/index.mjs
var os = Object.defineProperty, z = (e, t) => os(e, "name", {
	value: t,
	configurable: !0
}), ss = "focusScope.autoFocusOnMount", cs = "focusScope.autoFocusOnUnmount", ls = {
	bubbles: !1,
	cancelable: !0
}, us = _.createContext(null);
us.displayName = "ParentFocusScopeContext";
var ds = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ z(function(e, t) {
	let { loop: n = !1, trapped: r = !1, branches: i, onMountAutoFocus: a, onUnmountAutoFocus: o, ...s } = e, [c, l] = _.useState(null), u = po(a), d = po(o), f = _.useRef(null), p = I(t, l), m = _.useRef(i);
	_.useEffect(() => {
		m.current = i;
	});
	let h = _.useCallback((e) => {
		if (!e) return !1;
		if (c?.contains(e)) return !0;
		let t = m.current;
		return t ? t.some((t) => t.contains(e)) : !1;
	}, [c]), g = _.useRef({
		paused: !1,
		pause() {
			this.paused = !0;
		},
		resume() {
			this.paused = !1;
		}
	}).current, v = _.useContext(us), y = _.useRef({
		isMounted: !1,
		pendingNestedMounts: /* @__PURE__ */ new Set()
	}).current;
	_.useEffect(() => {
		if (!r) return;
		let e = !1;
		function t() {
			if (!e) {
				e = !0;
				try {
					Ss(f.current, { select: !0 });
				} finally {
					e = !1;
				}
			}
		}
		function n(e) {
			if (g.paused || !c) return;
			let n = e.target;
			h(n) ? f.current = n : t();
		}
		function i(e) {
			if (g.paused || !c) return;
			let n = e.relatedTarget;
			n !== null && (h(n) || t());
		}
		function a(e) {
			if (document.activeElement === document.body && !h(f.current)) {
				for (let t of e) if (t.removedNodes.length > 0) {
					Ss(c);
					return;
				}
			}
		}
		z(t, "restoreFocus"), z(n, "handleFocusIn"), z(i, "handleFocusOut"), z(a, "handleMutations"), document.addEventListener("focusin", n), document.addEventListener("focusout", i);
		let o = new MutationObserver(a);
		return c && o.observe(c, {
			childList: !0,
			subtree: !0
		}), () => {
			document.removeEventListener("focusin", n), document.removeEventListener("focusout", i), o.disconnect();
		};
	}, [
		r,
		c,
		g.paused,
		h
	]), _.useEffect(() => {
		let e;
		function t(t) {
			let r = t ? t.focusedElementBeforeMount : document.activeElement;
			c && (e = n(c, r, !!t)), y.isMounted = !0;
			for (let e of y.pendingNestedMounts) e({ focusedElementBeforeMount: r });
			y.pendingNestedMounts.clear();
		}
		function n(e, t, n) {
			Cs.add(g);
			let r = document.activeElement, i = e.contains(t), a = e.contains(r) ? t : r;
			if (!i) {
				let t = new CustomEvent(ss, ls);
				e.addEventListener(ss, u), e.dispatchEvent(t), t.defaultPrevented || (gs(Es(vs(e)), { select: !0 }), document.activeElement === r && !e.contains(r) && Ss(e));
			}
			let o = e.ownerDocument, s;
			if (n && !h(o.activeElement)) {
				Cs.remove(g), g.pause();
				let e = /* @__PURE__ */ z(() => {
					s?.(), g.resume(), Cs.add(g);
				}, "activate"), t = /* @__PURE__ */ z((t) => {
					h(t.relatedTarget) && e();
				}, "handleFocusOut"), n = /* @__PURE__ */ z((t) => {
					h(t.target) && e();
				}, "handleFocusIn");
				o.addEventListener("focusout", t, { capture: !0 }), o.addEventListener("focusin", n, { capture: !0 }), s = /* @__PURE__ */ z(() => {
					o.removeEventListener("focusout", t, { capture: !0 }), o.removeEventListener("focusin", n, { capture: !0 }), s = void 0;
				}, "stopWaitingForFocus");
			}
			return () => {
				s?.(), e.removeEventListener(ss, u);
				let t = CustomEvent;
				setTimeout(() => {
					let n = new t(cs, ls);
					e.addEventListener(cs, d), e.dispatchEvent(n), n.defaultPrevented || Ss(a ?? o.body, { select: !0 }), e.removeEventListener(cs, d), Cs.remove(g);
				}, 0);
			};
		}
		return z(t, "mount"), z(n, "mountFocusScope"), v && !v.isMounted ? v.pendingNestedMounts.add(t) : t(), () => {
			v?.pendingNestedMounts.delete(t), y.isMounted = !1, e?.();
		};
	}, [
		c,
		u,
		d,
		g,
		y,
		v,
		h
	]);
	let b = _.useCallback((e) => {
		if (!n && !r || g.paused || e.nativeEvent.isComposing || e.keyCode === 229) return;
		let t = e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey, i = document.activeElement;
		if (t && i) {
			let t = e.currentTarget, [r, a] = _s(t);
			r && a ? !e.shiftKey && i === a ? (e.preventDefault(), n && Ss(r, { select: !0 })) : e.shiftKey && i === r && (e.preventDefault(), n && Ss(a, { select: !0 })) : i === t && e.preventDefault();
		}
	}, [
		n,
		r,
		g.paused
	]);
	return /* @__PURE__ */ C.jsx(us.Provider, {
		value: y,
		children: /* @__PURE__ */ C.jsx(L.div, {
			tabIndex: -1,
			...s,
			ref: p,
			onKeyDown: b
		})
	});
}, "FocusScope")), fs = _.createContext(null);
function ps({ registry: e, children: t }) {
	return e ? /* @__PURE__ */ C.jsx(fs.Provider, {
		value: e,
		children: t
	}) : t;
}
function ms() {
	let [e, t] = _.useState([]);
	return {
		nodes: e,
		registry: _.useMemo(() => ({
			add: /* @__PURE__ */ z((e) => t((t) => t.includes(e) ? t : [...t, e]), "add"),
			remove: /* @__PURE__ */ z((e) => t((t) => t.filter((t) => t !== e)), "remove")
		}), [])
	};
}
function hs(e) {
	let t = _.useContext(fs);
	_.useEffect(() => {
		if (e && t) return t.add(e), () => t.remove(e);
	}, [e, t]);
}
function gs(e, { select: t = !1 } = {}) {
	let n = document.activeElement;
	for (let r of e) if (Ss(r, { select: t }), document.activeElement !== n) return;
}
function _s(e) {
	let t = vs(e);
	return [ys(t, e), ys(t.reverse(), e)];
}
function vs(e) {
	let t = [], n = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: /* @__PURE__ */ z((e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return e.disabled || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	}, "acceptNode") });
	for (; n.nextNode();) t.push(n.currentNode);
	return t;
}
function ys(e, t) {
	let n = typeof t.checkVisibility == "function" && t.checkVisibility({ checkVisibilityCSS: !0 });
	for (let r of e) if (!(n ? !r.checkVisibility({ checkVisibilityCSS: !0 }) : bs(r, { upTo: t }))) return r;
}
function bs(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
function xs(e) {
	return e.tagName === "INPUT" && typeof e.select == "function";
}
function Ss(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = (e.ownerDocument ?? document).activeElement;
		e.focus({ preventScroll: !0 }), e !== n && xs(e) && t && e.select();
	}
}
z(ps, "FocusScopeBranchProvider"), z(ms, "useFocusScopeBranchRegistry"), z(hs, "useFocusScopeBranch"), z(gs, "focusFirst"), z(_s, "getTabbableEdges"), z(vs, "getTabbableCandidates"), z(ys, "findVisible"), z(bs, "isHidden"), z(xs, "isSelectableInput"), z(Ss, "focus");
var Cs = ws();
function ws() {
	let e = [];
	return {
		add(t) {
			let n = e[0];
			t !== n && n?.pause(), e = Ts(e, t), e.unshift(t);
		},
		remove(t) {
			e = Ts(e, t), e[0]?.resume();
		}
	};
}
function Ts(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
function Es(e) {
	return e.filter((e) => e.tagName !== "A");
}
z(ws, "createFocusScopesStack"), z(Ts, "arrayRemove"), z(Es, "removeLinks");
// node_modules/.pnpm/@radix-ui+react-portal@1.3.1_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@_c8507c985707403bfa5a3b31d8a2746c/node_modules/@radix-ui/react-portal/dist/index.mjs
var ec = Object.defineProperty, tc = (e, t) => ec(e, "name", {
	value: t,
	configurable: !0
}), nc = _.createContext(null), rc = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ tc(function(e, t) {
	let { container: n, ...r } = e, i = _.useContext(nc), a = _.useContext(ic), o = _.useRef(null), s = I(t, _.useCallback((e) => {
		o.current?.(), o.current = e && a ? a.register(e) : null;
	}, [a]));
	if (!fc()) return null;
	let c = n || i || globalThis?.document?.body || null;
	return c ? sn.createPortal(/* @__PURE__ */ C.jsx(L.div, {
		...r,
		ref: s
	}), c) : null;
}, "Portal")), ic = _.createContext(null);
function ac({ registry: e, children: t }) {
	return /* @__PURE__ */ C.jsx(ic.Provider, {
		value: e,
		children: t
	});
}
function oc() {
	let e = _.useContext(ic), [t] = _.useState(() => {
		let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
		return {
			elements: t,
			register(r) {
				t.add(r);
				for (let e of n) sc(e, r);
				let i = e?.register(r);
				return () => {
					t.delete(r);
					for (let { cleanups: e } of n) e.get(r)?.(), e.delete(r);
					i?.();
				};
			},
			subscribe(e) {
				let r = {
					listener: e,
					cleanups: /* @__PURE__ */ new Map()
				};
				n.add(r);
				for (let e of t) sc(r, e);
				return () => {
					n.delete(r);
				};
			}
		};
	});
	return t;
}
function sc(e, t) {
	let n = e.listener(t);
	n && e.cleanups.set(t, n);
}
tc(ac, "PortalRegistryProvider"), tc(oc, "usePortalRegistry"), tc(sc, "notifySubscription");
var cc = _.useSyncExternalStore;
function lc() {
	return () => {};
}
function uc() {
	return cc(lc, () => !0, () => !1);
}
function dc() {
	let [e, t] = _.useState(!1);
	return _n(() => t(!0), []), e;
}
tc(lc, "subscribe"), tc(uc, "useIsHydratedModern"), tc(dc, "useIsHydratedLegacy");
var fc = typeof cc == "function" ? uc : dc, 
// node_modules/.pnpm/@radix-ui+react-focus-guards@1.2.2_@types+react@19.3.4_react@19.3.1/node_modules/@radix-ui/react-focus-guards/dist/index.mjs
pc = Object.defineProperty, mc = (e, t) => pc(e, "name", {
	value: t,
	configurable: !0
}), hc = 0, gc = null;
function _c() {
	_.useEffect(() => {
		gc ||= {
			start: vc(),
			end: vc()
		};
		let { start: e, end: t } = gc;
		return document.body.firstElementChild !== e && document.body.insertAdjacentElement("afterbegin", e), document.body.lastElementChild !== t && document.body.insertAdjacentElement("beforeend", t), hc++, () => {
			hc === 1 && (gc?.start.remove(), gc?.end.remove(), gc = null), hc = Math.max(0, hc - 1);
		};
	}, []);
}
function vc() {
	let e = document.createElement("span");
	return e.setAttribute("data-radix-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
mc(function(e) {
	return _c(), e.children;
}, "FocusGuards"), mc(_c, "useFocusGuards"), mc(vc, "createFocusGuard");
// node_modules/.pnpm/tslib@2.9.1/node_modules/tslib/tslib.es6.mjs
var yc = function() {
	return (yc = Object.assign || function(e) {
		for (var t, n = 1, r = arguments.length; n < r; n++) for (var i in t = arguments[n]) Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]);
		return e;
	}).apply(this, arguments);
};
function bc(e, t) {
	var n = {};
	for (var r in e) Object.prototype.hasOwnProperty.call(e, r) && t.indexOf(r) < 0 && (n[r] = e[r]);
	if (e != null && typeof Object.getOwnPropertySymbols == "function") for (var i = 0, r = Object.getOwnPropertySymbols(e); i < r.length; i++) t.indexOf(r[i]) < 0 && Object.prototype.propertyIsEnumerable.call(e, r[i]) && (n[r[i]] = e[r[i]]);
	return n;
}
// node_modules/.pnpm/react-remove-scroll-bar@2.3.9_@types+react@19.3.4_react@19.3.1/node_modules/react-remove-scroll-bar/dist/es2015/constants.js
var xc = "right-scroll-bar-position", Sc = "width-before-scroll-bar", Cc = "with-scroll-bars-hidden", wc = "--removed-body-scroll-bar-size";
// node_modules/.pnpm/use-callback-ref@1.3.3_@types+react@19.3.4_react@19.3.1/node_modules/use-callback-ref/dist/es2015/assignRef.js
function Tc(e, t) {
	return typeof e == "function" ? e(t) : e && (e.current = t), e;
}
// node_modules/.pnpm/use-callback-ref@1.3.3_@types+react@19.3.4_react@19.3.1/node_modules/use-callback-ref/dist/es2015/useMergeRef.js
var Ec = typeof window < "u" ? v.useLayoutEffect : v.useEffect, el = /* @__PURE__ */ new WeakMap();
// node_modules/.pnpm/use-sidecar@1.1.3_@types+react@19.3.4_react@19.3.1/node_modules/use-sidecar/dist/es2015/medium.js
function tl(e) {
	return e;
}
// node_modules/.pnpm/use-sidecar@1.1.3_@types+react@19.3.4_react@19.3.1/node_modules/use-sidecar/dist/es2015/exports.js
var nl = function(e) {
	var t = e.sideCar, n = bc(e, ["sideCar"]);
	if (!t) throw Error("Sidecar: please provide `sideCar` property to import the right car");
	var r = t.read();
	if (!r) throw Error("Sidecar medium not found");
	return v.createElement(r, yc({}, n));
};
nl.isSideCarExport = !0;
// node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.4_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/medium.js
var rl = function(e) {
	e === void 0 && (e = {});
	var t = function(e, t) {
		t === void 0 && (t = tl);
		var n = [], r = !1;
		return {
			read: function() {
				if (r) throw Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
				return n.length ? n[n.length - 1] : e;
			},
			useMedium: function(e) {
				var i = t(e, r);
				return n.push(i), function() {
					n = n.filter(function(e) {
						return e !== i;
					});
				};
			},
			assignSyncMedium: function(e) {
				for (r = !0; n.length;) {
					var t = n;
					n = [], t.forEach(e);
				}
				n = {
					push: function(t) {
						return e(t);
					},
					filter: function() {
						return n;
					}
				};
			},
			assignMedium: function(e) {
				r = !0;
				var t = [];
				if (n.length) {
					var i = n;
					n = [], i.forEach(e), t = n;
				}
				var a = function() {
					var n = t;
					t = [], n.forEach(e);
				}, o = function() {
					return Promise.resolve().then(a);
				};
				o(), n = {
					push: function(e) {
						t.push(e), o();
					},
					filter: function(e) {
						return t = t.filter(e), n;
					}
				};
			}
		};
	}(null);
	return t.options = yc({
		async: !0,
		ssr: !1
	}, e), t;
}(), 
// node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.4_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/UI.js
il = function() {}, al = v.forwardRef(function(e, t) {
	var n = v.useRef(null), r = v.useState({
		onScrollCapture: il,
		onWheelCapture: il,
		onTouchMoveCapture: il
	}), i = r[0], a = r[1], o = e.forwardProps, s = e.children, c = e.className, l = e.removeScrollBar, u = e.enabled, d = e.shards, f = e.sideCar, p = e.noRelative, m = e.noIsolation, h = e.inert, g = e.allowPinchZoom, _ = e.as, y = _ === void 0 ? "div" : _, b = e.gapMode, x = bc(e, [
		"forwardProps",
		"children",
		"className",
		"removeScrollBar",
		"enabled",
		"shards",
		"sideCar",
		"noRelative",
		"noIsolation",
		"inert",
		"allowPinchZoom",
		"as",
		"gapMode"
	]), S = function(e, t) {
		var n = (
		// node_modules/.pnpm/use-callback-ref@1.3.3_@types+react@19.3.4_react@19.3.1/node_modules/use-callback-ref/dist/es2015/useRef.js
		function(e, t) {
			var n = v.useState(function() {
				return {
					value: e,
					callback: t,
					facade: {
						get current() {
							return n.value;
						},
						set current(e) {
							var t = n.value;
							t !== e && (n.value = e, n.callback(e, t));
						}
					}
				};
			})[0];
			return n.callback = t, n.facade;
		})(null, function(t) {
			return e.forEach(function(e) {
				return Tc(e, t);
			});
		});
		return Ec(function() {
			var t = el.get(n);
			if (t) {
				var r = new Set(t), i = new Set(e), a = n.current;
				r.forEach(function(e) {
					i.has(e) || Tc(e, null);
				}), i.forEach(function(e) {
					r.has(e) || Tc(e, a);
				});
			}
			el.set(n, e);
		}, [e]), n;
	}([n, t]), C = yc(yc({}, x), i);
	return v.createElement(v.Fragment, null, u && v.createElement(f, {
		sideCar: rl,
		removeScrollBar: l,
		shards: d,
		noRelative: p,
		noIsolation: m,
		inert: h,
		setCallbacks: a,
		allowPinchZoom: !!g,
		lockRef: n,
		gapMode: b
	}), o ? v.cloneElement(v.Children.only(s), yc(yc({}, C), { ref: S })) : v.createElement(y, yc({}, C, {
		className: c,
		ref: S
	}), s));
});
al.defaultProps = {
	enabled: !0,
	removeScrollBar: !0,
	inert: !1
}, al.classNames = {
	fullWidth: Sc,
	zeroRight: xc
};
var ol = function() {
	if (typeof __webpack_nonce__ < "u") return __webpack_nonce__;
}, sl = function() {
	var e = 0, t = null;
	return {
		add: function(n) {
			e == 0 && (t = (
			// node_modules/.pnpm/react-style-singleton@2.2.3_@types+react@19.3.4_react@19.3.1/node_modules/react-style-singleton/dist/es2015/singleton.js
			function() {
				if (!document) return null;
				var e = document.createElement("style");
				e.type = "text/css";
				var t = ol();
				return t && e.setAttribute("nonce", t), e;
			})()) && (function(e, t) {
				e.styleSheet ? e.styleSheet.cssText = t : e.appendChild(document.createTextNode(t));
			}(t, n), function(e) {
				(document.head || document.getElementsByTagName("head")[0]).appendChild(e);
			}(t)), e++;
		},
		remove: function() {
			!--e && t && (t.parentNode && t.parentNode.removeChild(t), t = null);
		}
	};
}, 
// node_modules/.pnpm/react-style-singleton@2.2.3_@types+react@19.3.4_react@19.3.1/node_modules/react-style-singleton/dist/es2015/hook.js
cl = function() {
	var e = sl();
	return function(t, n) {
		v.useEffect(function() {
			return e.add(t), function() {
				e.remove();
			};
		}, [t && n]);
	};
}, 
// node_modules/.pnpm/react-style-singleton@2.2.3_@types+react@19.3.4_react@19.3.1/node_modules/react-style-singleton/dist/es2015/component.js
ll = function() {
	var e = cl();
	return function(t) {
		return e(t.styles, t.dynamic), null;
	};
}, 
// node_modules/.pnpm/react-remove-scroll-bar@2.3.9_@types+react@19.3.4_react@19.3.1/node_modules/react-remove-scroll-bar/dist/es2015/utils.js
ul = {
	left: 0,
	top: 0,
	right: 0,
	gap: 0
}, dl = function(e) {
	return parseInt(e || "", 10) || 0;
}, fl = function(e) {
	var t = window.getComputedStyle(document.body), n = t[e === "padding" ? "paddingLeft" : "marginLeft"], r = t[e === "padding" ? "paddingTop" : "marginTop"], i = t[e === "padding" ? "paddingRight" : "marginRight"];
	return [
		dl(n),
		dl(r),
		dl(i)
	];
}, pl = function(e) {
	if (e === void 0 && (e = "margin"), typeof window > "u") return ul;
	var t = fl(e), n = document.documentElement.clientWidth, r = window.innerWidth;
	return {
		left: t[0],
		top: t[1],
		right: t[2],
		gap: Math.max(0, r - n + t[2] - t[0])
	};
}, 
// node_modules/.pnpm/react-remove-scroll-bar@2.3.9_@types+react@19.3.4_react@19.3.1/node_modules/react-remove-scroll-bar/dist/es2015/component.js
ml = ll(), hl = "data-scroll-locked", gl = function(e, t, n, r) {
	var i = e.left, a = e.top, o = e.right, s = e.gap;
	return n === void 0 && (n = "margin"), `
  .${Cc} {
   overflow: hidden ${r};
   padding-right: ${s}px ${r};
  }
  body[${hl}] {
    overflow: hidden ${r};
    overscroll-behavior: contain;
    ${[
		t && `position: relative ${r};`,
		n === "margin" && `
    padding-left: ${i}px;
    padding-top: ${a}px;
    padding-right: ${o}px;
    margin-left:0;
    margin-top:0;
    margin-right: ${s}px ${r};
    `,
		n === "padding" && `padding-right: ${s}px ${r};`
	].filter(Boolean).join("")}
  }
  
  .${xc} {
    right: ${s}px ${r};
  }
  
  .${Sc} {
    margin-right: ${s}px ${r};
  }
  
  .${xc} .${xc} {
    right: 0 ${r};
  }
  
  .${Sc} .${Sc} {
    margin-right: 0 ${r};
  }
  
  body[${hl}] {
    ${wc}: ${s}px;
  }
`;
}, _l = function() {
	var e = parseInt(document.body.getAttribute("data-scroll-locked") || "0", 10);
	return isFinite(e) ? e : 0;
}, vl = function() {
	v.useEffect(function() {
		return document.body.setAttribute(hl, (_l() + 1).toString()), function() {
			var e = _l() - 1;
			e <= 0 ? document.body.removeAttribute(hl) : document.body.setAttribute(hl, e.toString());
		};
	}, []);
}, yl = function(e) {
	var t = e.noRelative, n = e.noImportant, r = e.gapMode, i = r === void 0 ? "margin" : r;
	vl();
	var a = v.useMemo(function() {
		return pl(i);
	}, [i]);
	return v.createElement(ml, { styles: gl(a, !t, i, n ? "" : "!important") });
}, 
// node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.4_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/aggresiveCapture.js
bl = !1;
if (typeof window < "u") try {
	var xl = Object.defineProperty({}, "passive", { get: function() {
		return bl = !0, !0;
	} });
	window.addEventListener("test", xl, xl), window.removeEventListener("test", xl, xl);
} catch {
	bl = !1;
}
var Sl = bl ? { passive: !1 } : !1, Cl = function(e, t) {
	if (!(e instanceof Element)) return !1;
	var n = window.getComputedStyle(e);
	return n[t] !== "hidden" && (n.overflowY !== n.overflowX || e.tagName === "TEXTAREA" || n[t] !== "visible");
}, B = function(e, t) {
	var n = t.ownerDocument, r = t;
	do {
		if (typeof ShadowRoot < "u" && r instanceof ShadowRoot && (r = r.host), wl(e, r)) {
			var i = Tl(e, r);
			if (i[1] > i[2]) return !0;
		}
		r = r.parentNode;
	} while (r && r !== n.body);
	return !1;
}, wl = function(e, t) {
	return e === "v" ? function(e) {
		return Cl(e, "overflowY");
	}(t) : function(e) {
		return Cl(e, "overflowX");
	}(t);
}, Tl = function(e, t) {
	return e === "v" ? [
		t.scrollTop,
		t.scrollHeight,
		t.clientHeight
	] : [
		t.scrollLeft,
		t.scrollWidth,
		t.clientWidth
	];
}, El = function(e, t, n, r, i) {
	var a = function(e, t) {
		return e === "h" && t === "rtl" ? -1 : 1;
	}(e, window.getComputedStyle(t).direction), o = a * r, s = n.target, c = t.contains(s), l = !1, u = o > 0, d = 0, f = 0;
	do {
		if (!s) break;
		var p = Tl(e, s), m = p[0], h = p[1] - p[2] - a * m;
		(m || h) && wl(e, s) && (d += h, f += m);
		var g = s.parentNode;
		s = g && g.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? g.host : g;
	} while (!c && s !== document.body || c && (t.contains(s) || t === s));
	return (u && (i && Math.abs(d) < 1 || !i && o > d) || !u && (i && Math.abs(f) < 1 || !i && -o > f)) && (l = !0), l;
}, 
// node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.4_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/SideEffect.js
eu = function(e) {
	return "changedTouches" in e ? [e.changedTouches[0].clientX, e.changedTouches[0].clientY] : [0, 0];
}, tu = function(e) {
	return [e.deltaX, e.deltaY];
}, nu = function(e) {
	return e && "current" in e ? e.current : e;
}, ru = function(e, t) {
	return e[0] === t[0] && e[1] === t[1];
}, iu = function(e) {
	return `
  .block-interactivity-${e} {pointer-events: none;}
  .allow-interactivity-${e} {pointer-events: all;}
`;
}, au = 0, ou = [], 
// node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.4_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/sidecar.js
su = function(e, t) {
	return e.useMedium(t), nl;
}(rl, function(e) {
	var t = v.useRef([]), n = v.useRef([0, 0]), r = v.useRef(), i = v.useState(au++)[0], a = v.useState(ll)[0], o = v.useRef(e);
	v.useEffect(function() {
		o.current = e;
	}, [e]), v.useEffect(function() {
		if (e.inert) {
			document.body.classList.add(`block-interactivity-${i}`);
			var t = function(e, t, n) {
				for (var r = 0, i = t.length, a; r < i; r++) (a || !(r in t)) && (a ||= Array.prototype.slice.call(t, 0, r), a[r] = t[r]);
				return e.concat(a || Array.prototype.slice.call(t));
			}([e.lockRef.current], (e.shards || []).map(nu), !0).filter(Boolean);
			return t.forEach(function(e) {
				return e.classList.add(`allow-interactivity-${i}`);
			}), function() {
				document.body.classList.remove(`block-interactivity-${i}`), t.forEach(function(e) {
					return e.classList.remove(`allow-interactivity-${i}`);
				});
			};
		}
	}, [
		e.inert,
		e.lockRef.current,
		e.shards
	]);
	var s = v.useCallback(function(e, t) {
		if ("touches" in e && e.touches.length === 2 || e.type === "wheel" && e.ctrlKey) return !o.current.allowPinchZoom;
		var i = eu(e), a = n.current, s = "deltaX" in e ? e.deltaX : a[0] - i[0], c = "deltaY" in e ? e.deltaY : a[1] - i[1], l, u = e.target, d = Math.abs(s) > Math.abs(c) ? "h" : "v";
		if ("touches" in e && d === "h" && u.type === "range") return !1;
		var f = window.getSelection(), p = f && f.anchorNode;
		if (p && (p === u || p.contains(u))) return !1;
		var m = B(d, u);
		if (!m) return !0;
		if (m ? l = d : (l = d === "v" ? "h" : "v", m = B(d, u)), !m) return !1;
		if (!r.current && "changedTouches" in e && (s || c) && (r.current = l), !l) return !0;
		var h = r.current || l;
		return El(h, t, e, h === "h" ? s : c, !0);
	}, []), c = v.useCallback(function(e) {
		var n = e;
		if (ou.length && ou[ou.length - 1] === a) {
			var r = "deltaY" in n ? tu(n) : eu(n), i = t.current.filter(function(e) {
				return e.name === n.type && (e.target === n.target || n.target === e.shadowParent) && ru(e.delta, r);
			})[0];
			if (i && i.should) n.cancelable && n.preventDefault();
			else if (!i) {
				var c = (o.current.shards || []).map(nu).filter(Boolean).filter(function(e) {
					return e.contains(n.target);
				});
				(c.length > 0 ? s(n, c[0]) : !o.current.noIsolation) && n.cancelable && n.preventDefault();
			}
		}
	}, []), l = v.useCallback(function(e, n, r, i) {
		var a = {
			name: e,
			delta: n,
			target: r,
			should: i,
			shadowParent: function(e) {
				for (var t = null; e !== null;) e instanceof ShadowRoot && (t = e.host, e = e.host), e = e.parentNode;
				return t;
			}(r)
		};
		t.current.push(a), setTimeout(function() {
			t.current = t.current.filter(function(e) {
				return e !== a;
			});
		}, 1);
	}, []), u = v.useCallback(function(e) {
		n.current = eu(e), r.current = void 0;
	}, []), d = v.useCallback(function(t) {
		l(t.type, tu(t), t.target, s(t, e.lockRef.current));
	}, []), f = v.useCallback(function(t) {
		l(t.type, eu(t), t.target, s(t, e.lockRef.current));
	}, []);
	v.useEffect(function() {
		return ou.push(a), e.setCallbacks({
			onScrollCapture: d,
			onWheelCapture: d,
			onTouchMoveCapture: f
		}), document.addEventListener("wheel", c, Sl), document.addEventListener("touchmove", c, Sl), document.addEventListener("touchstart", u, Sl), function() {
			ou = ou.filter(function(e) {
				return e !== a;
			}), document.removeEventListener("wheel", c, Sl), document.removeEventListener("touchmove", c, Sl), document.removeEventListener("touchstart", u, Sl);
		};
	}, []);
	var p = e.removeScrollBar, m = e.inert;
	return v.createElement(v.Fragment, null, m ? v.createElement(a, { styles: iu(i) }) : null, p ? v.createElement(yl, {
		noRelative: e.noRelative,
		gapMode: e.gapMode
	}) : null);
}), 
// node_modules/.pnpm/react-remove-scroll@2.7.2_@types+react@19.3.4_react@19.3.1/node_modules/react-remove-scroll/dist/es2015/Combination.js
cu = v.forwardRef(function(e, t) {
	return v.createElement(al, yc({}, e, {
		ref: t,
		sideCar: su
	}));
});
cu.classNames = al.classNames;
// node_modules/.pnpm/@radix-ui+utils@0.0.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@19.3.4__f7c63350f4d874a056d17ed6674174a5/node_modules/@radix-ui/utils/dist/aria-hidden.mjs
var lu = Object.defineProperty, V = (e, t) => lu(e, "name", {
	value: t,
	configurable: !0
}), uu = /* @__PURE__ */ new WeakMap(), du = /* @__PURE__ */ new WeakMap(), fu = 0, pu = /* @__PURE__ */ new Map(), mu = /* @__PURE__ */ new Set([
	"link",
	"meta",
	"noscript",
	"script",
	"style",
	"template"
]), hu = "[aria-live], [data-radix-aria-hidden-exclude]", gu = "radix-aria-hidden-exclude-mount", _u = "radix-aria-hidden-exclude-unmount";
V(function(e) {
	ld(e, new Event(gu, {
		bubbles: !0,
		composed: !0
	}));
}, "notifyExcludedElementMounted"), V(function(e) {
	ld(e, new Event(_u, {
		bubbles: !0,
		composed: !0
	}));
}, "notifyExcludedElementUnmounting");
var vu;
function yu() {
	let e = /* @__PURE__ */ V((e, t) => Object.getOwnPropertyDescriptor(e, t).get, "getNativeGetter");
	return {
		nodeType: e(Node.prototype, "nodeType"),
		parentNode: e(Node.prototype, "parentNode"),
		parentElement: e(Node.prototype, "parentElement"),
		isConnected: e(Node.prototype, "isConnected"),
		contains: Node.prototype.contains,
		localName: e(Element.prototype, "localName"),
		firstElementChild: e(Element.prototype, "firstElementChild"),
		nextElementSibling: e(Element.prototype, "nextElementSibling"),
		getAttribute: Element.prototype.getAttribute,
		setAttribute: Element.prototype.setAttribute,
		removeAttribute: Element.prototype.removeAttribute,
		querySelectorAll: Element.prototype.querySelectorAll,
		getElementsByTagName: Element.prototype.getElementsByTagName,
		addEventListener: EventTarget.prototype.addEventListener,
		removeEventListener: EventTarget.prototype.removeEventListener,
		dispatchEvent: EventTarget.prototype.dispatchEvent
	};
}
function bu() {
	return vu ??= yu();
}
function xu(e) {
	return bu().nodeType.call(e) === Node.ELEMENT_NODE;
}
function Su(e) {
	return bu().parentNode.call(e);
}
function Cu(e) {
	return bu().parentElement.call(e);
}
function wu(e) {
	return bu().isConnected.call(e);
}
function Tu(e, t) {
	return bu().contains.call(e, t);
}
function Eu(e) {
	return bu().localName.call(e);
}
function ed(e) {
	return xu(e) ? bu().firstElementChild.call(e) : e.firstElementChild;
}
function td(e) {
	return bu().nextElementSibling.call(e);
}
function nd(e, t) {
	return bu().getAttribute.call(e, t);
}
function rd(e, t, n) {
	bu().setAttribute.call(e, t, n);
}
function id(e, t) {
	bu().removeAttribute.call(e, t);
}
function ad(e, t) {
	return xu(e) ? bu().querySelectorAll.call(e, t) : e.querySelectorAll(t);
}
function od(e) {
	let t = [], n = /* @__PURE__ */ V((e) => {
		"assignedNodes" in e && typeof e.assignedNodes == "function" && e.assignedNodes().length > 0 && t.push(e);
	}, "addIfRendering");
	xu(e) && Eu(e) === "slot" && n(e);
	for (let t = ed(e); t !== null; t = td(t)) {
		Eu(t) === "slot" && n(t);
		for (let e of bu().getElementsByTagName.call(t, "slot")) n(e);
	}
	return t;
}
function sd(e, t, n) {
	bu().addEventListener.call(e, t, n);
}
function cd(e, t, n) {
	bu().removeEventListener.call(e, t, n);
}
function ld(e, t) {
	bu().dispatchEvent.call(e, t);
}
function ud(e) {
	let t = Su(e);
	return t ? bu().nodeType.call(t) === Node.DOCUMENT_FRAGMENT_NODE ? t.host ? t : null : ud(t) : null;
}
function dd(e) {
	return ud(e)?.host ?? null;
}
function fd(e) {
	return e.composedPath()[0] ?? e.target;
}
function pd(e) {
	let t = Su(e);
	return t && bu().nodeType.call(t) === Node.DOCUMENT_FRAGMENT_NODE ? t.host ?? null : Cu(e);
}
function md(e, t) {
	if (Tu(e, t)) return t;
	let n = dd(t);
	return n && Tu(e, n) ? n : null;
}
function hd(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of t) {
		let t = md(e, r);
		t && n.set(r, t);
	}
	return n;
}
function gd(e, t, n, r) {
	let i = hd(t, e), a = pu.get(n) ?? /* @__PURE__ */ new WeakMap();
	pu.set(n, a);
	let o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new WeakSet(), c = new Map(i);
	for (let e of ad(t, hu)) c.set(e, e);
	let l = /* @__PURE__ */ new Set();
	for (let [e, t] of i) {
		if (t === e) continue;
		s.add(t);
		let n = ud(e);
		n && !_(t) && (l.add(n), m(n));
	}
	let u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = !1;
	p(t, c.values());
	for (let e of l) h(e);
	return fu++, sd(t, gu, x), sd(t, _u, S), Object.assign(/* @__PURE__ */ V(() => {
		f = !0, cd(t, gu, x), cd(t, _u, S);
		for (let e of o) y(e);
		--fu || (uu = /* @__PURE__ */ new WeakMap(), du = /* @__PURE__ */ new WeakMap(), pu.clear());
	}, "undo"), { keep(e) {
		return f || C(e), () => w(e);
	} });
	function p(e, t) {
		u = /* @__PURE__ */ new Set(), d = new Set(c.keys());
		for (let e of t) E(e);
		D(e), u.clear(), d.clear();
	}
	function m(e) {
		s.add(e.host);
		for (let t of ad(e, hu)) c.has(t) || c.set(t, e.host);
	}
	function h(e) {
		let t = od(e);
		for (let n of c.keys()) Tu(e, n) && t.push(n);
		p(e, t);
	}
	function g(e, t) {
		return e !== null && Tu(e, t) && od(t).length > 0;
	}
	function _(e) {
		for (let t of c.keys()) if (Tu(t, e)) return !0;
		return !1;
	}
	function v(e) {
		let t = nd(e, r), i = r === "inert" ? t !== null : t !== null && t !== "false", s = (uu.get(e) || 0) + 1, c = (a.get(e) || 0) + 1;
		uu.set(e, s), a.set(e, c), o.add(e), s === 1 && i && du.set(e, !0), c === 1 && rd(e, n, "true"), i || rd(e, r, "true");
	}
	function y(e) {
		let t = uu.get(e) - 1, i = a.get(e) - 1;
		uu.set(e, t), a.set(e, i), o.delete(e), t || (du.has(e) || id(e, r), du.delete(e)), i || id(e, n);
	}
	function b(e) {
		for (let [t, n] of c) if (Tu(e, t) || n !== t && Tu(e, n)) return !0;
		return !1;
	}
	function x(e) {
		C(fd(e));
	}
	function S(e) {
		w(fd(e));
	}
	function C(e) {
		if (c.has(e)) return;
		let n = md(t, e);
		if (!n) return;
		let r = null, i = !1, a = e;
		for (; a;) {
			if (o.has(a)) {
				r = a;
				break;
			}
			s.has(a) && (i = !0), a = T(a);
		}
		if (!r && !i || (c.set(e, n), n !== e && s.add(n), !r)) return;
		if (y(r), Tu(r, e)) {
			let t = ud(r) !== null;
			p(r, [e, ...t ? od(r) : []]);
			return;
		}
		let l = ud(e);
		l && m(l), p(r, [n]), l && h(l);
	}
	function w(e) {
		let t = c.get(e);
		if (!t) return;
		let n = [], r = T(e);
		for (; r;) n.push(r), r = T(r);
		let i = t === e ? null : ud(e);
		queueMicrotask(() => {
			if (f || wu(e)) return;
			c.delete(e);
			for (let [e, t] of c) t !== e && !wu(e) && c.delete(e);
			let r = null;
			for (let e of n) if (wu(e)) {
				if (b(e) || _(e)) break;
				s.has(e) && !g(i, e) && (r = e);
			}
			if (!r) return;
			let a = i !== null && Tu(r, t);
			for (let e of o) (Tu(r, e) || a && Tu(i, e)) && y(e);
			v(r);
		});
	}
	function T(e) {
		return Su(e) === t ? null : pd(e);
	}
	function E(e) {
		e && !u.has(e) && (u.add(e), E(Su(e)));
	}
	function D(e) {
		if (e && !d.has(e)) {
			s.add(e);
			for (let t = ed(e); t !== null; t = td(t)) if (!mu.has(Eu(t))) {
				if (u.has(t)) D(t);
				else try {
					v(t);
				} catch {}
			}
		}
	}
}
function _d(e, t, n = "data-aria-hidden") {
	return gd(e, t, n, "aria-hidden");
}
function vd(e, t, n = "data-inert-ed") {
	return gd(e, t, n, "inert");
}
function yd() {
	return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
V(yu, "getNativeDomMembers"), V(bu, "getNativeDom"), V(xu, "isElement"), V(Su, "getParentNode"), V(Cu, "getParentElement"), V(wu, "isConnected"), V(Tu, "contains"), V(Eu, "getLocalName"), V(ed, "getFirstElementChild"), V(td, "getNextElementSibling"), V(nd, "getAttribute"), V(rd, "setAttribute"), V(id, "removeAttribute"), V(ad, "querySelectorAll"), V(od, "getRenderingSlots"), V(sd, "addEventListener"), V(cd, "removeEventListener"), V(ld, "dispatchEvent"), V(ud, "getContainingShadowRoot"), V(dd, "unwrapHost"), V(fd, "getEventTarget"), V(pd, "getComposedParentElement"), V(md, "getCorrectedTarget"), V(hd, "correctTargets"), V(gd, "applyAttributeToOthers"), V(_d, "hideOthers"), V(vd, "inertOthers"), V(yd, "supportsInert"), V(function(e, t, n = "data-suppressed") {
	return (yd() ? vd : _d)(e, t, n);
}, "suppressOthers");
// node_modules/.pnpm/@radix-ui+react-dialog@1.3.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@_ae1cda19edeedb429e6d1591bf0339e3/node_modules/@radix-ui/react-dialog/dist/index.mjs
var bd = Object.defineProperty, xd = (e, t) => bd(e, "name", {
	value: t,
	configurable: !0
}), Sd = "Dialog", [Cd, wd] = /* @__PURE__ */ hn(Sd), [Td, Ed] = Cd(Sd), ef = /* @__PURE__ */ xd((e) => {
	let { __scopeDialog: t, children: n, open: r, defaultOpen: i, onOpenChange: a, modal: o = !0 } = e, s = _.useRef(null), c = _.useRef(null), { nodes: l, registry: u } = ms(), [d, f] = vr({
		prop: r,
		defaultProp: i ?? !1,
		onChange: a,
		caller: Sd
	}), p = di(), m = di(), [h, g] = _.useState(p), [v, y] = _.useState(m), [b, x] = _.useState(() => /* @__PURE__ */ new Set()), [S, w] = _.useState(0);
	return /* @__PURE__ */ C.jsx(Td, {
		scope: t,
		triggerRef: s,
		contentRef: c,
		contentId: v || m,
		setContentId: y,
		titleId: h || p,
		setTitleId: g,
		descriptionIds: b,
		setDescriptionIds: x,
		titlePresent: S > 0,
		descriptionPresent: b.size > 0,
		setTitleCount: w,
		open: d,
		onOpenChange: f,
		onOpenToggle: _.useCallback(() => f((e) => !e), [f]),
		modal: o,
		branchNodes: l,
		branchRegistry: u,
		children: n
	});
}, "Dialog"), tf = "DialogTrigger", nf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xd(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = Ed(tf, n), a = I(t, i.triggerRef);
	return /* @__PURE__ */ C.jsx(L.button, {
		type: "button",
		"aria-haspopup": "dialog",
		"aria-expanded": i.open,
		"aria-controls": i.open ? i.contentId : void 0,
		"data-state": Sf(i.open),
		...r,
		ref: a,
		onClick: R(e.onClick, i.onOpenToggle)
	});
}, "DialogTrigger")), rf = "DialogPortal", [af, of] = Cd(rf, { forceMount: void 0 }), sf = /* @__PURE__ */ xd((e) => {
	let { __scopeDialog: t, forceMount: n, children: r, container: i } = e, a = Ed(rf, t);
	return /* @__PURE__ */ C.jsx(af, {
		scope: t,
		forceMount: n,
		children: _.Children.map(r, (e) => /* @__PURE__ */ C.jsx(Tr, {
			present: n || a.open,
			children: /* @__PURE__ */ C.jsx(rc, {
				asChild: !0,
				container: i,
				children: e
			})
		}))
	});
}, "DialogPortal"), cf = "DialogOverlay", lf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xd(function(e, t) {
	let n = of(cf, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = Ed(cf, e.__scopeDialog);
	return a.modal ? /* @__PURE__ */ C.jsx(Tr, {
		present: r || a.open,
		children: /* @__PURE__ */ C.jsx(df, {
			...i,
			ref: t
		})
	}) : null;
}, "DialogOverlay")), uf = /* @__PURE__ */ Ct("DialogOverlay.RemoveScroll"), df = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xd(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = Ed(cf, n), a = I(t, es());
	return /* @__PURE__ */ C.jsx(cu, {
		as: uf,
		allowPinchZoom: !0,
		shards: _.useMemo(() => [i.contentRef, ...i.branchNodes.map((e) => ({ current: e }))], [i.contentRef, i.branchNodes]),
		children: /* @__PURE__ */ C.jsx(L.div, {
			"data-state": Sf(i.open),
			...r,
			ref: a,
			style: {
				pointerEvents: "auto",
				...r.style
			}
		})
	});
}, "DialogOverlayImpl")), ff = "DialogContent", pf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xd(function(e, t) {
	let n = of(ff, e.__scopeDialog), { forceMount: r = n.forceMount, ...i } = e, a = Ed(ff, e.__scopeDialog);
	return /* @__PURE__ */ C.jsx(Tr, {
		present: r || a.open,
		children: a.modal ? /* @__PURE__ */ C.jsx(mf, {
			...i,
			ref: t
		}) : /* @__PURE__ */ C.jsx(hf, {
			...i,
			ref: t
		})
	});
}, "DialogContent")), mf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xd(function(e, t) {
	let n = Ed(ff, e.__scopeDialog), r = _.useRef(null), i = I(t, n.contentRef, r), a = oc();
	return _.useEffect(() => {
		let e = r.current;
		if (e) {
			let t = e.ownerDocument, n = [...a.elements].filter((e) => e.ownerDocument === t), r = _d(/* @__PURE__ */ new Set([e, ...n]), t.body), i = a.subscribe((e) => {
				if (e.ownerDocument === t) return r.keep(e);
			});
			return () => {
				i(), r();
			};
		}
	}, [a]), /* @__PURE__ */ C.jsx(ac, {
		registry: a,
		children: /* @__PURE__ */ C.jsx(gf, {
			...e,
			ref: i,
			trapFocus: n.open,
			disableOutsidePointerEvents: n.open,
			onCloseAutoFocus: R(e.onCloseAutoFocus, (e) => {
				e.preventDefault(), n.triggerRef.current?.focus();
			}),
			onPointerDownOutside: R(e.onPointerDownOutside, (e) => {
				let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
				(t.button === 2 || n) && e.preventDefault();
			}),
			onFocusOutside: R(e.onFocusOutside, (e) => e.preventDefault())
		})
	});
}, "DialogContentModal")), hf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xd(function(e, t) {
	let n = Ed(ff, e.__scopeDialog), r = _.useRef(!1), i = _.useRef(!1);
	return /* @__PURE__ */ C.jsx(gf, {
		...e,
		ref: t,
		trapFocus: !1,
		disableOutsidePointerEvents: !1,
		onCloseAutoFocus: (t) => {
			e.onCloseAutoFocus?.(t), t.defaultPrevented || (r.current || n.triggerRef.current?.focus(), t.preventDefault()), r.current = !1, i.current = !1;
		},
		onInteractOutside: (t) => {
			e.onInteractOutside?.(t), t.defaultPrevented || (r.current = !0, t.detail.originalEvent.type === "pointerdown" && (i.current = !0));
			let a = t.target;
			n.triggerRef.current?.contains(a) && t.preventDefault(), t.detail.originalEvent.type === "focusin" && i.current && t.preventDefault();
		}
	});
}, "DialogContentNonModal")), gf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xd(function(e, t) {
	let { __scopeDialog: n, trapFocus: r, onOpenAutoFocus: i, onCloseAutoFocus: a, "aria-describedby": o, children: s, id: c, ...l } = e, u = Ed(ff, n);
	_c();
	let { setContentId: d } = u;
	return _n(() => (d(Cf(c) || void 0), () => d(void 0)), [c, d]), /* @__PURE__ */ C.jsx(ps, {
		registry: u.branchRegistry,
		children: /* @__PURE__ */ C.jsx(ds, {
			asChild: !0,
			loop: !0,
			trapped: r,
			branches: u.branchNodes,
			onMountAutoFocus: i,
			onUnmountAutoFocus: a,
			children: /* @__PURE__ */ C.jsx(So, {
				role: "dialog",
				id: u.contentId,
				"aria-labelledby": u.titlePresent ? u.titleId : void 0,
				"aria-describedby": u.descriptionPresent ? xf(o, ...u.descriptionIds) : o,
				"data-state": Sf(u.open),
				...l,
				ref: t,
				deferPointerDownOutside: !0,
				onDismiss: () => u.onOpenChange(!1),
				children: s
			})
		})
	});
}, "DialogContentImpl")), _f = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xd(function(e, t) {
	let { __scopeDialog: n, id: r, ...i } = e, a = Ed("DialogTitle", n), { setTitleCount: o, setTitleId: s } = a;
	return _n(() => (o((e) => e + 1), () => o((e) => e - 1)), [o]), _n(() => (s(Cf(r) || void 0), () => s(void 0)), [r, s]), /* @__PURE__ */ C.jsx(L.h2, {
		id: a.titleId,
		...i,
		ref: t
	});
}, "DialogTitle")), vf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xd(function(e, t) {
	let { __scopeDialog: n, id: r, ...i } = e, { setDescriptionIds: a } = Ed("DialogDescription", n), o = di(), s = Cf(r) || o;
	return _n(() => (a((e) => {
		if (e.has(s)) return e;
		let t = new Set(e);
		return t.add(s), t;
	}), () => {
		a((e) => {
			let t = new Set(e);
			return t.delete(s), t.size === e.size ? e : t;
		});
	}), [a, s]), /* @__PURE__ */ C.jsx(L.p, {
		id: s,
		...i,
		ref: t
	});
}, "DialogDescription")), yf = "DialogClose", bf = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xd(function(e, t) {
	let { __scopeDialog: n, ...r } = e, i = Ed(yf, n);
	return /* @__PURE__ */ C.jsx(L.button, {
		type: "button",
		...r,
		ref: t,
		onClick: R(e.onClick, () => i.onOpenChange(!1))
	});
}, "DialogClose"));
function xf(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
function Sf(e) {
	return e ? "open" : "closed";
}
function Cf(e) {
	return typeof e == "number" ? String(e) : e;
}
xd(xf, "concatAriaDescribedby"), xd(Sf, "getState"), xd(Cf, "toValidId");
// node_modules/.pnpm/@radix-ui+react-alert-dialog@1.2.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+_06c3fc2246b68cbfb0f3ed54cb01c850/node_modules/@radix-ui/react-alert-dialog/dist/index.mjs
var wf = Object.defineProperty, Tf = (e, t) => wf(e, "name", {
	value: t,
	configurable: !0
}), [Ef, ep] = /* @__PURE__ */ hn("AlertDialog", [wd]), tp = wd(), np = /* @__PURE__ */ Tf((e) => {
	let { __scopeAlertDialog: t, ...n } = e, r = tp(t);
	return /* @__PURE__ */ C.jsx(ef, {
		...r,
		...n,
		modal: !0
	});
}, "AlertDialog"), rp = _.forwardRef(/* @__PURE__ */ Tf(function(e, t) {
	let { __scopeAlertDialog: n, ...r } = e, i = tp(n);
	return /* @__PURE__ */ C.jsx(nf, {
		...i,
		...r,
		ref: t
	});
}, "AlertDialogTrigger")), ip = /* @__PURE__ */ Tf((e) => {
	let { __scopeAlertDialog: t, ...n } = e, r = tp(t);
	return /* @__PURE__ */ C.jsx(sf, {
		...r,
		...n
	});
}, "AlertDialogPortal"), H = _.forwardRef(/* @__PURE__ */ Tf(function(e, t) {
	let { __scopeAlertDialog: n, ...r } = e, i = tp(n);
	return /* @__PURE__ */ C.jsx(lf, {
		...i,
		...r,
		ref: t
	});
}, "AlertDialogOverlay")), [ap, op] = Ef("AlertDialogContent"), sp = _.forwardRef(/* @__PURE__ */ Tf(function(e, t) {
	let { __scopeAlertDialog: n, children: r, ...i } = e, a = tp(n), o = I(t, _.useRef(null)), s = _.useRef(null);
	return /* @__PURE__ */ C.jsx(ap, {
		scope: n,
		cancelRef: s,
		children: /* @__PURE__ */ C.jsx(pf, {
			role: "alertdialog",
			...a,
			...i,
			ref: o,
			onOpenAutoFocus: R(i.onOpenAutoFocus, (e) => {
				e.preventDefault(), s.current?.focus({ preventScroll: !0 });
			}),
			onPointerDownOutside: (e) => e.preventDefault(),
			onInteractOutside: (e) => e.preventDefault(),
			children: r
		})
	});
}, "AlertDialogContent")), cp = _.forwardRef(/* @__PURE__ */ Tf(function(e, t) {
	let { __scopeAlertDialog: n, ...r } = e, i = tp(n);
	return /* @__PURE__ */ C.jsx(_f, {
		...i,
		...r,
		ref: t
	});
}, "AlertDialogTitle")), lp = _.forwardRef(/* @__PURE__ */ Tf(function(e, t) {
	let { __scopeAlertDialog: n, ...r } = e, i = tp(n);
	return /* @__PURE__ */ C.jsx(vf, {
		...i,
		...r,
		ref: t
	});
}, "AlertDialogDescription"));
_.forwardRef(/* @__PURE__ */ Tf(function(e, t) {
	let { __scopeAlertDialog: n, ...r } = e, i = tp(n);
	return /* @__PURE__ */ C.jsx(bf, {
		...i,
		...r,
		ref: t
	});
}, "AlertDialogAction"));
var up = "AlertDialogCancel";
_.forwardRef(/* @__PURE__ */ Tf(function(e, t) {
	let { __scopeAlertDialog: n, ...r } = e, { cancelRef: i } = op(up, n), a = tp(n), o = I(t, i);
	return /* @__PURE__ */ C.jsx(bf, {
		...a,
		...r,
		ref: o
	});
}, "AlertDialogCancel"));
// node_modules/.pnpm/@radix-ui+react-use-is-hydrated@0.1.5_@types+react@19.3.4_react@19.3.1/node_modules/@radix-ui/react-use-is-hydrated/dist/index.mjs
var dp = Object.defineProperty, fp = (e, t) => dp(e, "name", {
	value: t,
	configurable: !0
}), pp = !1;
function mp() {
	let [e, t] = _.useState(pp);
	return _.useEffect(() => {
		pp || (pp = !0, t(!0));
	}, []), e;
}
fp(mp, "useIsHydrated");
var hp = _.useSyncExternalStore;
function gp() {
	return () => {};
}
function _p() {
	return hp(gp, () => !0, () => !1);
}
fp(gp, "subscribe"), fp(_p, "useIsHydratedModern");
var vp = typeof hp == "function" ? _p : mp, 
// node_modules/.pnpm/@radix-ui+react-use-size@1.1.8_@types+react@19.3.4_react@19.3.1/node_modules/@radix-ui/react-use-size/dist/index.mjs
yp = Object.defineProperty;
function bp(e) {
	let [t, n] = _.useState(void 0);
	return _n(() => {
		if (e) {
			let t = e.offsetWidth, r = e.offsetHeight;
			n((e) => e && e.width === t && e.height === r ? e : {
				width: t,
				height: r
			});
			let i = t, a = r, o = 0, s = new ResizeObserver((t) => {
				if (!Array.isArray(t) || !t.length) return;
				let r = t[0];
				window.cancelAnimationFrame(o), o = window.requestAnimationFrame(() => {
					let t, o;
					if ("borderBoxSize" in r) {
						let e = r.borderBoxSize, n = Array.isArray(e) ? e[0] : e;
						t = n.inlineSize, o = n.blockSize;
					} else t = e.offsetWidth, o = e.offsetHeight;
					(t !== i || o !== a) && (i = t, a = o, n({
						width: t,
						height: o
					}));
				});
			});
			return s.observe(e, { box: "border-box" }), () => {
				window.cancelAnimationFrame(o), s.unobserve(e);
			};
		}
		n(void 0);
	}, [e]), t;
}
((e, t) => yp(e, "name", {
	value: t,
	configurable: !0
}))(bp, "useSize");
// node_modules/.pnpm/@floating-ui+utils@0.2.13/node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var xp = [
	"top",
	"right",
	"bottom",
	"left"
], Sp = Math.min, Cp = Math.max, wp = Math.round, Tp = Math.floor, Ep = (e) => ({
	x: e,
	y: e
}), em = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function tm(e, t, n) {
	return Cp(e, Sp(t, n));
}
function nm(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function rm(e) {
	return e.split("-")[0];
}
function im(e) {
	return e.split("-")[1];
}
function am(e) {
	return e === "x" ? "y" : "x";
}
function om(e) {
	return e === "y" ? "height" : "width";
}
function sm(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function cm(e) {
	return am(sm(e));
}
function lm(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
function um(e) {
	let t = rm(e);
	return em[t] + e.slice(t.length);
}
function dm(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function fm(e) {
	let { x: t, y: n, width: r, height: i } = e;
	return {
		width: r,
		height: i,
		top: n,
		left: t,
		right: t + r,
		bottom: n + i,
		x: t,
		y: n
	};
}
// node_modules/.pnpm/@floating-ui+core@1.8.1/node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function pm(e, t, n) {
	let { reference: r, floating: i } = e, a = sm(t), o = cm(t), s = om(a), c = om(o), l = rm(t), u = im(t), d = r[c] / 2 - i[c] / 2;
	return {
		[a]: l === "top" || l === "left" ? r[a] - i[s] : r[a] + r[s],
		[o]: r[o] + r[c] / 2 - i[c] / 2 + (u ? d * (u === "end" ? 1 : -1) * (n && a === "y" ? -1 : 1) : 0)
	};
}
async function mm(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = nm(t, e), p = dm(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = fm(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = fm(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
		elements: o,
		rect: g,
		offsetParent: _,
		strategy: s
	}) : g), y = g.width ? v.width / g.width : 0, b = g.height ? v.height / g.height : 0, x = await (i.isElement == null ? void 0 : i.isElement(_)) && await (i.getScale == null ? void 0 : i.getScale(_)) || {
		x: y || b || 1,
		y: b || y || 1
	};
	return {
		top: (h.top - v.top + p.top) / x.y,
		bottom: (v.bottom - h.bottom + p.bottom) / x.y,
		left: (h.left - v.left + p.left) / x.x,
		right: (v.right - h.right + p.right) / x.x
	};
}
var hm = 50, gm = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: mm
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = pm(l, r, c), f = r, p = 0, m = {};
	for (let n = 0; n < a.length; n++) {
		let h = a[n];
		if (!h) continue;
		let { name: g, fn: _ } = h, { x: v, y, data: b, reset: x } = await _({
			x: u,
			y: d,
			initialPlacement: r,
			placement: f,
			strategy: i,
			middlewareData: m,
			rects: l,
			platform: s,
			elements: {
				reference: e,
				floating: t
			}
		});
		u = v ?? u, d = y ?? d, m[g] = {
			...m[g],
			...b
		}, x && p < hm && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = pm(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, _m = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { placement: n, rects: r, platform: i, elements: a, middlewareData: o } = t, { element: s, padding: c = 0 } = nm(e, t) || {};
		if (s == null) return {};
		let l = dm(c), u = cm(n), d = om(u), f = await i.getDimensions(s), p = u === "y", m = p ? "top" : "left", h = p ? "bottom" : "right", g = p ? "clientHeight" : "clientWidth", _ = r.reference[d] + r.reference[u] - t[u] - r.floating[d], v = t[u] - r.reference[u], y = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(s)), b = y ? y[g] : 0;
		b && await (i.isElement == null ? void 0 : i.isElement(y)) || (b = a.floating[g] || r.floating[d]);
		let x = _ / 2 - v / 2, S = b / 2 - f[d] / 2 - 1, C = Sp(l[m], S), w = Sp(l[h], S), T = b - f[d] - w, E = b / 2 - f[d] / 2 + x, D = tm(C, E, T), O = !o.arrow && im(n) != null && E !== D && r.reference[d] / 2 - (E < C ? C : w) - f[d] / 2 < 0, k = O ? E < C ? E - C : E - T : 0;
		return {
			[u]: t[u] + k,
			data: {
				[u]: D,
				centerOffset: E - D - k,
				...O && { alignmentOffset: k }
			},
			reset: O
		};
	}
}), vm = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n, r, i;
			let { placement: a, middlewareData: o, rects: s, initialPlacement: c, platform: l, elements: u } = t, { mainAxis: d = !0, crossAxis: f = !0, fallbackPlacements: p, fallbackStrategy: m = "bestFit", fallbackAxisSideDirection: h = "none", flipAlignment: g = !0, ..._ } = nm(e, t);
			if ((i = o.arrow) != null && i.alignmentOffset) return {};
			let v = rm(a), y = sm(c), b = rm(c) === c, x = await (l.isRTL == null ? void 0 : l.isRTL(u.floating)), S = p || (b || !g ? [um(c)] : (n = c, r = um(n), [
				lm(n),
				r,
				lm(r)
			])), C = h !== "none";
			!p && C && S.push(...function(e, t, n, r) {
				let i = im(e), a = function(e, t, n) {
					return sm(e) === "y" ? t === !!n ? ["right", "left"] : ["left", "right"] : t ? ["top", "bottom"] : ["bottom", "top"];
				}(e, n === "start", r);
				return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(lm)))), a;
			}(c, g, h, x));
			let w = [c, ...S], T = await l.detectOverflow(t, _), E = [], D = o.flip?.overflows || [];
			if (d && E.push(T[v]), f) {
				let e = function(e, t, n) {
					n === void 0 && (n = !1);
					let r = im(e), i = cm(e), a = om(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
					return t.reference[a] > t.floating[a] && (o = um(o)), [o, um(o)];
				}(a, s, x);
				E.push(T[e[0]], T[e[1]]);
			}
			if (D = [...D, {
				placement: a,
				overflows: E
			}], !E.every((e) => e <= 0)) {
				let e = (o.flip?.index || 0) + 1, t = w[e];
				if (t && (f !== "alignment" || y === sm(t) || D.every((e) => sm(e.placement) !== y || e.overflows[0] > 0))) return {
					data: {
						index: e,
						overflows: D
					},
					reset: { placement: t }
				};
				let n = D.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
				if (n || (m === "bestFit" ? n = D.filter((e) => {
					let t = sm(e.placement);
					return !C || t === y || t === "y";
				}).map((e) => [e.placement, e.overflows.reduce((e, t) => e + (t > 0 ? t : 0), 0)]).sort((e, t) => e[1] - t[1])[0]?.[0] : m === "initialPlacement" && (n = c)), a !== n) return { reset: { placement: n } };
			}
			return {};
		}
	};
}, ym = function(e) {
	return e === void 0 && (e = {}), {
		name: "hide",
		options: e,
		async fn(t) {
			let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = nm(e, t), o = i === "escaped", s = function(e, t) {
				return {
					top: e.top - t.height,
					right: e.right - t.width,
					bottom: e.bottom - t.height,
					left: e.left - t.width
				};
			}(await r.detectOverflow(t, {
				...a,
				...o ? { altBoundary: !0 } : { elementContext: "reference" }
			}), o ? n.floating : n.reference);
			return { data: {
				[i + "Offsets"]: s,
				[i]: function(e) {
					return xp.some((t) => e[t] >= 0);
				}(s)
			} };
		}
	};
}, bm = /*#__PURE__*/ new Set(["left", "top"]);
async function xm(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = rm(n), s = im(n), c = sm(n) === "y", l = bm.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = nm(t, e), f, p = 0, m;
	return typeof d == "number" ? f = d : (f = d.mainAxis || 0, p = d.crossAxis || 0, m = d.alignmentAxis), s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var Sm = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await xm(t, e);
			return a === o.offset?.placement && (n = o.arrow) != null && n.alignmentOffset ? {} : {
				x: r + s.x,
				y: i + s.y,
				data: {
					...s,
					placement: a
				}
			};
		}
	};
}, Cm = function(e) {
	return e === void 0 && (e = {}), {
		name: "shift",
		options: e,
		async fn(t) {
			let { x: n, y: r, placement: i, platform: a } = t, { mainAxis: o = !0, crossAxis: s = !1, limiter: c = { fn: (e) => {
				let { x: t, y: n } = e;
				return {
					x: t,
					y: n
				};
			} }, ...l } = nm(e, t), u = await a.detectOverflow(t, l), d = sm(i), f = am(d), p = t[f], m = t[d], h = (e, t) => tm(t + u[e === "y" ? "top" : "left"], t, t - u[e === "y" ? "bottom" : "right"]);
			o && (p = h(f, p)), s && (m = h(d, m));
			let g = c.fn({
				...t,
				[f]: p,
				[d]: m
			});
			return {
				...g,
				data: {
					x: g.x - n,
					y: g.y - r,
					enabled: {
						[f]: o,
						[d]: s
					}
				}
			};
		}
	};
}, wm = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { placement: n, rects: r, middlewareData: i } = t, { offset: a = 0, mainAxis: o = !0, crossAxis: s = !0 } = nm(e, t), c = sm(n), l = am(c), u = t[l], d = t[c], f = nm(a, t), { mainAxis: p = 0, crossAxis: m = 0 } = typeof f == "number" ? { mainAxis: f } : f;
			if (o) {
				let e = l === "y" ? "height" : "width", t = r.reference[l] - r.floating[e] + p, n = r.reference[l] + r.reference[e] - p;
				u < t ? u = t : u > n && (u = n);
			}
			if (s) {
				let e = l === "y" ? "width" : "height", t = bm.has(rm(n)), a = i.offset?.[c] || 0, o = r.reference[c] - r.floating[e] + (t ? a : m), s = r.reference[c] + r.reference[e] + (t ? -m : a);
				d < o ? d = o : d > s && (d = s);
			}
			return {
				[l]: u,
				[c]: d
			};
		}
	};
}, Tm = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = nm(e, t), c = await i.detectOverflow(t, s), l = rm(n), u = im(n), d = sm(n) === "y", { width: f, height: p } = r.floating, m, h;
			d ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = Sp(p - c[m], g), y = Sp(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * Cp(c.left, c.right) : S = p - 2 * Cp(c.top, c.bottom)), await o({
				...t,
				availableWidth: C,
				availableHeight: S
			});
			let w = await i.getDimensions(a.floating);
			return f !== w.width || p !== w.height ? { reset: { rects: !0 } } : {};
		}
	};
};
// node_modules/.pnpm/@floating-ui+utils@0.2.13/node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function Em() {
	return typeof window < "u";
}
function eh(e) {
	return rh(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function th(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function nh(e) {
	return ((rh(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function rh(e) {
	return Em() ? e instanceof Node || e instanceof th(e).Node : !1;
}
function ih(e) {
	return Em() ? e instanceof Element || e instanceof th(e).Element : !1;
}
function ah(e) {
	return Em() ? e instanceof HTMLElement || e instanceof th(e).HTMLElement : !1;
}
function oh(e) {
	return !Em() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof th(e).ShadowRoot;
}
function sh(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = vh(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function ch(e) {
	return /^(table|td|th)$/.test(eh(e));
}
var lh = [":popover-open", ":modal"];
function uh(e) {
	if (typeof e.matches != "function") return !1;
	for (let t = 0; t < lh.length;) try {
		if (e.matches(lh[t])) return !0;
		t++;
	} catch {
		lh.splice(t, 1);
	}
	return !1;
}
var dh = /transform|translate|scale|rotate|perspective|filter/, fh = /paint|layout|strict|content/, ph = (e) => !!e && e !== "none", mh;
function hh(e) {
	let t = ih(e) ? vh(e) : e;
	return ph(t.transform) || ph(t.translate) || ph(t.scale) || ph(t.rotate) || ph(t.perspective) || !gh() && (ph(t.backdropFilter) || ph(t.filter)) || dh.test(t.willChange || "") || fh.test(t.contain || "");
}
function gh() {
	return mh ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
}
function _h(e) {
	return /^(html|body|#document)$/.test(eh(e));
}
function vh(e) {
	return th(e).getComputedStyle(e);
}
function yh(e) {
	return ih(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function bh(e) {
	if (eh(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || oh(e) && e.host || nh(e);
	return oh(t) ? t.host : t;
}
function xh(e) {
	let t = bh(e);
	return _h(t) ? (e.ownerDocument || e).body || nh(e) : ah(t) && sh(t) ? t : xh(t);
}
function Sh(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = xh(e), i = r === e.ownerDocument?.body || r === nh(e), a = th(r);
	if (i) {
		let e = Ch(a);
		return t.concat(a, a.visualViewport || [], r && sh(r) ? r : [], e && n ? Sh(e) : []);
	}
	return t.concat(r, Sh(r, [], n));
}
function Ch(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// node_modules/.pnpm/@floating-ui+dom@1.8.1/node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function wh(e) {
	let t = vh(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = ah(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = wp(n) !== a || wp(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function Th(e) {
	return ih(e) ? e : e.contextElement;
}
function Eh(e) {
	let t = Th(e);
	if (!ah(t)) return Ep(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = wh(t), o = (a ? wp(n.width) : n.width) / r, s = (a ? wp(n.height) : n.height) / i;
	return {
		x: o && Number.isFinite(o) ? o : 1,
		y: s && Number.isFinite(s) ? s : 1
	};
}
var eg = /*#__PURE__*/ Ep(0);
function tg(e) {
	let t = th(e);
	return !gh() || !t.visualViewport ? eg : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function ng(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = Th(e), o = t && (!r || ih(r)) ? Eh(r || e) : Ep(1), s = function(e, t, n) {
		return t === void 0 && (t = !1), !!n && t && n === th(e);
	}(a, n, r) ? tg(a) : Ep(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = th(a), t = ih(r) ? th(r) : r, n = e, i = Ch(n);
		for (; i && t !== n;) {
			let e = Eh(i), t = i.getBoundingClientRect(), r = vh(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = th(i), i = Ch(n);
		}
	}
	return fm({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function rg(e) {
	return e.currentCSSZoom || 1;
}
function ig(e, t) {
	return t === void 0 && (t = e.getBoundingClientRect()), t.left + e.scrollLeft;
}
function ag(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - ig(e, n),
		y: n.top + t.scrollTop
	};
}
function og(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = function(e, t, n) {
		n === void 0 && (n = "viewport");
		let r = n === "layoutViewport", i = th(e), a = nh(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
		if (o) {
			let e = !gh() || t === "fixed";
			r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
		}
		let d = ig(a, a.getBoundingClientRect()), f = i.document.compatMode === "BackCompat" ? s - a.clientWidth : a.clientWidth - a.offsetWidth * rg(a);
		if (d <= 0 && f > 0 && f / rg(a.ownerDocument.body || a) <= 25) {
			let e = vh(a).scrollbarGutter;
			e && e !== "auto" && (s -= f);
		}
		return {
			width: s,
			height: c,
			x: l,
			y: u
		};
	}(e, n, t);
	else if (t === "document") r = function(e) {
		let t = yh(e), n = e.ownerDocument.body || e, r = Cp(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = Cp(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + ig(e), o = -t.scrollTop;
		return vh(n).direction === "rtl" && (a += Cp(e.clientWidth, n.clientWidth) - r), {
			width: r,
			height: i,
			x: a,
			y: o
		};
	}(nh(e));
	else if (ih(t)) r = function(e, t) {
		let n = ng(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = Eh(e);
		return {
			width: e.clientWidth * a.x,
			height: e.clientHeight * a.y,
			x: i * a.x,
			y: r * a.y
		};
	}(t, n);
	else {
		let n = tg(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return fm(r);
}
function sg(e) {
	return vh(e).position === "static";
}
function cg(e, t) {
	if (!ah(e) || vh(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return nh(e) === n && (n = n.ownerDocument.body), n;
}
function lg(e, t) {
	let n = th(e);
	if (uh(e)) return n;
	if (!ah(e)) {
		let t = bh(e);
		for (; t && !_h(t);) {
			if (ih(t) && !sg(t)) return t;
			t = bh(t);
		}
		return n;
	}
	let r = cg(e, t);
	for (; r && ch(r) && sg(r);) r = cg(r, t);
	return r && _h(r) && sg(r) && !hh(r) ? n : r || function(e) {
		let t = bh(e);
		for (; ah(t) && !_h(t);) {
			if (hh(t)) return t;
			if (uh(t)) return null;
			t = bh(t);
		}
		return null;
	}(e) || n;
}
var ug = {
	convertOffsetParentRelativeRectToViewportRelativeRect: function(e) {
		let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = nh(r);
		if (r === o) return n;
		let s = {
			scrollLeft: 0,
			scrollTop: 0
		}, c = Ep(1), l = 0, u = 0, d = ah(r);
		if ((d || !a) && ((eh(r) !== "body" || sh(o)) && (s = yh(r)), d)) {
			let e = ng(r);
			c = Eh(r), l = e.x + r.clientLeft * c.x, u = e.y + r.clientTop * c.y;
		}
		let f = !d && !a ? ag(o, s) : Ep(0);
		return !ih(r) && t && (c = Ep(rg(t.floating))), {
			width: n.width * c.x,
			height: n.height * c.y,
			x: n.x * c.x - s.scrollLeft * (d ? c.x : 1) + l + f.x,
			y: n.y * c.y - s.scrollTop * (d ? c.y : 1) + u + f.y
		};
	},
	getDocumentElement: nh,
	getClippingRect: function(e) {
		let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? uh(t) ? [] : function(e, t) {
			let n = t.get(e);
			if (n) return n;
			let r = Sh(e, [], !1).filter((e) => ih(e) && !_h(e)), i = null, a = vh(e).position === "fixed", o = a ? bh(e) : e;
			for (; ih(o) && !_h(o);) {
				let e = vh(o), t = hh(o), n = i ? i.position : a ? "fixed" : "";
				if (!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, uh(o)) {
					let e = Sh(o, [], !1);
					r = r.filter((t) => !e.includes(t));
					break;
				}
				o = bh(o);
			}
			return t.set(e, r), r;
		}(t, this._c) : [].concat(n), r], o = og(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
		for (let e = 1; e < a.length; e++) {
			let n = og(t, a[e], i);
			s = Cp(n.top, s), c = Sp(n.right, c), l = Sp(n.bottom, l), u = Cp(n.left, u);
		}
		return {
			width: c - u,
			height: l - s,
			x: u,
			y: s
		};
	},
	getOffsetParent: lg,
	getElementRects: async function(e) {
		let t = this.getOffsetParent || lg, n = await (0, this.getDimensions)(e.floating);
		return {
			reference: function(e, t, n, r) {
				let i = ah(t), a = nh(t), o = n === "fixed", s = ng(e, !0, o, t), c = {
					scrollLeft: 0,
					scrollTop: 0
				}, l = 0, u = 0;
				if ((i || !o) && ((eh(t) !== "body" || sh(a)) && (c = yh(t)), i)) {
					let e = ng(t, !0, o, t);
					l = e.x + t.clientLeft, u = e.y + t.clientTop;
				}
				i || (l = ig(a));
				let d = !i && !o ? ag(a, c) : Ep(0), f = ih(t) ? 1 : rg(r);
				return {
					x: (s.left + c.scrollLeft - l - d.x) / f,
					y: (s.top + c.scrollTop - u - d.y) / f,
					width: s.width / f,
					height: s.height / f
				};
			}(e.reference, await t(e.floating), e.strategy, e.floating),
			floating: {
				x: 0,
				y: 0,
				width: n.width,
				height: n.height
			}
		};
	},
	getClientRects: function(e) {
		return e.getClientRects ? Array.from(e.getClientRects()) : [];
	},
	getDimensions: function(e) {
		let { width: t, height: n } = wh(e);
		return {
			width: t,
			height: n
		};
	},
	getScale: Eh,
	isElement: ih,
	isRTL: function(e) {
		return vh(e).direction === "rtl";
	}
};
function dg(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
var fg = _m, pg = (e, t, n) => {
	let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
		...ug,
		...i.platform,
		_c: r
	};
	return gm(e, t, {
		...i,
		platform: a
	});
}, 
// node_modules/.pnpm/@floating-ui+react-dom@2.1.10_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/@floating-ui/react-dom/dist/floating-ui.react-dom.mjs
mg = typeof document < "u" ? _.useLayoutEffect : function() {};
function hg(e, t) {
	if (e === t) return !0;
	if (typeof e != typeof t) return !1;
	if (typeof e == "function" && e.toString() === t.toString()) return !0;
	let n, r, i;
	if (e && t && typeof e == "object") {
		if (Array.isArray(e)) {
			if ((n = e.length) !== t.length) return !1;
			for (r = n; r-- !== 0;) if (!hg(e[r], t[r])) return !1;
			return !0;
		}
		if (i = Object.keys(e), (n = i.length) !== Object.keys(t).length) return !1;
		for (r = n; r-- !== 0;) if (!{}.hasOwnProperty.call(t, i[r])) return !1;
		for (r = n; r-- !== 0;) {
			let n = i[r];
			if (!(n === "_owner" && e.$$typeof) && !hg(e[n], t[n])) return !1;
		}
		return !0;
	}
	return e !== e && t !== t;
}
function gg(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function _g(e, t) {
	let n = gg(e);
	return Math.round(t * n) / n;
}
var vg = { ..._ }.useInsertionEffect || ((e) => e());
function yg(e) {
	let t = _.useRef(e);
	return vg(() => {
		t.current = e;
	}), t;
}
var bg = (e) => ({
	name: "arrow",
	options: e,
	fn(t) {
		let { element: n, padding: r } = typeof e == "function" ? e(t) : e, i = n && function(e) {
			return {}.hasOwnProperty.call(e, "current");
		}(n) ? n.current : n;
		return i ? fg({
			element: i,
			padding: r
		}).fn(t) : {};
	}
}), xg = (e) => (t, n) => ({
	...e(t),
	options: [t, n]
}), Sg = /* #__PURE__ */ xg(Sm), Cg = /* #__PURE__ */ xg(Cm), wg = /* #__PURE__ */ xg(wm), Tg = /* #__PURE__ */ xg(vm), Eg = /* #__PURE__ */ xg(Tm), e_ = /* #__PURE__ */ xg(ym), t_ = /* #__PURE__ */ xg(bg), 
// node_modules/.pnpm/@radix-ui+react-arrow@1.1.21_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@_b49b070470809a1e3fa4bd6f79bb03bf/node_modules/@radix-ui/react-arrow/dist/index.mjs
n_ = Object.defineProperty, r_ = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ((e, t) => n_(e, "name", {
	value: t,
	configurable: !0
}))(function(e, t) {
	let { children: n, width: r = 10, height: i = 5, ...a } = e;
	return /* @__PURE__ */ C.jsx(L.svg, {
		...a,
		ref: t,
		width: r,
		height: i,
		viewBox: "0 0 30 10",
		preserveAspectRatio: "none",
		children: e.asChild ? n : /* @__PURE__ */ C.jsx("polygon", { points: "0,0 30,0 15,10" })
	});
}, "Arrow")), 
// node_modules/.pnpm/@radix-ui+react-popper@1.5.1_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@_fe85170d3b812258d12bd4a85f23db45/node_modules/@radix-ui/react-popper/dist/index.mjs
i_ = Object.defineProperty, a_ = (e, t) => i_(e, "name", {
	value: t,
	configurable: !0
}), o_ = {
	Partial: "partial",
	Always: "always"
}, s_ = {
	Flip: "flip",
	Shift: "shift"
}, c_ = {
	Optimized: "optimized",
	Always: "always"
}, l_ = "Popper", [u_, d_] = /* @__PURE__ */ hn(l_), [f_, p_] = u_(l_), m_ = /* @__PURE__ */ a_((e) => {
	let { __scopePopper: t, children: n } = e, r = _.useRef(null), [i] = _.useState(() => /* @__PURE__ */ new Set()), [a, o] = _.useState(void 0), s = _.useCallback((e) => {
		r.current = e;
		for (let t of i) t(e);
	}, [i]), c = _.useCallback((e) => (i.add(e), () => {
		i.delete(e);
	}), [i]);
	return /* @__PURE__ */ C.jsx(f_, {
		scope: t,
		anchorRef: r,
		onAnchorChange: s,
		subscribeToAnchorChange: c,
		placementState: a,
		setPlacementState: o,
		children: n
	});
}, "Popper"), h_ = "PopperAnchor", g_ = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ a_(function(e, t) {
	let { __scopePopper: n, virtualRef: r, ...i } = e, a = p_(h_, n), o = _.useRef(null), s = a.onAnchorChange, c = I(t, _.useCallback((e) => {
		o.current = e, e && s(e);
	}, [s]));
	_.useEffect(() => {
		let e = r?.current || o.current;
		a.anchorRef.current !== e && s(e);
	});
	let l = a.placementState && E_(a.placementState), u = l?.[0], d = l?.[1];
	return r ? null : /* @__PURE__ */ C.jsx(L.div, {
		"data-radix-popper-side": u,
		"data-radix-popper-align": d,
		...i,
		ref: c
	});
}, "PopperAnchor")), __ = "PopperContent", [v_, y_] = u_(__), b_ = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ a_(function(e, t) {
	let { __scopePopper: n, side: r = "bottom", sideOffset: i = 0, align: a = "center", alignOffset: o = 0, arrowPadding: s = 0, avoidCollisions: c = !0, collisionBoundary: l = [], collisionPadding: u = 0, collisionStrategy: d = s_.Flip, sticky: f = o_.Partial, hideWhenDetached: p = !1, updatePositionStrategy: m = c_.Optimized, onPlaced: h, ...g } = e, v = p_(__, n), [y, b] = _.useState(null), { anchorRef: x, subscribeToAnchorChange: S } = v;
	_n(() => (b(x.current), S(b)), [x, S]);
	let [w, T] = _.useState(null), E = I(t, T), [D, O] = _.useState(null), k = bp(D), ee = k?.width ?? 0, A = k?.height ?? 0, j = r + (a === "center" ? "" : "-" + a), M = typeof u == "number" ? u : {
		top: 0,
		right: 0,
		bottom: 0,
		left: 0,
		...u
	}, te = Array.isArray(l) ? l : [l], ne = te.length > 0, N = {
		padding: M,
		boundary: te.filter(w_),
		altBoundary: ne
	}, { refs: re, floatingStyles: ie, placement: ae, isPositioned: oe, middlewareData: se } = function(e) {
		e === void 0 && (e = {});
		let { placement: t = "bottom", strategy: n = "absolute", middleware: r = [], platform: i, elements: { reference: a, floating: o } = {}, transform: s = !0, whileElementsMounted: c, open: l } = e, [u, d] = _.useState({
			x: 0,
			y: 0,
			strategy: n,
			placement: t,
			middlewareData: {},
			isPositioned: !1
		}), [f, p] = _.useState(r);
		hg(f, r) || p(r);
		let [m, h] = _.useState(null), [g, v] = _.useState(null), y = _.useCallback((e) => {
			e !== C.current && (C.current = e, h(e));
		}, []), b = _.useCallback((e) => {
			e !== w.current && (w.current = e, v(e));
		}, []), x = a || m, S = o || g, C = _.useRef(null), w = _.useRef(null), T = _.useRef(u), E = c != null, D = yg(c), O = yg({
			placement: t,
			strategy: n,
			middleware: f,
			...i && { platform: i },
			open: l
		}), k = _.useCallback(() => {
			C.current && w.current && pg(C.current, w.current, O.current).then((e) => {
				let t = {
					...e,
					isPositioned: O.current.open !== !1
				};
				ee.current && !hg(T.current, t) && (T.current = t, sn.flushSync(() => {
					d(t);
				}));
			});
		}, [O]);
		mg(() => {
			l === !1 && T.current.isPositioned && (T.current.isPositioned = !1, d((e) => ({
				...e,
				isPositioned: !1
			})));
		}, [l]);
		let ee = _.useRef(!1);
		mg(() => (ee.current = !0, () => {
			ee.current = !1;
		}), []);
		let A = _.useRef(!1);
		mg(() => {
			if (x && (C.current = x), S && (w.current = S), x && S) {
				if (A.current = !0, D.current) return D.current(x, S, k);
				k();
			}
		}, [
			x,
			S,
			k,
			D,
			E
		]), mg(() => {
			x && S && !A.current && k(), A.current = !1;
		}, [
			x,
			S,
			k,
			E,
			t,
			n,
			f
		]);
		let j = _.useMemo(() => ({
			reference: C,
			floating: w,
			setReference: y,
			setFloating: b
		}), [y, b]), M = _.useMemo(() => ({
			reference: x,
			floating: S
		}), [x, S]), te = _.useMemo(() => {
			let e = {
				position: n,
				left: 0,
				top: 0
			};
			if (!M.floating) return e;
			let t = _g(M.floating, u.x), r = _g(M.floating, u.y);
			return s ? {
				...e,
				transform: "translate(" + t + "px, " + r + "px)",
				...gg(M.floating) >= 1.5 && { willChange: "transform" }
			} : {
				position: n,
				left: t,
				top: r
			};
		}, [
			n,
			s,
			M.floating,
			u.x,
			u.y
		]);
		return _.useMemo(() => ({
			...u,
			update: k,
			refs: j,
			elements: M,
			floatingStyles: te
		}), [
			u,
			k,
			j,
			M,
			te
		]);
	}({
		strategy: "fixed",
		placement: j,
		whileElementsMounted: /* @__PURE__ */ a_((...e) => function(e, t, n, r) {
			r === void 0 && (r = {});
			let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = Th(e), u = i || a ? [...l ? Sh(l) : [], ...t ? Sh(t) : []] : [];
			u.forEach((e) => {
				i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
			});
			let d = l && s ? function(e, t, n) {
				let r = null, i, a = nh(e);
				function o() {
					var e;
					clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
				}
				function s(n, c) {
					n === void 0 && (n = !1), c === void 0 && (c = 1), o();
					let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
					if (n || t(), !f || !p) return;
					let m = Tp(d), h = Tp(a.clientWidth - (u + f)), g = Tp(a.clientHeight - (d + p)), _ = Tp(u), v = {
						rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
						threshold: tm(0, c, 1) || 1
					}, y = !0;
					function b(t) {
						let n = t[0].intersectionRatio;
						if (!dg(l, e.getBoundingClientRect())) return s();
						if (n !== c) {
							if (!y) return s();
							n ? s(!1, n) : i = setTimeout(() => {
								s(!1, 1e-7);
							}, 1e3);
						}
						y = !1;
					}
					try {
						r = new IntersectionObserver(b, {
							...v,
							root: a.ownerDocument
						});
					} catch {
						r = new IntersectionObserver(b, v);
					}
					r.observe(e);
				}
				let c = th(e), l = () => s(n);
				return c.addEventListener("resize", l), s(!0), () => {
					c.removeEventListener("resize", l), o();
				};
			}(l, n, a) : null, f = -1, p = null, m = -1, h = -1, g = !1;
			o && (p = new ResizeObserver((e) => {
				let r = !1, i = !1;
				e.forEach((e) => {
					let { target: n, contentRect: a } = e;
					if (n !== t) {
						r = !0, i = !0;
						return;
					}
					g && (g = !1, r = !0);
					let { width: o, height: s } = a;
					(o !== m || s !== h) && (r = !0), m = o, h = s;
				}), r && (p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
					var e;
					(e = p) == null || e.observe(t);
				}), g = i), n());
			}), l && !c && p.observe(l), t && p.observe(t));
			let _, v = null, y = !1;
			function b() {
				let t = ng(e);
				v && !dg(v, t) && n(), v = t, y || (_ = requestAnimationFrame(b));
			}
			return c && b(), n(), () => {
				var e;
				u.forEach((e) => {
					i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
				}), d?.(), (e = p) == null || e.disconnect(), p = null, c && (y = !0, cancelAnimationFrame(_));
			};
		}(...e, { animationFrame: m === c_.Always }), "whileElementsMounted"),
		elements: { reference: y },
		middleware: [
			Sg({
				mainAxis: i + A,
				alignmentAxis: o
			}),
			c && Cg({
				mainAxis: !0,
				crossAxis: d === s_.Shift,
				...f === o_.Partial ? { limiter: wg() } : {},
				...N
			}),
			c && d === s_.Flip && Tg({ ...N }),
			Eg({
				...N,
				apply: /* @__PURE__ */ a_(({ elements: e, rects: t, availableWidth: n, availableHeight: r }) => {
					let { width: i, height: a } = t.reference, o = e.floating.style;
					o.setProperty("--radix-popper-available-width", `${n}px`), o.setProperty("--radix-popper-available-height", `${r}px`), o.setProperty("--radix-popper-anchor-width", `${i}px`), o.setProperty("--radix-popper-anchor-height", `${a}px`);
				}, "apply")
			}),
			D && t_({
				element: D,
				padding: s
			}),
			T_({
				arrowWidth: ee,
				arrowHeight: A
			}),
			p && e_(ne ? {
				strategy: "referenceHidden",
				...N
			} : {
				strategy: "referenceHidden",
				padding: N.padding,
				altBoundary: N.altBoundary
			})
		]
	}), ce = v.setPlacementState;
	_n(() => (ce(ae), () => {
		ce(void 0);
	}), [ae, ce]);
	let [le, ue] = E_(ae), de = po(h);
	_n(() => {
		oe && de?.();
	}, [oe, de]);
	let fe = se.arrow?.x, pe = se.arrow?.y, me = se.arrow?.centerOffset !== 0, [P, F] = _.useState();
	return _n(() => {
		w && F(window.getComputedStyle(w).zIndex);
	}, [w]), /* @__PURE__ */ C.jsx("div", {
		ref: re.setFloating,
		"data-radix-popper-content-wrapper": "",
		style: {
			...ie,
			transform: oe ? ie.transform : "translate(0, -200%)",
			minWidth: "max-content",
			zIndex: P,
			"--radix-popper-transform-origin": [se.transformOrigin?.x, se.transformOrigin?.y].join(" "),
			...se.hide?.referenceHidden && {
				visibility: "hidden",
				pointerEvents: "none"
			}
		},
		dir: e.dir,
		children: /* @__PURE__ */ C.jsx(v_, {
			scope: n,
			placedSide: le,
			placedAlign: ue,
			onArrowChange: O,
			arrowX: fe,
			arrowY: pe,
			shouldHideArrow: me,
			children: /* @__PURE__ */ C.jsx(L.div, {
				"data-side": le,
				"data-align": ue,
				...g,
				ref: E,
				style: {
					...g.style,
					animation: oe ? g.style?.animation : "none"
				}
			})
		})
	});
}, "PopperContent")), x_ = "PopperArrow", S_ = {
	top: "bottom",
	right: "left",
	bottom: "top",
	left: "right"
}, C_ = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ a_(function(e, t) {
	let { __scopePopper: n, ...r } = e, i = y_(x_, n), a = S_[i.placedSide];
	return /* @__PURE__ */ C.jsx("span", {
		ref: i.onArrowChange,
		style: {
			position: "absolute",
			left: i.arrowX,
			top: i.arrowY,
			[a]: 0,
			transformOrigin: {
				top: "",
				right: "0 0",
				bottom: "center 0",
				left: "100% 0"
			}[i.placedSide],
			transform: {
				top: "translateY(100%)",
				right: "translateY(50%) rotate(90deg) translateX(-50%)",
				bottom: "rotate(180deg)",
				left: "translateY(50%) rotate(-90deg) translateX(50%)"
			}[i.placedSide],
			visibility: i.shouldHideArrow ? "hidden" : void 0
		},
		children: /* @__PURE__ */ C.jsx(r_, {
			...r,
			ref: t,
			style: {
				...r.style,
				display: "block"
			}
		})
	});
}, "PopperArrow"));
function w_(e) {
	return e !== null;
}
a_(w_, "isNotNull");
var T_ = /* @__PURE__ */ a_((e) => ({
	name: "transformOrigin",
	options: e,
	fn(t) {
		let { placement: n, rects: r, middlewareData: i } = t, a = i.arrow?.centerOffset !== 0, o = a ? 0 : e.arrowWidth, s = a ? 0 : e.arrowHeight, [c, l] = E_(n), u = {
			start: "0%",
			center: "50%",
			end: "100%"
		}[l], d = (i.arrow?.x ?? 0) + o / 2, f = (i.arrow?.y ?? 0) + s / 2, p = "", m = "";
		return c === "bottom" ? (p = a ? u : `${d}px`, m = `${-s}px`) : c === "top" ? (p = a ? u : `${d}px`, m = `${r.floating.height + s}px`) : c === "right" ? (p = `${-s}px`, m = a ? u : `${f}px`) : c === "left" && (p = `${r.floating.width + s}px`, m = a ? u : `${f}px`), { data: {
			x: p,
			y: m
		} };
	}
}), "transformOrigin");
function E_(e) {
	let [t, n = "center"] = e.split("-");
	return [t, n];
}
a_(E_, "getSideAndAlignFromPlacement");
// node_modules/.pnpm/@radix-ui+react-roving-focus@1.2.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+_0bb7869bd7c5c08147595c5c1812c308/node_modules/@radix-ui/react-roving-focus/dist/index.mjs
var e1 = Object.defineProperty, t1 = (e, t) => e1(e, "name", {
	value: t,
	configurable: !0
}), n1 = "rovingFocusGroup.onEntryFocus", r1 = {
	bubbles: !1,
	cancelable: !0
}, i1 = "RovingFocusGroup", [a1, o1, s1] = /* @__PURE__ */ bn(i1), [c1, l1] = /* @__PURE__ */ hn(i1, [s1]), u1 = {
	Vertical: "vertical",
	Horizontal: "horizontal"
}, d1 = {
	LTR: "ltr",
	RTL: "rtl"
}, [f1, p1] = c1(i1), m1 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ t1(function(e, t) {
	return /* @__PURE__ */ C.jsx(a1.Provider, {
		scope: e.__scopeRovingFocusGroup,
		children: /* @__PURE__ */ C.jsx(a1.Slot, {
			scope: e.__scopeRovingFocusGroup,
			children: /* @__PURE__ */ C.jsx(h1, {
				...e,
				ref: t
			})
		})
	});
}, "RovingFocusGroup")), h1 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ t1(function(e, t) {
	let { __scopeRovingFocusGroup: n, orientation: r, loop: i = !1, dir: a, currentTabStopId: o, defaultCurrentTabStopId: s, onCurrentTabStopIdChange: c, onEntryFocus: l, preventScrollOnEntryFocus: u = !1, ...d } = e, f = _.useRef(null), p = I(t, f), m = na(a), [h, g] = vr({
		prop: o,
		defaultProp: s ?? null,
		onChange: c,
		caller: i1
	}), [v, y] = _.useState(!1), b = po(l), x = o1(n), S = _.useRef(!1), [w, T] = _.useState(0);
	return _.useEffect(() => {
		let e = f.current;
		if (e) return e.addEventListener(n1, b), () => e.removeEventListener(n1, b);
	}, [b]), /* @__PURE__ */ C.jsx(f1, {
		scope: n,
		orientation: r,
		dir: m,
		loop: i,
		currentTabStopId: h,
		onItemFocus: _.useCallback((e) => g(e), [g]),
		onItemShiftTab: _.useCallback(() => y(!0), []),
		onFocusableItemAdd: _.useCallback(() => T((e) => e + 1), []),
		onFocusableItemRemove: _.useCallback(() => T((e) => e - 1), []),
		children: /* @__PURE__ */ C.jsx(L.div, {
			tabIndex: v || w === 0 ? -1 : 0,
			"data-orientation": r,
			...d,
			ref: p,
			style: {
				outline: "none",
				...e.style
			},
			onMouseDown: R(e.onMouseDown, () => {
				S.current = !0;
			}),
			onFocus: R(e.onFocus, (e) => {
				let t = !S.current;
				if (e.target === e.currentTarget && t && !v) {
					let t = new CustomEvent(n1, r1);
					if (e.currentTarget.dispatchEvent(t), !t.defaultPrevented) {
						let e = x().filter((e) => e.focusable);
						x1([
							e.find((e) => e.active),
							e.find((e) => e.id === h),
							...e
						].filter(Boolean).map((e) => e.ref.current), u);
					}
				}
				S.current = !1;
			}),
			onBlur: R(e.onBlur, () => y(!1))
		})
	});
}, "RovingFocusGroupImpl")), g1 = "RovingFocusGroupItem", _1 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ t1(function(e, t) {
	let { __scopeRovingFocusGroup: n, focusable: r = !0, active: i = !1, tabStopId: a, children: o, ...s } = e, c = di(), l = a || c, u = p1(g1, n), d = u.currentTabStopId === l, f = o1(n), { onFocusableItemAdd: p, onFocusableItemRemove: m, currentTabStopId: h } = u, g = vp();
	return _n(() => {
		if (g && r) return p(), () => m();
	}, [
		g,
		r,
		p,
		m
	]), _.useEffect(() => {
		if (!g && r) return p(), () => m();
	}, [
		g,
		r,
		p,
		m
	]), /* @__PURE__ */ C.jsx(a1.ItemSlot, {
		scope: n,
		id: l,
		focusable: r,
		active: i,
		children: /* @__PURE__ */ C.jsx(L.span, {
			tabIndex: d ? 0 : -1,
			"data-orientation": u.orientation,
			...s,
			ref: t,
			onMouseDown: R(e.onMouseDown, (e) => {
				r ? u.onItemFocus(l) : e.preventDefault();
			}),
			onFocus: R(e.onFocus, () => u.onItemFocus(l)),
			onKeyDown: R(e.onKeyDown, (e) => {
				if (e.key === "Tab" && e.shiftKey) {
					u.onItemShiftTab();
					return;
				}
				if (e.target !== e.currentTarget) return;
				let t = b1(e, u.orientation, u.dir);
				if (t !== void 0) {
					if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
					e.preventDefault();
					let n = f().filter((e) => e.focusable).map((e) => e.ref.current);
					if (t === "last") n.reverse();
					else if (t === "prev" || t === "next") {
						t === "prev" && n.reverse();
						let r = n.indexOf(e.currentTarget);
						n = u.loop ? S1(n, r + 1) : n.slice(r + 1);
					}
					setTimeout(() => x1(n));
				}
			}),
			children: typeof o == "function" ? o({
				isCurrentTabStop: d,
				hasTabStop: h != null
			}) : o
		})
	});
}, "RovingFocusGroupItem")), v1 = {
	ArrowLeft: "prev",
	ArrowUp: "prev",
	ArrowRight: "next",
	ArrowDown: "next",
	PageUp: "first",
	Home: "first",
	PageDown: "last",
	End: "last"
};
function y1(e, t) {
	return t === d1.RTL ? e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e : e;
}
function b1(e, t, n) {
	let r = y1(e.key, n);
	if (!(t === u1.Vertical && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === u1.Horizontal && ["ArrowUp", "ArrowDown"].includes(r))) return v1[r];
}
function x1(e, t = !1) {
	let n = document.activeElement;
	for (let r of e) if (r === n || (r.focus({ preventScroll: t }), document.activeElement !== n)) return;
}
function S1(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
t1(y1, "getDirectionAwareKey"), t1(b1, "getFocusIntent"), t1(x1, "focusFirst"), t1(S1, "wrapArray");
// node_modules/.pnpm/@radix-ui+react-menu@2.3.1_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@19_255b5753ff5bbf1470d55b8571c6a532/node_modules/@radix-ui/react-menu/dist/index.mjs
var C1 = Object.defineProperty, w1 = (e, t) => C1(e, "name", {
	value: t,
	configurable: !0
}), T1 = ["Enter", " "], E1 = [
	"ArrowDown",
	"PageUp",
	"Home"
], e0 = [
	"ArrowUp",
	"PageDown",
	"End"
], t0 = [...E1, ...e0];
[...T1], [...T1];
var n0 = "Menu", [r0, i0, a0] = /* @__PURE__ */ bn(n0), [o0, s0] = /* @__PURE__ */ hn(n0, [
	a0,
	d_,
	l1
]), c0 = d_(), l0 = l1(), [u0, d0] = o0(n0), [f0, p0] = o0(n0), m0 = /* @__PURE__ */ w1((e) => {
	let { __scopeMenu: t, open: n = !1, children: r, dir: i, onOpenChange: a, modal: o = !0 } = e, s = c0(t), [c, l] = _.useState(null), u = _.useRef(!1), d = po(a), f = na(i);
	return _.useEffect(() => {
		let e = /* @__PURE__ */ w1(() => {
			u.current = !0, document.addEventListener("pointerdown", t, {
				capture: !0,
				once: !0
			}), document.addEventListener("pointermove", t, {
				capture: !0,
				once: !0
			});
		}, "handleKeyDown"), t = /* @__PURE__ */ w1(() => u.current = !1, "handlePointer");
		return document.addEventListener("keydown", e, { capture: !0 }), () => {
			document.removeEventListener("keydown", e, { capture: !0 }), document.removeEventListener("pointerdown", t, { capture: !0 }), document.removeEventListener("pointermove", t, { capture: !0 });
		};
	}, []), _.useEffect(() => {
		if (!n) return;
		let e = /* @__PURE__ */ w1(() => d(!1), "handleBlur");
		return window.addEventListener("blur", e), () => window.removeEventListener("blur", e);
	}, [n, d]), /* @__PURE__ */ C.jsx(m_, {
		...s,
		children: /* @__PURE__ */ C.jsx(u0, {
			scope: t,
			open: n,
			onOpenChange: d,
			content: c,
			onContentChange: l,
			children: /* @__PURE__ */ C.jsx(f0, {
				scope: t,
				onClose: _.useCallback(() => d(!1), [d]),
				isUsingKeyboardRef: u,
				dir: f,
				modal: o,
				children: r
			})
		})
	});
}, "Menu"), h0 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ w1(function(e, t) {
	let { __scopeMenu: n, ...r } = e, i = c0(n);
	return /* @__PURE__ */ C.jsx(g_, {
		...i,
		...r,
		ref: t
	});
}, "MenuAnchor")), g0 = "MenuPortal", [_0, v0] = o0(g0, { forceMount: void 0 }), y0 = /* @__PURE__ */ w1((e) => {
	let { __scopeMenu: t, forceMount: n, children: r, container: i } = e, a = d0(g0, t);
	return /* @__PURE__ */ C.jsx(_0, {
		scope: t,
		forceMount: n,
		children: /* @__PURE__ */ C.jsx(Tr, {
			present: n || a.open,
			children: /* @__PURE__ */ C.jsx(rc, {
				asChild: !0,
				container: i,
				children: r
			})
		})
	});
}, "MenuPortal"), b0 = "MenuContent", [x0, S0] = o0(b0), C0 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ w1(function(e, t) {
	let n = v0(b0, e.__scopeMenu), { forceMount: r = n.forceMount, ...i } = e, a = d0(b0, e.__scopeMenu), o = p0(b0, e.__scopeMenu);
	return /* @__PURE__ */ C.jsx(r0.Provider, {
		scope: e.__scopeMenu,
		children: /* @__PURE__ */ C.jsx(Tr, {
			present: r || a.open,
			children: /* @__PURE__ */ C.jsx(r0.Slot, {
				scope: e.__scopeMenu,
				children: o.modal ? /* @__PURE__ */ C.jsx(w0, {
					...i,
					ref: t
				}) : /* @__PURE__ */ C.jsx(T0, {
					...i,
					ref: t
				})
			})
		})
	});
}, "MenuContent")), w0 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ w1(function(e, t) {
	let n = d0(b0, e.__scopeMenu), r = _.useRef(null), i = I(t, r), a = oc();
	return _.useEffect(() => {
		let e = r.current;
		if (e) {
			let t = e.ownerDocument, n = [...a.elements].filter((e) => e.ownerDocument === t), r = _d(/* @__PURE__ */ new Set([e, ...n]), t.body), i = a.subscribe((e) => {
				if (e.ownerDocument === t) return r.keep(e);
			});
			return () => {
				i(), r();
			};
		}
	}, [a]), /* @__PURE__ */ C.jsx(ac, {
		registry: a,
		children: /* @__PURE__ */ C.jsx(ev, {
			...e,
			ref: i,
			trapFocus: n.open,
			disableOutsidePointerEvents: n.open,
			disableOutsideScroll: !0,
			onFocusOutside: R(e.onFocusOutside, (e) => e.preventDefault(), { checkForDefaultPrevented: !1 }),
			onDismiss: () => n.onOpenChange(!1)
		})
	});
}, "MenuRootContentModal")), T0 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ w1(function(e, t) {
	let n = d0(b0, e.__scopeMenu);
	return /* @__PURE__ */ C.jsx(ev, {
		...e,
		ref: t,
		trapFocus: !1,
		disableOutsidePointerEvents: !1,
		disableOutsideScroll: !1,
		onDismiss: () => n.onOpenChange(!1)
	});
}, "MenuRootContentNonModal")), E0 = /* @__PURE__ */ Ct("MenuContent.ScrollLock"), ev = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ w1(function(e, t) {
	let { __scopeMenu: n, loop: r = !1, trapFocus: i, onOpenAutoFocus: a, onCloseAutoFocus: o, disableOutsidePointerEvents: s, onEntryFocus: c, onEscapeKeyDown: l, onPointerDownOutside: u, onFocusOutside: d, onInteractOutside: f, onDismiss: p, disableOutsideScroll: m, ...h } = e, g = d0(b0, n), v = p0(b0, n), y = c0(n), b = l0(n), x = i0(n), [S, w] = _.useState(null), T = _.useRef(null), [E, D] = _.useState(null);
	hs(E);
	let { nodes: O, registry: k } = ms(), ee = !!(i || m), A = I(t, T, g.onContentChange, D), j = _.useRef(0), M = _.useRef(""), te = _.useRef(0), ne = _.useRef(null), N = _.useRef("right"), re = _.useRef(0), ie = _.useMemo(() => m ? [T, ...O.map((e) => ({ current: e }))] : [], [
		T,
		O,
		m
	]), ae = m ? cu : _.Fragment, oe = m ? {
		as: E0,
		allowPinchZoom: !0,
		shards: ie
	} : void 0, se = /* @__PURE__ */ w1((e) => {
		let t = M.current + e, n = x().filter((e) => !e.disabled), r = document.activeElement, i = n.find((e) => e.ref.current === r)?.textValue, a = gv(n.map((e) => e.textValue), t, i), o = n.find((e) => e.textValue === a)?.ref.current;
		function s(e) {
			M.current = e, window.clearTimeout(j.current), e !== "" && (j.current = window.setTimeout(() => s(""), 1e3));
		}
		w1(s, "updateSearch"), s(t), o && setTimeout(() => o.focus());
	}, "handleTypeaheadSearch");
	_.useEffect(() => () => window.clearTimeout(j.current), []), _c();
	let ce = _.useCallback((e) => {
		let t = N.current;
		return e.type === "pointerleave" && e.clientX !== re.current && (t = e.clientX > re.current ? "right" : "left"), t === ne.current?.side && vv(e, ne.current?.area);
	}, []);
	return /* @__PURE__ */ C.jsx(x0, {
		scope: n,
		searchRef: M,
		onItemEnter: _.useCallback((e) => {
			(!g.open || ce(e)) && e.preventDefault();
		}, [g.open, ce]),
		onItemLeave: _.useCallback((e) => {
			g.open && !ce(e) && (T.current?.focus(), w(null));
		}, [g.open, ce]),
		onTriggerLeave: _.useCallback((e) => {
			ce(e) && e.preventDefault();
		}, [ce]),
		pointerGraceTimerRef: te,
		onPointerGraceIntentChange: _.useCallback((e) => {
			ne.current = e;
		}, []),
		children: /* @__PURE__ */ C.jsx(ps, {
			registry: ee ? k : null,
			children: /* @__PURE__ */ C.jsx(ae, {
				...oe,
				children: /* @__PURE__ */ C.jsx(ds, {
					asChild: !0,
					trapped: i,
					branches: O,
					onMountAutoFocus: R(a, (e) => {
						e.preventDefault(), T.current?.focus({ preventScroll: !0 });
					}),
					onUnmountAutoFocus: o,
					children: /* @__PURE__ */ C.jsx(So, {
						asChild: !0,
						disableOutsidePointerEvents: s,
						onEscapeKeyDown: l,
						onPointerDownOutside: u,
						onFocusOutside: d,
						onInteractOutside: f,
						onDismiss: p,
						children: /* @__PURE__ */ C.jsx(m1, {
							asChild: !0,
							...b,
							dir: v.dir,
							orientation: "vertical",
							loop: r,
							currentTabStopId: S,
							onCurrentTabStopIdChange: w,
							onEntryFocus: R(c, (e) => {
								v.isUsingKeyboardRef.current || e.preventDefault();
							}),
							preventScrollOnEntryFocus: !0,
							children: /* @__PURE__ */ C.jsx(b_, {
								role: "menu",
								"aria-orientation": "vertical",
								"data-state": fv(g.open),
								"data-radix-menu-content": "",
								dir: v.dir,
								...y,
								...h,
								ref: A,
								style: {
									outline: "none",
									...h.style
								},
								onKeyDown: R(h.onKeyDown, (e) => {
									let t = e.target.closest("[data-radix-menu-content]") === e.currentTarget, n = e.ctrlKey || e.altKey || e.metaKey, r = e.key.length === 1;
									t && (e.key === "Tab" && e.preventDefault(), !n && r && se(e.key));
									let i = T.current;
									if (e.target !== i || !t0.includes(e.key)) return;
									e.preventDefault();
									let a = x().filter((e) => !e.disabled).map((e) => e.ref.current);
									e0.includes(e.key) && a.reverse(), mv(a);
								}),
								onBlur: R(e.onBlur, (e) => {
									e.currentTarget.contains(e.target) || (window.clearTimeout(j.current), M.current = "");
								}),
								onPointerMove: R(e.onPointerMove, yv((e) => {
									let t = e.target, n = re.current !== e.clientX;
									if (e.currentTarget.contains(t) && n) {
										let t = e.clientX > re.current ? "right" : "left";
										N.current = t, re.current = e.clientX;
									}
								}))
							})
						})
					})
				})
			})
		})
	});
}, "MenuContentImpl")), tv = "MenuItem", nv = "menu.itemSelect", rv = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ w1(function(e, t) {
	let { disabled: n = !1, onSelect: r, ...i } = e, a = _.useRef(null), o = p0(tv, e.__scopeMenu), s = S0(tv, e.__scopeMenu), c = I(t, a), l = _.useRef(!1), u = /* @__PURE__ */ w1(() => {
		let e = a.current;
		if (!n && e) {
			let t = new CustomEvent(nv, {
				bubbles: !0,
				cancelable: !0
			});
			e.addEventListener(nv, (e) => r?.(e), { once: !0 }), ln(e, t), t.defaultPrevented ? l.current = !1 : o.onClose();
		}
	}, "handleSelect");
	return /* @__PURE__ */ C.jsx(iv, {
		...i,
		ref: c,
		disabled: n,
		onClick: R(e.onClick, u),
		onPointerDown: (t) => {
			e.onPointerDown?.(t), l.current = !0;
		},
		onPointerUp: R(e.onPointerUp, (e) => {
			l.current || e.currentTarget?.click();
		}),
		onKeyDown: R(e.onKeyDown, (e) => {
			n || e.target !== e.currentTarget || (s.searchRef.current === "" || e.key !== " ") && T1.includes(e.key) && (e.currentTarget.click(), e.preventDefault());
		})
	});
}, "MenuItem")), iv = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ w1(function(e, t) {
	let { __scopeMenu: n, disabled: r = !1, textValue: i, ...a } = e, o = S0(tv, n), s = l0(n), c = _.useRef(null), l = I(t, c), [u, d] = _.useState(!1), [f, p] = _.useState("");
	return _.useEffect(() => {
		let e = c.current;
		e && p((e.textContent ?? "").trim());
	}, [a.children]), /* @__PURE__ */ C.jsx(r0.ItemSlot, {
		scope: n,
		disabled: r,
		textValue: i ?? f,
		children: /* @__PURE__ */ C.jsx(_1, {
			asChild: !0,
			...s,
			focusable: !r,
			children: /* @__PURE__ */ C.jsx(L.div, {
				role: "menuitem",
				"data-highlighted": u ? "" : void 0,
				"aria-disabled": r || void 0,
				"data-disabled": r ? "" : void 0,
				...a,
				ref: l,
				onPointerMove: R(e.onPointerMove, yv((e) => {
					r ? o.onItemLeave(e) : (o.onItemEnter(e), e.defaultPrevented || e.currentTarget.focus({ preventScroll: !0 }));
				})),
				onPointerLeave: R(e.onPointerLeave, yv((e) => o.onItemLeave(e))),
				onFocus: R(e.onFocus, () => d(!0)),
				onBlur: R(e.onBlur, () => d(!1))
			})
		})
	});
}, "MenuItemImpl")), [av, ov] = o0("MenuRadioGroup", {
	value: void 0,
	onValueChange: /* @__PURE__ */ w1(() => {}, "onValueChange")
}), [sv, cv] = o0("MenuItemIndicator", { checked: !1 }), lv = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ w1(function(e, t) {
	let { __scopeMenu: n, ...r } = e;
	return /* @__PURE__ */ C.jsx(L.div, {
		role: "separator",
		"aria-orientation": "horizontal",
		...r,
		ref: t
	});
}, "MenuSeparator")), [uv, dv] = o0("MenuSub");
function fv(e) {
	return e ? "open" : "closed";
}
function pv(e) {
	return e === "indeterminate";
}
function mv(e) {
	let t = document.activeElement;
	for (let n of e) if (n === t || (n.focus(), document.activeElement !== t)) return;
}
function hv(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
function gv(e, t, n) {
	let r = t.length > 1 && Array.from(t).every((e) => e === t[0]) ? t[0] : t, i = n ? e.indexOf(n) : -1, a = hv(e, Math.max(i, 0));
	r.length === 1 && (a = a.filter((e) => e !== n));
	let o = a.find((e) => e.toLowerCase().startsWith(r.toLowerCase()));
	return o === n ? void 0 : o;
}
function _v(e, t) {
	let { x: n, y: r } = e, i = !1;
	for (let e = 0, a = t.length - 1; e < t.length; a = e++) {
		let o = t[e], s = t[a], c = o.x, l = o.y, u = s.x, d = s.y;
		l > r != d > r && n < (u - c) * (r - l) / (d - l) + c && (i = !i);
	}
	return i;
}
function vv(e, t) {
	return t ? _v({
		x: e.clientX,
		y: e.clientY
	}, t) : !1;
}
function yv(e) {
	return (t) => t.pointerType === "mouse" ? e(t) : void 0;
}
w1(fv, "getOpenState"), w1(pv, "isIndeterminate"), w1(function(e) {
	return pv(e) ? "indeterminate" : e ? "checked" : "unchecked";
}, "getCheckedState"), w1(mv, "focusFirst"), w1(hv, "wrapArray"), w1(gv, "getNextMatch"), w1(_v, "isPointInPolygon"), w1(vv, "isPointerInGraceArea"), w1(yv, "whenMouse");
// node_modules/.pnpm/@radix-ui+react-dropdown-menu@2.3.1_@types+react-dom@19.3.0_@types+react@19.3.4__@types_3b0ea16b28d4b7cf8977f9d59f2f4761/node_modules/@radix-ui/react-dropdown-menu/dist/index.mjs
var bv = Object.defineProperty, xv = (e, t) => bv(e, "name", {
	value: t,
	configurable: !0
}), Sv = "DropdownMenu", [Cv, wv] = /* @__PURE__ */ hn(Sv, [s0]), Tv = s0(), [Ev, ey] = Cv(Sv), ty = /* @__PURE__ */ xv((e) => {
	let { __scopeDropdownMenu: t, children: n, dir: r, open: i, defaultOpen: a, onOpenChange: o, modal: s = !0 } = e, c = Tv(t), l = _.useRef(null), [u, d] = vr({
		prop: i,
		defaultProp: a ?? !1,
		onChange: o,
		caller: Sv
	});
	return /* @__PURE__ */ C.jsx(Ev, {
		scope: t,
		triggerId: di(),
		triggerRef: l,
		contentId: di(),
		open: u,
		onOpenChange: d,
		onOpenToggle: _.useCallback(() => d((e) => !e), [d]),
		modal: s,
		children: /* @__PURE__ */ C.jsx(m0, {
			...c,
			open: u,
			onOpenChange: d,
			dir: r,
			modal: s,
			children: n
		})
	});
}, "DropdownMenu"), ny = "DropdownMenuTrigger", ry = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xv(function(e, t) {
	let { __scopeDropdownMenu: n, disabled: r = !1, ...i } = e, a = ey(ny, n), o = Tv(n), s = I(t, a.triggerRef);
	return /* @__PURE__ */ C.jsx(h0, {
		asChild: !0,
		...o,
		children: /* @__PURE__ */ C.jsx(L.button, {
			type: "button",
			id: a.triggerId,
			"aria-haspopup": "menu",
			"aria-expanded": a.open,
			"aria-controls": a.open ? a.contentId : void 0,
			"data-state": a.open ? "open" : "closed",
			"data-disabled": r ? "" : void 0,
			disabled: r,
			...i,
			ref: s,
			onPointerDown: R(e.onPointerDown, (e) => {
				!r && e.button === 0 && e.ctrlKey === !1 && (a.onOpenToggle(), a.open || e.preventDefault());
			}),
			onKeyDown: R(e.onKeyDown, (e) => {
				r || (["Enter", " "].includes(e.key) && a.onOpenToggle(), e.key === "ArrowDown" && a.onOpenChange(!0), [
					"Enter",
					" ",
					"ArrowDown"
				].includes(e.key) && e.preventDefault());
			})
		})
	});
}, "DropdownMenuTrigger")), iy = /* @__PURE__ */ xv((e) => {
	let { __scopeDropdownMenu: t, ...n } = e, r = Tv(t);
	return /* @__PURE__ */ C.jsx(y0, {
		...r,
		...n
	});
}, "DropdownMenuPortal"), ay = "DropdownMenuContent", oy = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xv(function(e, t) {
	let { __scopeDropdownMenu: n, ...r } = e, i = ey(ay, n), a = Tv(n), o = _.useRef(!1);
	return /* @__PURE__ */ C.jsx(C0, {
		id: i.contentId,
		"aria-labelledby": i.triggerId,
		...a,
		...r,
		ref: t,
		onCloseAutoFocus: R(e.onCloseAutoFocus, (e) => {
			o.current || i.triggerRef.current?.focus(), o.current = !1, e.preventDefault();
		}),
		onInteractOutside: R(e.onInteractOutside, (e) => {
			let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0, r = t.button === 2 || n;
			(!i.modal || r) && (o.current = !0);
		}),
		style: {
			...e.style,
			"--radix-dropdown-menu-content-transform-origin": "var(--radix-popper-transform-origin)",
			"--radix-dropdown-menu-content-available-width": "var(--radix-popper-available-width)",
			"--radix-dropdown-menu-content-available-height": "var(--radix-popper-available-height)",
			"--radix-dropdown-menu-trigger-width": "var(--radix-popper-anchor-width)",
			"--radix-dropdown-menu-trigger-height": "var(--radix-popper-anchor-height)"
		}
	});
}, "DropdownMenuContent")), sy = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xv(function(e, t) {
	let { __scopeDropdownMenu: n, ...r } = e, i = Tv(n);
	return /* @__PURE__ */ C.jsx(rv, {
		...i,
		...r,
		ref: t
	});
}, "DropdownMenuItem")), cy = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ xv(function(e, t) {
	let { __scopeDropdownMenu: n, ...r } = e, i = Tv(n);
	return /* @__PURE__ */ C.jsx(lv, {
		...i,
		...r,
		ref: t
	});
}, "DropdownMenuSeparator")), 
// node_modules/.pnpm/@radix-ui+utils@0.0.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@19.3.4__f7c63350f4d874a056d17ed6674174a5/node_modules/@radix-ui/utils/dist/math.mjs
ly = Object.defineProperty, uy = (e, t) => ly(e, "name", {
	value: t,
	configurable: !0
});
function dy(e, [t, n]) {
	return Math.min(n, Math.max(t, e));
}
uy(function(e, t) {
	return e.width === t.width && e.height === t.height && e.top === t.top && e.right === t.right && e.bottom === t.bottom && e.left === t.left;
}, "rectEquals"), uy(dy, "clamp");
// node_modules/.pnpm/@radix-ui+react-popover@1.4.1_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react_8157fddf29783a2dd4112c4a2816bc38/node_modules/@radix-ui/react-popover/dist/index.mjs
var fy = Object.defineProperty, py = (e, t) => fy(e, "name", {
	value: t,
	configurable: !0
}), my = "Popover", [hy, gy] = /* @__PURE__ */ hn(my, [d_]), _y = d_(), [U, W] = hy(my), vy = /* @__PURE__ */ py((e) => {
	let { __scopePopover: t, children: n, open: r, defaultOpen: i, onOpenChange: a, modal: o = !1 } = e, s = _y(t), c = _.useRef(null), [l, u] = _.useState(!1), [d, f] = _.useState(0), [p, m] = _.useState(0), [h, g] = vr({
		prop: r,
		defaultProp: i ?? !1,
		onChange: a,
		caller: my
	});
	return /* @__PURE__ */ C.jsx(m_, {
		...s,
		children: /* @__PURE__ */ C.jsx(U, {
			scope: t,
			contentId: di(),
			titleId: di(),
			descriptionId: di(),
			titlePresent: d > 0,
			descriptionPresent: p > 0,
			setTitleCount: f,
			setDescriptionCount: m,
			triggerRef: c,
			open: h,
			onOpenChange: g,
			onOpenToggle: _.useCallback(() => g((e) => !e), [g]),
			hasCustomAnchor: l,
			onCustomAnchorAdd: _.useCallback(() => u(!0), []),
			onCustomAnchorRemove: _.useCallback(() => u(!1), []),
			modal: o,
			children: n
		})
	});
}, "Popover"), yy = "PopoverTrigger", by = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ py(function(e, t) {
	let { __scopePopover: n, ...r } = e, i = W(yy, n), a = _y(n), o = I(t, i.triggerRef), s = /* @__PURE__ */ C.jsx(L.button, {
		type: "button",
		"aria-haspopup": "dialog",
		"aria-expanded": i.open,
		"aria-controls": i.open ? i.contentId : void 0,
		"data-state": i2(i.open),
		...r,
		ref: o,
		onClick: R(e.onClick, i.onOpenToggle)
	});
	return i.hasCustomAnchor ? s : /* @__PURE__ */ C.jsx(g_, {
		asChild: !0,
		...a,
		children: s
	});
}, "PopoverTrigger")), xy = "PopoverPortal", [Sy, Cy] = hy(xy, { forceMount: void 0 }), wy = /* @__PURE__ */ py((e) => {
	let { __scopePopover: t, forceMount: n, children: r, container: i } = e, a = W(xy, t);
	return /* @__PURE__ */ C.jsx(Sy, {
		scope: t,
		forceMount: n,
		children: /* @__PURE__ */ C.jsx(Tr, {
			present: n || a.open,
			children: /* @__PURE__ */ C.jsx(rc, {
				asChild: !0,
				container: i,
				children: r
			})
		})
	});
}, "PopoverPortal"), Ty = "PopoverContent", Ey = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ py(function(e, t) {
	let n = Cy(Ty, e.__scopePopover), { forceMount: r = n.forceMount, ...i } = e, a = W(Ty, e.__scopePopover);
	return /* @__PURE__ */ C.jsx(Tr, {
		present: r || a.open,
		children: a.modal ? /* @__PURE__ */ C.jsx(t2, {
			...i,
			ref: t
		}) : /* @__PURE__ */ C.jsx(n2, {
			...i,
			ref: t
		})
	});
}, "PopoverContent")), e2 = /* @__PURE__ */ Ct("PopoverContent.RemoveScroll"), t2 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ py(function(e, t) {
	let n = W(Ty, e.__scopePopover), r = _.useRef(null), i = I(t, r), a = _.useRef(!1);
	_c();
	let { nodes: o, registry: s } = ms(), c = oc();
	return _.useEffect(() => {
		let e = r.current;
		if (e) {
			let t = e.ownerDocument, n = [...c.elements].filter((e) => e.ownerDocument === t), r = _d(/* @__PURE__ */ new Set([e, ...n]), t.body), i = c.subscribe((e) => {
				if (e.ownerDocument === t) return r.keep(e);
			});
			return () => {
				i(), r();
			};
		}
	}, [c]), /* @__PURE__ */ C.jsx(ac, {
		registry: c,
		children: /* @__PURE__ */ C.jsx(cu, {
			as: e2,
			allowPinchZoom: !0,
			shards: _.useMemo(() => [r, ...o.map((e) => ({ current: e }))], [r, o]),
			children: /* @__PURE__ */ C.jsx(r2, {
				...e,
				ref: i,
				branchNodes: o,
				branchRegistry: s,
				trapFocus: n.open,
				disableOutsidePointerEvents: !0,
				onCloseAutoFocus: R(e.onCloseAutoFocus, (e) => {
					e.preventDefault(), a.current || n.triggerRef.current?.focus();
				}),
				onPointerDownOutside: R(e.onPointerDownOutside, (e) => {
					let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0, r = t.button === 2 || n;
					a.current = r;
				}, { checkForDefaultPrevented: !1 }),
				onFocusOutside: R(e.onFocusOutside, (e) => e.preventDefault(), { checkForDefaultPrevented: !1 })
			})
		})
	});
}, "PopoverContentModal")), n2 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ py(function(e, t) {
	let n = W(Ty, e.__scopePopover), r = _.useRef(!1), i = _.useRef(!1);
	return /* @__PURE__ */ C.jsx(r2, {
		...e,
		ref: t,
		trapFocus: !1,
		disableOutsidePointerEvents: !1,
		onCloseAutoFocus: (t) => {
			e.onCloseAutoFocus?.(t), t.defaultPrevented || (r.current || n.triggerRef.current?.focus(), t.preventDefault()), r.current = !1, i.current = !1;
		},
		onInteractOutside: (t) => {
			e.onInteractOutside?.(t), t.defaultPrevented || (r.current = !0, t.detail.originalEvent.type === "pointerdown" && (i.current = !0));
			let a = t.target;
			n.triggerRef.current?.contains(a) && t.preventDefault(), t.detail.originalEvent.type === "focusin" && i.current && t.preventDefault();
		}
	});
}, "PopoverContentNonModal")), r2 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ py(function(e, t) {
	let { __scopePopover: n, trapFocus: r, onOpenAutoFocus: i, onCloseAutoFocus: a, disableOutsidePointerEvents: o, onEscapeKeyDown: s, onPointerDownOutside: c, onFocusOutside: l, onInteractOutside: u, "aria-describedby": d, branchNodes: f, branchRegistry: p, ...m } = e, h = W(Ty, n), g = _y(n), [v, y] = _.useState(null), b = I(t, y);
	return hs(v), /* @__PURE__ */ C.jsx(ps, {
		registry: p,
		children: /* @__PURE__ */ C.jsx(ds, {
			asChild: !0,
			loop: !0,
			trapped: r,
			branches: f,
			onMountAutoFocus: i,
			onUnmountAutoFocus: a,
			children: /* @__PURE__ */ C.jsx(So, {
				asChild: !0,
				disableOutsidePointerEvents: o,
				onInteractOutside: u,
				onEscapeKeyDown: s,
				onPointerDownOutside: c,
				onFocusOutside: l,
				onDismiss: () => h.onOpenChange(!1),
				deferPointerDownOutside: !0,
				children: /* @__PURE__ */ C.jsx(b_, {
					"data-state": i2(h.open),
					role: "dialog",
					id: h.contentId,
					"aria-labelledby": h.titlePresent ? h.titleId : void 0,
					"aria-describedby": h.descriptionPresent ? a2(d, h.descriptionId) : d,
					...g,
					...m,
					ref: b,
					style: {
						...m.style,
						"--radix-popover-content-transform-origin": "var(--radix-popper-transform-origin)",
						"--radix-popover-content-available-width": "var(--radix-popper-available-width)",
						"--radix-popover-content-available-height": "var(--radix-popper-available-height)",
						"--radix-popover-trigger-width": "var(--radix-popper-anchor-width)",
						"--radix-popover-trigger-height": "var(--radix-popper-anchor-height)"
					}
				})
			})
		})
	});
}, "PopoverContentImpl"));
function i2(e) {
	return e ? "open" : "closed";
}
function a2(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
py(i2, "getState"), py(a2, "concatAriaDescribedby");
// node_modules/.pnpm/@radix-ui+react-radio-group@1.5.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+r_fa87da6ed70fb59025ed12d4afa624bf/node_modules/@radix-ui/react-radio-group/dist/index.mjs
var o2 = Object.defineProperty, s2 = (e, t) => o2(e, "name", {
	value: t,
	configurable: !0
}), c2 = "Radio", [l2, u2] = /* @__PURE__ */ hn(c2), [d2, f2] = l2(c2);
function p2(e) {
	let { __scopeRadio: t, checked: n = !1, children: r, disabled: i, form: a, name: o, onCheck: s, required: c, value: l = "on", internal_do_not_use_render: u } = e, [d, f] = _.useState(null), [p, m] = _.useState(null), [h, g] = _.useState(null), v = vp(), y = {
		checked: n,
		disabled: i,
		required: c,
		name: o,
		form: a,
		value: l,
		control: d,
		setControl: f,
		userClick: h,
		onUserClick: g,
		isFormControl: d ? !!a || !!d.closest("form") : !v,
		bubbleInput: p,
		setBubbleInput: m,
		onCheck: /* @__PURE__ */ s2(() => s?.(), "onCheck")
	};
	return /* @__PURE__ */ C.jsx(d2, {
		scope: t,
		...y,
		children: b2(u) ? u(y) : r
	});
}
s2(p2, "RadioProvider");
var m2 = "RadioTrigger", h2 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ s2(function({ __scopeRadio: e, onClick: t, ...n }, r) {
	let { checked: i, disabled: a, value: o, setControl: s, onCheck: c, onUserClick: l, isFormControl: u, bubbleInput: d } = f2(m2, e), f = I(r, s);
	return /* @__PURE__ */ C.jsx(L.button, {
		type: "button",
		role: "radio",
		"aria-checked": i,
		"data-state": x2(i),
		"data-disabled": a ? "" : void 0,
		disabled: a,
		value: o,
		...n,
		ref: f,
		onClick: R(t, (e) => {
			let t = e.isPropagationStopped();
			i || (l({ hasConsumerStoppedPropagation: t }), c()), d && u && (t || e.stopPropagation());
		})
	});
}, "RadioTrigger")), g2 = "RadioIndicator", _2 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ s2(function(e, t) {
	let { __scopeRadio: n, forceMount: r, ...i } = e, a = f2(g2, n);
	return /* @__PURE__ */ C.jsx(Tr, {
		present: r || a.checked,
		children: /* @__PURE__ */ C.jsx(L.span, {
			"data-state": x2(a.checked),
			"data-disabled": a.disabled ? "" : void 0,
			...i,
			ref: t
		})
	});
}, "RadioIndicator")), v2 = "RadioBubbleInput", y2 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ s2(function({ __scopeRadio: e, onClick: t, ...n }, r) {
	let { control: i, checked: a, required: o, disabled: s, name: c, value: l, form: u, bubbleInput: d, setBubbleInput: f, userClick: p } = f2(v2, e), m = I(r, f), h = bp(i), g = _.useRef(!1), v = _.useRef(a), y = _.useRef(p), b = _.useRef(null);
	_.useEffect(() => {
		let e = d;
		if (!e) return;
		let t = window.HTMLInputElement.prototype, n = Object.getOwnPropertyDescriptor(t, "checked").set;
		if (!n) return;
		let r = v.current !== a;
		v.current = a;
		let i = p !== null && p !== y.current;
		if (y.current = p, i) b.current = r ? null : p, r && n.call(e, a), e.dispatchEvent(new Event("click", { bubbles: !p.hasConsumerStoppedPropagation }));
		else if (r) {
			let t = b.current;
			b.current = null;
			let r = a && t !== null;
			g.current = !0, n.call(e, a), e.dispatchEvent(new Event("click", { bubbles: !(r && t.hasConsumerStoppedPropagation) })), g.current = !1;
		}
	}, [
		d,
		a,
		p
	]);
	let x = _.useRef(a);
	return /* @__PURE__ */ C.jsx(L.input, {
		type: "radio",
		"aria-hidden": !0,
		defaultChecked: x.current,
		required: o,
		disabled: s,
		name: c,
		value: l,
		form: u,
		...n,
		tabIndex: -1,
		ref: m,
		onClick: R(t, (e) => {
			g.current && e.stopPropagation();
		}),
		style: {
			...n.style,
			...h,
			position: "absolute",
			pointerEvents: "none",
			opacity: 0,
			margin: 0,
			transform: "translateX(-100%)"
		}
	});
}, "RadioBubbleInput"));
function b2(e) {
	return typeof e == "function";
}
function x2(e) {
	return e ? "checked" : "unchecked";
}
s2(b2, "isFunction"), s2(x2, "getState");
var S2 = [
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight"
], C2 = "RadioGroup", [w2, T2] = /* @__PURE__ */ hn(C2, [l1, u2]), E2 = l1(), e4 = u2(), [t4, n4] = w2(C2), r4 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ s2(function(e, t) {
	let { __scopeRadioGroup: n, name: r, form: i, defaultValue: a, value: o, required: s = !1, disabled: c = !1, orientation: l, dir: u, loop: d = !0, onValueChange: f, ...p } = e, m = E2(n), h = na(u), [g, v] = vr({
		prop: o,
		defaultProp: a ?? null,
		onChange: f,
		caller: C2
	}), [y, b] = _.useState(null), x = I(t, b), S = _.useRef(g);
	return _.useEffect(() => {
		let e = i ? y?.ownerDocument.getElementById(i) : y?.closest("form");
		if (e instanceof HTMLFormElement) {
			let t = /* @__PURE__ */ s2(() => v(S.current), "reset");
			return e.addEventListener("reset", t), () => e.removeEventListener("reset", t);
		}
	}, [
		y,
		i,
		v
	]), /* @__PURE__ */ C.jsx(t4, {
		scope: n,
		name: r,
		form: i,
		required: s,
		disabled: c,
		value: g,
		onValueChange: v,
		orientation: l,
		children: /* @__PURE__ */ C.jsx(m1, {
			asChild: !0,
			...m,
			dir: h,
			loop: d,
			children: /* @__PURE__ */ C.jsx(L.div, {
				role: "radiogroup",
				"aria-required": s,
				"aria-orientation": l,
				"data-orientation": l,
				"aria-disabled": c || void 0,
				"data-disabled": c ? "" : void 0,
				dir: h,
				...p,
				ref: x
			})
		})
	});
}, "RadioGroup")), i4 = "RadioGroupItemProvider", a4 = "RadioGroupItemTrigger";
function o4(e) {
	let { __scopeRadioGroup: t, value: n, disabled: r, children: i, internal_do_not_use_render: a } = e, o = n4(i4, t), s = e4(t), c = o.disabled || r;
	return /* @__PURE__ */ C.jsx(p2, {
		...s,
		checked: o.value === n,
		disabled: c,
		required: o.required,
		name: o.name,
		form: o.form,
		value: n,
		onCheck: () => o.onValueChange(n),
		internal_do_not_use_render: a,
		children: i
	});
}
s2(o4, "RadioGroupItemProvider");
var s4 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ s2(function(e, t) {
	let { __scopeRadioGroup: n, ...r } = e, i = E2(n), a = e4(n), { orientation: o } = n4(a4, n), { checked: s, disabled: c } = f2(a4, a.__scopeRadio), l = _.useRef(null), u = I(t, l), d = _.useRef(!1);
	return _.useEffect(() => {
		let e = /* @__PURE__ */ s2((e) => {
			S2.includes(e.key) && (d.current = !0);
		}, "handleKeyDown"), t = /* @__PURE__ */ s2(() => d.current = !1, "handleKeyUp");
		return document.addEventListener("keydown", e), document.addEventListener("keyup", t), () => {
			document.removeEventListener("keydown", e), document.removeEventListener("keyup", t);
		};
	}, []), /* @__PURE__ */ C.jsx(_1, {
		asChild: !0,
		...i,
		focusable: !c,
		active: s,
		children: /* @__PURE__ */ C.jsx(h2, {
			...a,
			"data-orientation": o,
			...r,
			ref: u,
			onKeyDown: R(r.onKeyDown, (e) => {
				e.key === "Enter" && e.preventDefault();
			}),
			onFocus: R(r.onFocus, () => {
				d.current && l.current?.click();
			})
		})
	});
}, "RadioGroupItemTrigger")), c4 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ s2(function(e, t) {
	let { __scopeRadioGroup: n, value: r, disabled: i, ...a } = e;
	return /* @__PURE__ */ C.jsx(o4, {
		__scopeRadioGroup: n,
		value: r,
		disabled: i,
		internal_do_not_use_render: ({ isFormControl: e }) => /* @__PURE__ */ C.jsxs(C.Fragment, { children: [/* @__PURE__ */ C.jsx(s4, {
			...a,
			ref: t,
			__scopeRadioGroup: n
		}), e && /* @__PURE__ */ C.jsx(l4, { __scopeRadioGroup: n })] })
	});
}, "RadioGroupItem")), l4 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ s2(function(e, t) {
	let { __scopeRadioGroup: n, ...r } = e, i = e4(n);
	return /* @__PURE__ */ C.jsx(y2, {
		...i,
		...r,
		ref: t
	});
}, "RadioGroupItemBubbleInput")), u4 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ s2(function(e, t) {
	let { __scopeRadioGroup: n, ...r } = e, i = e4(n);
	return /* @__PURE__ */ C.jsx(_2, {
		...i,
		...r,
		ref: t
	});
}, "RadioGroupIndicator")), 
// node_modules/.pnpm/@radix-ui+react-select@2.5.1_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@_026e770ce8b0160d7aafe2db0a12b82b/node_modules/@radix-ui/react-select/dist/index.mjs
d4 = Object.defineProperty, f4 = (e, t) => d4(e, "name", {
	value: t,
	configurable: !0
}), p4 = {
	ItemAligned: "item-aligned",
	Popper: "popper"
}, m4 = {
	LTR: "ltr",
	RTL: "rtl"
}, h4 = [
	" ",
	"Enter",
	"ArrowUp",
	"ArrowDown"
], g4 = [" ", "Enter"], _4 = "Select", [v4, y4, b4] = /* @__PURE__ */ bn(_4), [x4, S4] = /* @__PURE__ */ hn(_4, [b4, d_]), C4 = d_(), [w4, T4] = x4(_4), [E4, e3] = x4(_4);
function t3(e) {
	let { __scopeSelect: t, children: n, open: r, defaultOpen: i, onOpenChange: a, value: o, defaultValue: s, onValueChange: c, dir: l, name: u, autoComplete: d, disabled: f, required: p, form: m, internal_do_not_use_render: h } = e, g = C4(t), [v, y] = _.useState(null), [b, x] = _.useState(null), [S, w] = _.useState(!1), T = na(l), [E, D] = vr({
		prop: r,
		defaultProp: i ?? !1,
		onChange: a,
		caller: _4
	}), [O, k] = vr({
		prop: o,
		defaultProp: s,
		onChange: c,
		caller: _4
	}), ee = _.useRef(null), A = _.useRef(!1), [j, M] = _.useState(null), te = /* @__PURE__ */ f4((e) => {
		M({
			value: e,
			hasConsumerStoppedPropagation: A.current
		}), k(e);
	}, "handleUserSelect"), ne = _.useRef(O);
	_.useEffect(() => {
		let e = m ? v?.ownerDocument.getElementById(m) : v?.form;
		if (e instanceof HTMLFormElement) {
			let t = /* @__PURE__ */ f4(() => k(ne.current), "reset");
			return e.addEventListener("reset", t), () => e.removeEventListener("reset", t);
		}
	}, [
		m,
		v,
		k
	]);
	let N = !v || !!m || !!v.closest("form"), [re, ie] = _.useState(/* @__PURE__ */ new Set()), ae = di(), oe = Array.from(re).map((e) => e.props.value).join(";"), se = _.useCallback((e) => {
		ie((t) => new Set(t).add(e));
	}, []), ce = _.useCallback((e) => {
		ie((t) => {
			let n = new Set(t);
			return n.delete(e), n;
		});
	}, []), le = {
		required: p,
		trigger: v,
		onTriggerChange: y,
		valueNode: b,
		onValueNodeChange: x,
		valueNodeHasChildren: S,
		onValueNodeHasChildrenChange: w,
		contentId: ae,
		value: O,
		onValueChange: k,
		hasConsumerStoppedPropagationRef: A,
		userSelection: j,
		onUserSelect: te,
		open: E,
		onOpenChange: D,
		dir: T,
		triggerPointerDownPosRef: ee,
		disabled: f,
		name: u,
		autoComplete: d,
		form: m,
		nativeOptions: re,
		nativeSelectKey: oe,
		isFormControl: N
	};
	return /* @__PURE__ */ C.jsx(m_, {
		...g,
		children: /* @__PURE__ */ C.jsx(w4, {
			scope: t,
			...le,
			children: /* @__PURE__ */ C.jsx(v4.Provider, {
				scope: t,
				children: /* @__PURE__ */ C.jsx(E4, {
					scope: t,
					onNativeOptionAdd: se,
					onNativeOptionRemove: ce,
					children: l6(h) ? h(le) : n
				})
			})
		})
	});
}
f4(t3, "SelectProvider");
var n3 = /* @__PURE__ */ f4((e) => {
	let { __scopeSelect: t, children: n, ...r } = e;
	return /* @__PURE__ */ C.jsx(t3, {
		__scopeSelect: t,
		...r,
		internal_do_not_use_render: ({ isFormControl: e }) => /* @__PURE__ */ C.jsxs(C.Fragment, { children: [n, e ? /* @__PURE__ */ C.jsx(c6, { __scopeSelect: t }) : null] })
	});
}, "Select"), r3 = "SelectTrigger", i3 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n, disabled: r = !1, ...i } = e, a = C4(n), o = T4(r3, n), s = o.disabled || r, c = I(t, o.onTriggerChange), l = y4(n), u = _.useRef("touch"), [d, f, p] = d6((e) => {
		let t = l().filter((e) => !e.disabled), n = f6(t, e, t.find((e) => e.value === o.value));
		n !== void 0 && o.onUserSelect(n.value);
	}), m = /* @__PURE__ */ f4((e) => {
		s || (o.onOpenChange(!0), p()), e && (o.triggerPointerDownPosRef.current = {
			x: Math.round(e.pageX),
			y: Math.round(e.pageY)
		});
	}, "handleOpen");
	return /* @__PURE__ */ C.jsx(g_, {
		asChild: !0,
		...a,
		children: /* @__PURE__ */ C.jsx(L.button, {
			type: "button",
			role: "combobox",
			"aria-controls": o.open ? o.contentId : void 0,
			"aria-expanded": o.open,
			"aria-required": o.required,
			"aria-autocomplete": "none",
			dir: o.dir,
			"data-state": o.open ? "open" : "closed",
			disabled: s,
			"data-disabled": s ? "" : void 0,
			"data-placeholder": u6(o.value) ? "" : void 0,
			...i,
			ref: c,
			onClick: R(i.onClick, (e) => {
				e.currentTarget.focus(), u.current !== "mouse" && m(e);
			}),
			onPointerDown: R(i.onPointerDown, (e) => {
				u.current = e.pointerType;
				let t = e.target;
				t.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId), e.button === 0 && e.ctrlKey === !1 && e.pointerType === "mouse" && (m(e), e.preventDefault());
			}),
			onKeyDown: R(i.onKeyDown, (e) => {
				let t = d.current !== "";
				!(e.ctrlKey || e.altKey || e.metaKey) && e.key.length === 1 && (o.hasConsumerStoppedPropagationRef.current = e.isPropagationStopped(), f(e.key)), t && e.key === " " || h4.includes(e.key) && (m(), e.preventDefault());
			})
		})
	});
}, "SelectTrigger")), a3 = "SelectValue", o3 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n, className: r, style: i, children: a, placeholder: o = "", ...s } = e, c = T4(a3, n), { onValueNodeHasChildrenChange: l } = c, u = a !== void 0, d = I(t, c.onValueNodeChange);
	_n(() => {
		l(u);
	}, [l, u]);
	let f = u6(c.value);
	return /* @__PURE__ */ C.jsx(L.span, {
		...s,
		asChild: !f && s.asChild,
		ref: d,
		style: { pointerEvents: "none" },
		children: /* @__PURE__ */ C.jsx(_.Fragment, { children: f ? o : a }, f ? "placeholder" : "value")
	});
}, "SelectValue")), s3 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n, children: r, ...i } = e;
	return /* @__PURE__ */ C.jsx(L.span, {
		"aria-hidden": !0,
		...i,
		ref: t,
		children: r || "▼"
	});
}, "SelectIcon")), [c3, l3] = x4("SelectPortal", { forceMount: void 0 }), u3 = /* @__PURE__ */ f4((e) => {
	let { __scopeSelect: t, forceMount: n, ...r } = e;
	return /* @__PURE__ */ C.jsx(c3, {
		scope: e.__scopeSelect,
		forceMount: n,
		children: /* @__PURE__ */ C.jsx(rc, {
			asChild: !0,
			...r
		})
	});
}, "SelectPortal"), d3 = "SelectContent", f3 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let n = l3(d3, e.__scopeSelect), { forceMount: r = n.forceMount, ...i } = e, a = T4(d3, e.__scopeSelect), [o, s] = _.useState();
	return _n(() => {
		s(new DocumentFragment());
	}, []), /* @__PURE__ */ C.jsx(Tr, {
		present: r || a.open,
		children: ({ present: e }) => e ? /* @__PURE__ */ C.jsx(v3, {
			...i,
			ref: t
		}) : /* @__PURE__ */ C.jsx(p3, {
			...i,
			fragment: o
		})
	});
}, "SelectContent")), p3 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n, children: r, fragment: i } = e;
	return i ? sn.createPortal(/* @__PURE__ */ C.jsx(h3, {
		scope: n,
		children: /* @__PURE__ */ C.jsx(v4.Slot, {
			scope: n,
			children: /* @__PURE__ */ C.jsx("div", {
				ref: t,
				children: r
			})
		})
	}), i) : null;
}, "SelectContentFragment")), m3 = 10, [h3, g3] = x4(d3), _3 = /* @__PURE__ */ Ct("SelectContent.RemoveScroll"), v3 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n } = e, { position: r = p4.ItemAligned, onCloseAutoFocus: i, onEscapeKeyDown: a, onPointerDownOutside: o, side: s, sideOffset: c, align: l, alignOffset: u, arrowPadding: d, collisionBoundary: f, collisionPadding: p, collisionStrategy: m, sticky: h, hideWhenDetached: g, avoidCollisions: v, ...y } = e, b = T4(d3, n), [x, S] = _.useState(null), [w, T] = _.useState(null), E = I(t, S), [D, O] = _.useState(null), [k, ee] = _.useState(null), A = y4(n), [j, M] = _.useState(!1), te = _.useRef(!1), ne = _.useRef(!1), N = _.useRef(!1), re = oc();
	_.useEffect(() => {
		if (x) {
			let e = x.ownerDocument, t = [...re.elements].filter((t) => t.ownerDocument === e), n = _d(/* @__PURE__ */ new Set([x, ...t]), e.body), r = re.subscribe((t) => {
				if (t.ownerDocument === e) return n.keep(t);
			});
			return () => {
				r(), n();
			};
		}
	}, [x, re]), _c();
	let ie = _.useCallback((e) => {
		let [t, ...n] = A().map((e) => e.ref.current), [r] = n.slice(-1), i = document.activeElement;
		for (let n of e) if (n === i || (n?.scrollIntoView({ block: "nearest" }), n === t && w && (w.scrollTop = 0), n === r && w && (w.scrollTop = w.scrollHeight), n?.focus(), document.activeElement !== i)) return;
	}, [A, w]), ae = _.useCallback(() => ie([D, x]), [
		ie,
		D,
		x
	]);
	_.useEffect(() => {
		j && ae();
	}, [j, ae]);
	let { onOpenChange: oe, triggerPointerDownPosRef: se } = b;
	_.useEffect(() => {
		if (x) {
			let e = {
				x: 0,
				y: 0
			}, t = /* @__PURE__ */ f4((t) => {
				e = {
					x: Math.abs(Math.round(t.pageX) - (se.current?.x ?? 0)),
					y: Math.abs(Math.round(t.pageY) - (se.current?.y ?? 0))
				};
			}, "handlePointerMove"), n = /* @__PURE__ */ f4((n) => {
				e.x <= 10 && e.y <= 10 ? n.preventDefault() : n.composedPath().includes(x) || oe(!1), document.removeEventListener("pointermove", t), se.current = null;
			}, "handlePointerUp");
			return se.current !== null && (document.addEventListener("pointermove", t), document.addEventListener("pointerup", n, {
				capture: !0,
				once: !0
			})), () => {
				document.removeEventListener("pointermove", t), document.removeEventListener("pointerup", n, { capture: !0 });
			};
		}
	}, [
		x,
		oe,
		se
	]), _.useEffect(() => {
		let e = /* @__PURE__ */ f4(() => oe(!1), "close");
		return window.addEventListener("blur", e), window.addEventListener("resize", e), () => {
			window.removeEventListener("blur", e), window.removeEventListener("resize", e);
		};
	}, [oe]);
	let [ce, le] = d6((e) => {
		let t = A().filter((e) => !e.disabled), n = f6(t, e, t.find((e) => e.ref.current === document.activeElement));
		n && setTimeout(() => n.ref.current?.focus());
	}), ue = _.useCallback((e, t, n) => {
		let r = !ne.current;
		r && (ne.current = !0);
		let i = !te.current && !n;
		b.value !== void 0 && b.value === t || i ? (O(e), i && (te.current = !0)) : r && O(e);
	}, [b.value]), de = _.useCallback(() => x?.focus(), [x]), fe = _.useCallback((e, t, n) => {
		if (!e) return;
		let r = !N.current;
		r && (N.current = !0);
		let i = !te.current && !n;
		(b.value !== void 0 && b.value === t || i || r) && ee(e);
	}, [b.value]), pe = r === p4.Popper ? b3 : y3, me = pe === b3 ? {
		side: s,
		sideOffset: c,
		align: l,
		alignOffset: u,
		arrowPadding: d,
		collisionBoundary: f,
		collisionPadding: p,
		collisionStrategy: m,
		sticky: h,
		hideWhenDetached: g,
		avoidCollisions: v
	} : {};
	return /* @__PURE__ */ C.jsx(h3, {
		scope: n,
		content: x,
		viewport: w,
		onViewportChange: T,
		itemRefCallback: ue,
		selectedItem: D,
		onItemLeave: de,
		itemTextRefCallback: fe,
		focusSelectedItem: ae,
		selectedItemText: k,
		position: r,
		isPositioned: j,
		searchRef: ce,
		children: /* @__PURE__ */ C.jsx(ac, {
			registry: re,
			children: /* @__PURE__ */ C.jsx(cu, {
				as: _3,
				allowPinchZoom: !0,
				children: /* @__PURE__ */ C.jsx(ds, {
					asChild: !0,
					trapped: b.open,
					onMountAutoFocus: (e) => {
						e.preventDefault();
					},
					onUnmountAutoFocus: R(i, (e) => {
						b.trigger?.focus({ preventScroll: !0 }), e.preventDefault();
					}),
					children: /* @__PURE__ */ C.jsx(So, {
						asChild: !0,
						disableOutsidePointerEvents: !0,
						onEscapeKeyDown: a,
						onPointerDownOutside: o,
						onFocusOutside: (e) => e.preventDefault(),
						onDismiss: () => b.onOpenChange(!1),
						children: /* @__PURE__ */ C.jsx(pe, {
							role: "listbox",
							id: b.contentId,
							"data-state": b.open ? "open" : "closed",
							dir: b.dir,
							onContextMenu: (e) => e.preventDefault(),
							...y,
							...me,
							onPlaced: () => M(!0),
							ref: E,
							style: {
								display: "flex",
								flexDirection: "column",
								outline: "none",
								...y.style
							},
							onKeyDown: R(y.onKeyDown, (e) => {
								let t = e.ctrlKey || e.altKey || e.metaKey;
								if (e.key === "Tab" && e.preventDefault(), !t && e.key.length === 1 && le(e.key), [
									"ArrowUp",
									"ArrowDown",
									"Home",
									"End"
								].includes(e.key)) {
									let t = A().filter((e) => !e.disabled).map((e) => e.ref.current);
									if (["ArrowUp", "End"].includes(e.key) && (t = t.slice().reverse()), ["ArrowUp", "ArrowDown"].includes(e.key)) {
										let n = e.target, r = t.indexOf(n);
										t = t.slice(r + 1);
									}
									setTimeout(() => ie(t)), e.preventDefault();
								}
							})
						})
					})
				})
			})
		})
	});
}, "SelectContentImpl")), y3 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n, onPlaced: r, ...i } = e, a = T4(d3, n), o = g3(d3, n), [s, c] = _.useState(null), [l, u] = _.useState(null), d = I(t, u), f = y4(n), p = _.useRef(!1), m = _.useRef(!0), { viewport: h, selectedItem: g, selectedItemText: v, focusSelectedItem: y } = o, b = _.useCallback(() => {
		if (a.trigger && a.valueNode && s && l && h && g && v) {
			let e = a.trigger.getBoundingClientRect(), t = l.getBoundingClientRect(), n = a.valueNode.getBoundingClientRect(), i = v.getBoundingClientRect();
			if (a.dir !== m4.RTL) {
				let r = i.left - t.left, a = n.left - r, o = e.left - a, c = e.width + o, l = Math.max(c, t.width), u = window.innerWidth - m3, d = dy(a, [m3, Math.max(m3, u - l)]);
				s.style.minWidth = c + "px", s.style.left = d + "px";
			} else {
				let r = t.right - i.right, a = window.innerWidth - n.right - r, o = window.innerWidth - e.right - a, c = e.width + o, l = Math.max(c, t.width), u = window.innerWidth - m3, d = dy(a, [m3, Math.max(m3, u - l)]);
				s.style.minWidth = c + "px", s.style.right = d + "px";
			}
			let o = f(), c = window.innerHeight - m3 * 2, u = h.scrollHeight, d = window.getComputedStyle(l), m = parseInt(d.borderTopWidth, 10), _ = parseInt(d.paddingTop, 10), y = parseInt(d.borderBottomWidth, 10), b = parseInt(d.paddingBottom, 10), x = m + _ + u + b + y, S = Math.min(g.offsetHeight * 5, x), C = window.getComputedStyle(h), w = parseInt(C.paddingTop, 10), T = parseInt(C.paddingBottom, 10), E = e.top + e.height / 2 - m3, D = c - E, O = g.offsetHeight / 2, k = g.offsetTop + O, ee = m + _ + k, A = x - ee;
			if (ee <= E) {
				let e = o.length > 0 && g === o[o.length - 1].ref.current;
				s.style.bottom = "0px";
				let t = l.clientHeight - h.offsetTop - h.offsetHeight, n = ee + Math.max(D, O + (e ? T : 0) + t + y);
				s.style.height = n + "px";
			} else {
				let e = o.length > 0 && g === o[0].ref.current;
				s.style.top = "0px";
				let t = Math.max(E, m + h.offsetTop + (e ? w : 0) + O) + A;
				s.style.height = t + "px", h.scrollTop = ee - E + h.offsetTop;
			}
			s.style.margin = `${m3}px 0`, s.style.minHeight = S + "px", s.style.maxHeight = c + "px", r?.(), requestAnimationFrame(() => p.current = !0);
		}
	}, [
		f,
		a.trigger,
		a.valueNode,
		s,
		l,
		h,
		g,
		v,
		a.dir,
		r
	]);
	_n(() => b(), [b]);
	let [x, S] = _.useState();
	_n(() => {
		l && S(window.getComputedStyle(l).zIndex);
	}, [l]);
	let w = _.useCallback((e) => {
		e && m.current === !0 && (b(), y?.(), m.current = !1);
	}, [b, y]);
	return /* @__PURE__ */ C.jsx(x3, {
		scope: n,
		contentWrapper: s,
		shouldExpandOnScrollRef: p,
		onScrollButtonChange: w,
		children: /* @__PURE__ */ C.jsx("div", {
			ref: c,
			style: {
				display: "flex",
				flexDirection: "column",
				position: "fixed",
				zIndex: x
			},
			children: /* @__PURE__ */ C.jsx(L.div, {
				...i,
				ref: d,
				style: {
					boxSizing: "border-box",
					maxHeight: "100%",
					...i.style
				}
			})
		})
	});
}, "SelectItemAlignedPosition")), b3 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n, align: r = "start", collisionPadding: i = m3, ...a } = e, o = C4(n);
	return /* @__PURE__ */ C.jsx(b_, {
		...o,
		...a,
		ref: t,
		align: r,
		collisionPadding: i,
		style: {
			boxSizing: "border-box",
			...a.style,
			"--radix-select-content-transform-origin": "var(--radix-popper-transform-origin)",
			"--radix-select-content-available-width": "var(--radix-popper-available-width)",
			"--radix-select-content-available-height": "var(--radix-popper-available-height)",
			"--radix-select-trigger-width": "var(--radix-popper-anchor-width)",
			"--radix-select-trigger-height": "var(--radix-popper-anchor-height)"
		}
	});
}, "SelectPopperPosition")), [x3, S3] = x4(d3, {}), C3 = "SelectViewport", w3 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n, nonce: r, ...i } = e, a = g3(C3, n), o = S3(C3, n), s = I(t, a.onViewportChange), c = _.useRef(0);
	return /* @__PURE__ */ C.jsxs(C.Fragment, { children: [/* @__PURE__ */ C.jsx("style", {
		dangerouslySetInnerHTML: { __html: "[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}" },
		nonce: r
	}), /* @__PURE__ */ C.jsx(v4.Slot, {
		scope: n,
		children: /* @__PURE__ */ C.jsx(L.div, {
			"data-radix-select-viewport": "",
			role: "presentation",
			...i,
			ref: s,
			style: {
				position: "relative",
				flex: 1,
				overflowX: "hidden",
				overflowY: "auto",
				...i.style
			},
			onScroll: R(i.onScroll, (e) => {
				let t = e.currentTarget, { contentWrapper: n, shouldExpandOnScrollRef: r } = o;
				if (r?.current && n) {
					let e = Math.abs(c.current - t.scrollTop);
					if (e > 0) {
						let r = window.innerHeight - m3 * 2, i = parseFloat(n.style.minHeight), a = parseFloat(n.style.height), o = Math.max(i, a);
						if (o < r) {
							let i = o + e, a = Math.min(r, i), s = i - a;
							n.style.height = a + "px", n.style.bottom === "0px" && (t.scrollTop = s > 0 ? s : 0, n.style.justifyContent = "flex-end");
						}
					}
				}
				c.current = t.scrollTop;
			})
		})
	})] });
}, "SelectViewport")), [T3, E3] = x4("SelectGroup"), e6 = "SelectItem", [t6, G] = x4(e6), n6 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n, value: r, disabled: i = !1, textValue: a, ...o } = e, s = T4(e6, n), c = i || s.disabled === !0, l = g3(e6, n), u = s.value === r, [d, f] = _.useState(a ?? ""), [p, m] = _.useState(!1), h = I(t, po((e) => l.itemRefCallback?.(e, r, c))), g = di(), v = _.useRef("touch");
	function y(e) {
		s.hasConsumerStoppedPropagationRef.current = e.isPropagationStopped(), s.onUserSelect(r), s.onOpenChange(!1);
	}
	return f4(y, "handleSelect"), /* @__PURE__ */ C.jsx(t6, {
		scope: n,
		value: r,
		disabled: c,
		textId: g,
		isSelected: u,
		onItemTextChange: _.useCallback((e) => {
			f((t) => t || (e?.textContent ?? "").trim());
		}, []),
		children: /* @__PURE__ */ C.jsx(v4.ItemSlot, {
			scope: n,
			value: r,
			disabled: c,
			textValue: d,
			children: /* @__PURE__ */ C.jsx(L.div, {
				role: "option",
				"aria-labelledby": g,
				"data-highlighted": p ? "" : void 0,
				"aria-selected": u && p,
				"data-state": u ? "checked" : "unchecked",
				"aria-disabled": c || void 0,
				"data-disabled": c ? "" : void 0,
				tabIndex: c ? void 0 : -1,
				...o,
				ref: h,
				onFocus: R(o.onFocus, () => m(!0)),
				onBlur: R(o.onBlur, () => m(!1)),
				onClick: R(o.onClick, (e) => {
					c || v.current !== "mouse" && y(e);
				}),
				onPointerUp: R(o.onPointerUp, (e) => {
					c || v.current === "mouse" && y(e);
				}),
				onPointerDown: R(o.onPointerDown, (e) => {
					v.current = e.pointerType;
				}),
				onPointerMove: R(o.onPointerMove, (e) => {
					v.current = e.pointerType, c ? l.onItemLeave?.() : v.current === "mouse" && e.currentTarget.focus({ preventScroll: !0 });
				}),
				onPointerLeave: R(o.onPointerLeave, (e) => {
					e.currentTarget === document.activeElement && l.onItemLeave?.();
				}),
				onKeyDown: R(o.onKeyDown, (e) => {
					c || e.target !== e.currentTarget || (l.searchRef?.current === "" || e.key !== " ") && (g4.includes(e.key) && y(e), e.key === " " && e.preventDefault());
				})
			})
		})
	});
}, "SelectItem")), r6 = "SelectItemText", i6 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n, className: r, style: i, ...a } = e, o = T4(r6, n), s = g3(r6, n), c = G(r6, n), l = e3(r6, n), [u, d] = _.useState(null), f = po((e) => s.itemTextRefCallback?.(e, c.value, c.disabled)), p = I(t, d, c.onItemTextChange, f), m = u?.textContent, h = _.useMemo(() => /* @__PURE__ */ C.jsx("option", {
		value: c.value,
		disabled: c.disabled,
		children: m
	}, c.value), [
		c.disabled,
		c.value,
		m
	]), { onNativeOptionAdd: g, onNativeOptionRemove: v } = l;
	return _n(() => (g(h), () => v(h)), [
		g,
		v,
		h
	]), /* @__PURE__ */ C.jsxs(C.Fragment, { children: [/* @__PURE__ */ C.jsx(L.span, {
		id: c.textId,
		...a,
		ref: p
	}), c.isSelected && o.valueNode && !o.valueNodeHasChildren && !u6(o.value) ? sn.createPortal(a.children, o.valueNode) : null] });
}, "SelectItemText")), a6 = "SelectItemIndicator", o6 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function(e, t) {
	let { __scopeSelect: n, ...r } = e;
	return G(a6, n).isSelected ? /* @__PURE__ */ C.jsx(L.span, {
		"aria-hidden": !0,
		...r,
		ref: t
	}) : null;
}, "SelectItemIndicator")), s6 = "SelectBubbleInput", c6 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ f4(function({ __scopeSelect: e, ...t }, n) {
	let r = T4(s6, e), { value: i, onValueChange: a, required: o, disabled: s, name: c, autoComplete: l, form: u, userSelection: d } = r, { nativeOptions: f, nativeSelectKey: p } = r, m = _.useRef(null), h = I(n, m), g = i ?? "", v = _.useRef(g), y = _.useRef(d), b = _.useRef(!1), x = Array.from(f).some((e) => (e.props.value ?? "") === "");
	return _.useEffect(() => {
		let e = m.current;
		if (!e) return;
		let t = window.HTMLSelectElement.prototype, n = Object.getOwnPropertyDescriptor(t, "value").set, r = d !== null && d !== y.current;
		y.current = d;
		let i = v.current !== g;
		v.current = g;
		let a = r && i;
		if (r && !i && d.value !== g && !d.hasConsumerStoppedPropagation && n) {
			b.current = !0;
			try {
				n.call(e, d.value), e.dispatchEvent(new Event("change", { bubbles: !0 }));
			} finally {
				b.current = !1, n.call(e, g);
			}
			return;
		}
		let o = a && !d.hasConsumerStoppedPropagation;
		if (i && n) {
			let t = new Event("change", { bubbles: o });
			n.call(e, g), e.dispatchEvent(t);
		}
	}, [g, d]), /* @__PURE__ */ C.jsxs(L.select, {
		"aria-hidden": !0,
		required: o,
		tabIndex: -1,
		name: c,
		autoComplete: l,
		disabled: s,
		form: u,
		onChange: (e) => {
			b.current || a(e.target.value);
		},
		...t,
		style: {
			...dn,
			...t.style
		},
		ref: h,
		defaultValue: g,
		children: [u6(i) && !x ? /* @__PURE__ */ C.jsx("option", { value: "" }) : null, Array.from(f)]
	}, p);
}, "SelectBubbleInput"));
function l6(e) {
	return typeof e == "function";
}
function u6(e) {
	return e === "" || e === void 0;
}
function d6(e) {
	let t = po(e), n = _.useRef(""), r = _.useRef(0), i = _.useCallback((e) => {
		let i = n.current + e;
		function a(e) {
			n.current = e, window.clearTimeout(r.current), e !== "" && (r.current = window.setTimeout(() => a(""), 1e3));
		}
		t(i), f4(a, "updateSearch"), a(i);
	}, [t]), a = _.useCallback(() => {
		n.current = "", window.clearTimeout(r.current);
	}, []);
	return _.useEffect(() => () => window.clearTimeout(r.current), []), [
		n,
		i,
		a
	];
}
function f6(e, t, n) {
	let r = t.length > 1 && Array.from(t).every((e) => e === t[0]) ? t[0] : t, i = n ? e.indexOf(n) : -1, a = p6(e, Math.max(i, 0));
	r.length === 1 && (a = a.filter((e) => e !== n));
	let o = a.find((e) => e.textValue.toLowerCase().startsWith(r.toLowerCase()));
	return o === n ? void 0 : o;
}
function p6(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
f4(l6, "isFunction"), f4(u6, "shouldShowPlaceholder"), f4(d6, "useTypeaheadSearch"), f4(f6, "findNextItem"), f4(p6, "wrapArray");
// node_modules/.pnpm/@radix-ui+react-slider@1.7.1_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@_770d644fc80e211212818daca500e3a2/node_modules/@radix-ui/react-slider/dist/index.mjs
var m6 = Object.defineProperty, K = (e, t) => m6(e, "name", {
	value: t,
	configurable: !0
}), h6 = {
	Vertical: "vertical",
	Horizontal: "horizontal"
}, g6 = {
	LTR: "ltr",
	RTL: "rtl"
}, _6 = ["PageUp", "PageDown"], v6 = [
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight"
], y6 = {
	left: [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowLeft"
	],
	right: [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowRight"
	],
	bottom: [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowLeft"
	],
	top: [
		"Home",
		"PageDown",
		"ArrowUp",
		"ArrowLeft"
	]
}, b6 = {
	left: "translateX(-50%)",
	right: "translateX(50%)",
	bottom: "translateY(50%)",
	top: "translateY(-50%)"
}, x6 = "Slider", [S6, C6, w6] = /* @__PURE__ */ bn(x6), [T6, E6] = /* @__PURE__ */ hn(x6, [w6]), [eb, tb] = T6(x6), nb = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ K(function(e, t) {
	let { name: n, min: r = 0, max: i = 100, step: a = 1, orientation: o = h6.Horizontal, disabled: s = !1, minStepsBetweenThumbs: c = 0, preserveThumbOrder: l = !1, defaultValue: u = [r], value: d, onValueChange: f = /* @__PURE__ */ K(() => {}, "onValueChange"), onValueCommit: p = /* @__PURE__ */ K(() => {}, "onValueCommit"), inverted: m = !1, thumbAlignment: h = "edge-proportional", form: g, ...v } = e, y = _.useRef(/* @__PURE__ */ new Set()), b = _.useRef(0), x = _.useRef(null), [S, w] = _.useState(null), [T, E] = _.useState([]), D = _.useCallback((e, t) => {
		E((n) => {
			let r = n[e];
			if (r?.width === t?.width && r?.height === t?.height) return n;
			let i = [...n];
			return i[e] = t, i;
		});
	}, []), [O, k] = _.useState(null), ee = I(t, k), A = _.useRef(!1), [j = [], M] = vr({
		prop: d,
		defaultProp: u,
		onChange: /* @__PURE__ */ K((e) => {
			x.current && [...y.current][b.current]?.focus({
				preventScroll: !0,
				focusVisible: x.current === "keyboard"
			}), f(e), A.current && (A.current = !1, p(e));
		}, "onChange")
	}), te = _.useRef(j), ne = _.useRef(j);
	function N(e, t) {
		ae(e, t);
	}
	function re(e) {
		x.current = "pointer", ae(e, b.current);
	}
	function ie() {
		String(j) !== String(te.current) && p(j);
	}
	function ae(e, t, { commit: n } = { commit: !1 }) {
		let o = Math.max(c8(r), c8(a)), s = dy(l8(Math.round((e - r) / a) * a + r, o), [r, i]), u = d8(c, a);
		function d(e) {
			let n = e[t - 1], a = e[t + 1], o = l ? dy(s, [n === void 0 ? r : u8(n, u), a === void 0 ? i : u8(a, -u)]) : s, c = bb(e, o, t);
			return o8(c, u) ? {
				nextValues: c,
				changedIndex: l ? t : dy(t, [c.indexOf(o), c.lastIndexOf(o)]),
				hasChanged: String(c) !== String(e)
			} : null;
		}
		K(d, "getNextValues");
		let f = d(j);
		f?.hasChanged && (w(f.nextValues), A.current = n), M((e = []) => {
			let t = d(e);
			return t ? (b.current = t.changedIndex, t.hasChanged ? t.nextValues : e) : e;
		});
	}
	return _.useEffect(() => {
		let e = g ? O?.ownerDocument.getElementById(g) : O?.closest("form");
		if (e instanceof HTMLFormElement) {
			let t = /* @__PURE__ */ K(() => {
				x.current = null, M(ne.current);
			}, "reset");
			return e.addEventListener("reset", t), () => e.removeEventListener("reset", t);
		}
	}, [
		O,
		g,
		M
	]), K(N, "handleSlideStart"), K(re, "handleSlideMove"), K(ie, "handleSlideEnd"), K(ae, "updateValues"), /* @__PURE__ */ C.jsx(eb, {
		scope: e.__scopeSlider,
		name: n,
		disabled: s,
		min: r,
		max: i,
		valueIndexToChangeRef: b,
		thumbs: y.current,
		values: j,
		orientation: o,
		thumbAlignment: h,
		thumbSizes: T,
		onThumbSizeChange: D,
		form: g,
		userRequestedValues: S,
		children: /* @__PURE__ */ C.jsx(S6.Provider, {
			scope: e.__scopeSlider,
			children: /* @__PURE__ */ C.jsx(S6.Slot, {
				scope: e.__scopeSlider,
				children: /* @__PURE__ */ C.jsx(ab, {
					"aria-disabled": s || void 0,
					"data-disabled": s ? "" : void 0,
					...v,
					ref: ee,
					onPointerDown: R(v.onPointerDown, () => {
						s || (te.current = j, x.current = "pointer");
					}),
					orientation: o,
					min: r,
					max: i,
					inverted: m,
					thumbAlignment: h,
					onSlideStart: s ? void 0 : N,
					onSlideMove: s ? void 0 : re,
					onSlideEnd: s ? void 0 : ie,
					onHomeKeyDown: () => {
						s || (x.current = "keyboard", ae(r, b.current, { commit: !0 }));
					},
					onEndKeyDown: () => {
						s || (x.current = "keyboard", ae(i, b.current, { commit: !0 }));
					},
					onStepKeyDown: ({ event: e, direction: t }) => {
						if (!s) {
							x.current = "keyboard";
							let n = _6.includes(e.key) || e.shiftKey && v6.includes(e.key) ? 10 : 1, i = b.current;
							ae(p8(j[i], {
								min: r,
								step: a,
								direction: t,
								multiplier: n
							}), i, { commit: !0 });
						}
					}
				})
			})
		})
	});
}, "Slider")), [rb, ib] = T6(x6, {
	startEdge: "left",
	endEdge: "right",
	size: "width",
	direction: 1
}), ab = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ K(function(e, t) {
	let { orientation: n, dir: r, min: i, max: a, inverted: o, thumbAlignment: s, onSlideStart: c, onSlideMove: l, onSlideEnd: u, onStepKeyDown: d, ...f } = e, p = tb(x6, e.__scopeSlider), m = C6(e.__scopeSlider), h = _.useRef(null), g = I(t, h), v = _.useRef(void 0), y = _.useRef(null), b = _.useRef(0), x = na(r), S = n === h6.Horizontal, [w, T] = S ? ["left", "right"] : ["bottom", "top"], E = S && x === g6.RTL ? o : !o, D = E ? w : T, O = E ? T : w, k = b6[s === "center" ? D : w];
	function ee(e) {
		return S ? e.clientX : e.clientY;
	}
	function A(e) {
		return (S ? e?.offsetWidth : e?.offsetHeight) ?? 0;
	}
	function j() {
		if (!v.current) {
			let e = h.current.getBoundingClientRect(), t = {
				left: e.left,
				right: e.left + e.width,
				top: e.top,
				bottom: e.top + e.height
			};
			v.current = {
				startPosition: t[D],
				endPosition: t[O]
			};
		}
		return v.current;
	}
	function M(e, t) {
		let n = wb(j(), A(t), s), r = e - b.current;
		return s8(n.pointer, [i, a])(r);
	}
	return K(ee, "getPointerPosition"), K(A, "getThumbSize"), K(j, "getSlideBounds"), K(M, "getValueFromPointer"), /* @__PURE__ */ C.jsx(rb, {
		scope: e.__scopeSlider,
		startEdge: D,
		endEdge: O,
		direction: E ? 1 : -1,
		size: S ? "width" : "height",
		children: /* @__PURE__ */ C.jsx(ob, {
			dir: S ? x : r,
			"data-orientation": n,
			...f,
			ref: g,
			style: {
				touchAction: p.disabled ? void 0 : "none",
				...f.style,
				"--radix-slider-thumb-transform": k
			},
			onThumbPointerDown: (e, t) => {
				let n = m().findIndex((e) => e.ref.current === t);
				y.current = t, b.current = Tb(ee(e), p.values[n], {
					slideBounds: j(),
					thumbSize: A(t),
					min: i,
					max: a,
					thumbAlignment: s
				});
			},
			onSlideStart: (e) => {
				let t = ee(e), n = m().map((e) => e.ref.current), r = Eb(t, p.values, {
					slideBounds: j(),
					thumbSizes: n.map(A),
					min: i,
					max: a,
					thumbAlignment: s
				});
				y.current = n[r] ?? null, b.current = 0;
				let o = M(t, y.current);
				c?.(o, r);
			},
			onSlideMove: (e) => {
				let t = M(ee(e), y.current);
				l?.(t);
			},
			onSlideEnd: () => {
				v.current = void 0, y.current = null, b.current = 0, u?.();
			},
			onStepKeyDown: (e) => {
				let t = y6[D].includes(e.key);
				d?.({
					event: e,
					direction: t ? -1 : 1
				});
			}
		})
	});
}, "SliderOrientation")), ob = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ K(function(e, t) {
	let { __scopeSlider: n, onThumbPointerDown: r, onSlideStart: i, onSlideMove: a, onSlideEnd: o, onHomeKeyDown: s, onEndKeyDown: c, onStepKeyDown: l, ...u } = e, d = tb(x6, n), f = _.useRef(!1);
	return /* @__PURE__ */ C.jsx(L.span, {
		...u,
		ref: t,
		onKeyDown: R(e.onKeyDown, (e) => {
			e.key === "Home" ? (s(e), e.preventDefault()) : e.key === "End" ? (c(e), e.preventDefault()) : _6.concat(v6).includes(e.key) && (l(e), e.preventDefault());
		}),
		onPointerDown: R(e.onPointerDown, (e) => {
			let t = e.target;
			t.setPointerCapture(e.pointerId), f.current = !0, e.preventDefault();
			let n = Cb(d.thumbs, t);
			n ? (r(e, n), n.focus({
				preventScroll: !0,
				focusVisible: !1
			})) : i(e);
		}),
		onPointerMove: R(e.onPointerMove, (e) => {
			e.target.hasPointerCapture(e.pointerId) && a(e);
		}),
		onPointerUp: R(e.onPointerUp, (e) => {
			let t = e.target;
			t.hasPointerCapture(e.pointerId) && (t.releasePointerCapture(e.pointerId), o(e), f.current = !1);
		}),
		onLostPointerCapture: R(e.onLostPointerCapture, (e) => {
			f.current && o(e), f.current = !1;
		})
	});
}, "SliderImpl")), sb = "SliderTrack", cb = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ K(function(e, t) {
	let { __scopeSlider: n, ...r } = e, i = tb(sb, n);
	return /* @__PURE__ */ C.jsx(L.span, {
		"data-disabled": i.disabled ? "" : void 0,
		"data-orientation": i.orientation,
		...r,
		ref: t
	});
}, "SliderTrack")), lb = "SliderRange", ub = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ K(function(e, t) {
	let { __scopeSlider: n, origin: r, ...i } = e, a = tb(lb, n), o = ib(lb, n), s = I(t, _.useRef(null)), c = a.values.length, l = a.values.map((e, t) => {
		let n = xb(e, a.min, a.max), r = a.thumbSizes[t]?.[o.size];
		return {
			percent: n,
			offset: a.thumbAlignment === "edge" && r ? t8(r, n) : 0
		};
	});
	return c < 2 && l.push({
		percent: xb(r ?? a.min, a.min, a.max),
		offset: 0
	}), /* @__PURE__ */ C.jsx(L.span, {
		"data-orientation": a.orientation,
		"data-disabled": a.disabled ? "" : void 0,
		...i,
		ref: s,
		style: {
			...e.style,
			[o.startEdge]: n8(l),
			[o.endEdge]: r8(l)
		}
	});
}, "SliderRange")), [db, fb] = T6("SliderThumb"), pb = "SliderThumbProvider";
function mb(e) {
	let { __scopeSlider: t, name: n, children: r, internal_do_not_use_render: i } = e, a = tb(pb, t), o = C6(t), [s, c] = _.useState(null), l = _.useMemo(() => s ? o().findIndex((e) => e.ref.current === s) : -1, [o, s]), u = bp(s), d = !s || !!a.form || !!s.closest("form"), f = a.values[l], p = n ?? (a.name ? a.name + (a.values.length > 1 ? "[]" : "") : void 0), m = f === void 0 ? 0 : xb(f, a.min, a.max);
	_.useEffect(() => {
		if (s) return a.thumbs.add(s), () => {
			a.thumbs.delete(s);
		};
	}, [s, a.thumbs]);
	let { thumbAlignment: h, onThumbSizeChange: g } = a;
	_n(() => {
		if (l !== -1 && h === "edge") return g(l, u), () => {
			g(l, void 0);
		};
	}, [
		l,
		u,
		h,
		g
	]);
	let v = {
		value: f,
		name: p,
		form: a.form,
		isFormControl: d,
		index: l,
		thumb: s,
		onThumbChange: c,
		percent: m,
		size: u
	};
	return /* @__PURE__ */ C.jsx(db, {
		scope: t,
		...v,
		children: m8(i) ? i(v) : r
	});
}
K(mb, "SliderThumbProvider");
var hb = "SliderThumbTrigger", gb = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ K(function(e, t) {
	let { __scopeSlider: n, ...r } = e, i = tb(hb, n), a = ib(hb, n), { index: o, value: s, percent: c, size: l, onThumbChange: u } = fb(hb, n), d = I(t, u), f = Sb(o, i.values.length), p = l?.[a.size], m = p && i.thumbAlignment !== "center" ? e8(p, c, a.direction) : 0;
	return /* @__PURE__ */ C.jsx("span", {
		style: {
			transform: "var(--radix-slider-thumb-transform)",
			position: "absolute",
			[a.startEdge]: `calc(${c}% + ${m}px)`
		},
		children: /* @__PURE__ */ C.jsx(S6.ItemSlot, {
			scope: n,
			children: /* @__PURE__ */ C.jsx(L.span, {
				role: "slider",
				"aria-label": e["aria-label"] || f,
				"aria-valuemin": i.min,
				"aria-valuenow": s,
				"aria-valuemax": i.max,
				"aria-orientation": i.orientation,
				"data-orientation": i.orientation,
				"data-disabled": i.disabled ? "" : void 0,
				tabIndex: i.disabled ? void 0 : 0,
				...r,
				ref: d,
				style: s === void 0 ? { display: "none" } : e.style,
				onFocus: R(e.onFocus, () => {
					i.valueIndexToChangeRef.current = o;
				})
			})
		})
	});
}, "SliderThumbTrigger")), _b = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ K(function(e, t) {
	let { __scopeSlider: n, name: r, ...i } = e;
	return /* @__PURE__ */ C.jsx(mb, {
		__scopeSlider: n,
		name: r,
		internal_do_not_use_render: ({ index: e, isFormControl: r }) => /* @__PURE__ */ C.jsxs(C.Fragment, { children: [/* @__PURE__ */ C.jsx(gb, {
			...i,
			ref: t,
			__scopeSlider: n
		}), r ? /* @__PURE__ */ C.jsx(yb, { __scopeSlider: n }, e) : null] })
	});
}, "SliderThumb")), vb = "SliderBubbleInput", yb = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ K(function({ __scopeSlider: e, onInput: t, ...n }, r) {
	let { index: i, value: a, name: o, form: s } = fb(vb, e), { userRequestedValues: c } = tb(vb, e), l = _.useRef(null), u = I(l, r), d = _.useRef(!1), f = _.useRef(a), p = _.useRef(c), m = _.useRef(c);
	return _.useEffect(() => {
		let e = l.current;
		if (!e) return;
		let t = window.HTMLInputElement.prototype, n = Object.getOwnPropertyDescriptor(t, "value").set, r = f.current, o = r !== a;
		f.current = a;
		let s = c !== m.current;
		if (m.current = c, o && n) {
			let t = c !== p.current;
			p.current = c;
			let o = c?.[i];
			d.current = !(t && (s && o !== r || o === a));
			let l = new Event("input", { bubbles: !0 });
			n.call(e, a), e.dispatchEvent(l), d.current = !1;
		}
	}, [
		i,
		a,
		c
	]), /* @__PURE__ */ C.jsx(L.input, {
		style: { display: "none" },
		name: o,
		form: s,
		...n,
		ref: u,
		defaultValue: a,
		onInput: R(t, (e) => {
			d.current && e.stopPropagation();
		})
	});
}, "SliderBubbleInput"));
function bb(e = [], t, n) {
	let r = [...e];
	return r[n] = t, r.sort((e, t) => e - t);
}
function xb(e, t, n) {
	return dy(100 / (n - t) * (e - t), [0, 100]);
}
function Sb(e, t) {
	if (t > 2) return `Value ${e + 1} of ${t}`;
	if (t === 2) return ["Minimum", "Maximum"][e];
}
function Cb(e, t) {
	return [...e].find((e) => e.contains(t));
}
function wb({ startPosition: e, endPosition: t }, n, r) {
	let i = Math.sign(t - e), a = [e, t], o = [e + n / 2 * i, t - n / 2 * i];
	switch (r) {
		case "edge": return {
			visual: o,
			pointer: o
		};
		case "edge-proportional": return {
			visual: o,
			pointer: a
		};
		default: return {
			visual: a,
			pointer: a
		};
	}
}
function Tb(e, t, { slideBounds: n, thumbSize: r, min: i, max: a, thumbAlignment: o }) {
	if (t === void 0 || o === "edge-proportional") return 0;
	let s = wb(n, r, o);
	return e - s8([i, a], s.pointer)(dy(t, [i, a]));
}
function Eb(e, t, { slideBounds: n, thumbSizes: r, min: i, max: a, thumbAlignment: o }) {
	if (t.length === 0) return -1;
	if (t.length === 1) return 0;
	let s = t.map((s, c) => {
		let l = r[c] ?? 0, u = wb(n, l, o), d = s8(u.pointer, [i, a])(e), f = s8([i, a], u.visual)(s), p = t[c - 1] ?? -1e400, m = t[c + 1] ?? 1e400;
		return {
			index: c,
			distance: o === "edge-proportional" ? Math.abs(d - s) : Math.abs(e - f) - l / 2,
			canReachPointer: d >= p && d <= m
		};
	}), c = s.filter((e) => e.canReachPointer);
	return (c.length > 0 ? c : s).reduce((e, t) => t.distance < e.distance ? t : e).index;
}
function e8(e, t, n) {
	let r = e / 2;
	return (r - s8([0, 50], [0, r])(t) * n) * n;
}
function t8(e, t) {
	return e / 2 * (50 - t) / 50;
}
function n8(e) {
	return e.every((e) => e.offset === 0) ? Math.min(...e.map((e) => e.percent)) + "%" : `min(${e.map(i8).join(", ")})`;
}
function r8(e) {
	return e.every((e) => e.offset === 0) ? 100 - Math.max(...e.map((e) => e.percent)) + "%" : `calc(100% - max(${e.map(i8).join(", ")}))`;
}
function i8(e) {
	return e.offset ? `${e.percent}% + ${e.offset}px` : e.percent + "%";
}
function a8(e) {
	return e.slice(0, -1).map((t, n) => e[n + 1] - t);
}
function o8(e, t) {
	if (t > 0) {
		let n = a8(e);
		return Math.min(...n) >= t - Math.max(...e.map(Math.abs), t) * 2 ** -52 * 4;
	}
	return !0;
}
function s8(e, t) {
	return (n) => {
		if (e[0] === e[1] || t[0] === t[1]) return t[0];
		let r = (t[1] - t[0]) / (e[1] - e[0]);
		return t[0] + r * (n - e[0]);
	};
}
function c8(e) {
	if (!Number.isFinite(e)) return 0;
	let t = e.toString();
	if (t.includes("e")) {
		let [e, n] = t.split("e"), r = e.split(".")[1] || "", i = Number(n);
		return Math.max(0, r.length - i);
	}
	let n = t.split(".")[1];
	return n ? n.length : 0;
}
function l8(e, t) {
	let n = 10 ** t, r = e * n;
	return Number.isFinite(r) ? Math.round(r) / n : e;
}
function u8(e, t) {
	let n = Math.max(c8(e), c8(t));
	return f8(e + t, n, Math.abs(e) + Math.abs(t));
}
function d8(e, t) {
	let n = c8(e) + c8(t);
	return f8(e * t, n, Math.abs(e * t));
}
function f8(e, t, n) {
	return n * 10 ** t >= 1e15 ? e : l8(e, t);
}
function p8(e, { min: t, step: n, direction: r, multiplier: i }) {
	let a = Math.max(c8(t), c8(n)), o = (e - t) / n, s = Math.round(o), c = l8(s * n + t, a) === l8(e, a), l;
	return l = c ? s + i * r : r > 0 ? Math.ceil(o) : Math.floor(o), l8(l * n + t, a);
}
function m8(e) {
	return typeof e == "function";
}
K(bb, "getNextSortedValues"), K(xb, "convertValueToPercentage"), K(Sb, "getLabel"), K(Cb, "getThumbContainingTarget"), K(wb, "getThumbTravel"), K(Tb, "getGrabOffset"), K(Eb, "getClosestThumbIndex"), K(e8, "getThumbInBoundsOffset"), K(t8, "getThumbCenterOffset"), K(n8, "getRangeStartEdgePosition"), K(r8, "getRangeEndEdgePosition"), K(i8, "getRangeEndPosition"), K(a8, "getStepsBetweenValues"), K(o8, "hasMinStepsBetweenValues"), K(s8, "linearScale"), K(c8, "getDecimalCount"), K(l8, "roundValue"), K(u8, "addValues"), K(d8, "multiplyValues"), K(f8, "roundToOperandPrecision"), K(p8, "getNextStepValue"), K(m8, "isFunction");
// node_modules/.pnpm/@radix-ui+react-toggle@1.2.5_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react@_059f9882ea33ef5b220848b838d79ae3/node_modules/@radix-ui/react-toggle/dist/index.mjs
var h8 = Object.defineProperty, g8 = "Toggle", _8 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ((e, t) => h8(e, "name", {
	value: t,
	configurable: !0
}))(function(e, t) {
	let { pressed: n, defaultPressed: r, onPressedChange: i, ...a } = e, [o, s] = vr({
		prop: n,
		onChange: i,
		defaultProp: r ?? !1,
		caller: g8
	});
	return /* @__PURE__ */ C.jsx(L.button, {
		type: "button",
		"aria-pressed": o,
		"data-state": o ? "on" : "off",
		"data-disabled": e.disabled ? "" : void 0,
		...a,
		ref: t,
		onClick: R(e.onClick, () => {
			e.disabled || s(!o);
		})
	});
}, "Toggle")), 
// node_modules/.pnpm/@radix-ui+react-toggle-group@1.2.6_@types+react-dom@19.3.0_@types+react@19.3.4__@types+_95c43b7798c4a7998e00ad450f1bc109/node_modules/@radix-ui/react-toggle-group/dist/index.mjs
v8 = Object.defineProperty, y8 = (e, t) => v8(e, "name", {
	value: t,
	configurable: !0
}), b8 = "ToggleGroup", x8 = {
	Single: "single",
	Multiple: "multiple"
}, [S8, C8] = /* @__PURE__ */ hn(b8, [l1]), w8 = l1(), T8 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ y8(function(e, t) {
	let { type: n, ...r } = e;
	if (n === x8.Single) return /* @__PURE__ */ C.jsx(tx, {
		role: "radiogroup",
		...r,
		ref: t
	});
	if (n === x8.Multiple) return /* @__PURE__ */ C.jsx(nx, {
		role: "toolbar",
		...r,
		ref: t
	});
	throw Error(`Missing prop \`type\` expected on \`${b8}\``);
}, "ToggleGroup")), [E8, ex] = S8(b8), tx = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ y8(function(e, t) {
	let { value: n, defaultValue: r, onValueChange: i = /* @__PURE__ */ y8(() => {}, "onValueChange"), ...a } = e, [o, s] = vr({
		prop: n,
		defaultProp: r ?? "",
		onChange: i,
		caller: b8
	});
	return /* @__PURE__ */ C.jsx(E8, {
		scope: e.__scopeToggleGroup,
		type: x8.Single,
		value: _.useMemo(() => o ? [o] : [], [o]),
		onItemActivate: s,
		onItemDeactivate: _.useCallback(() => s(""), [s]),
		children: /* @__PURE__ */ C.jsx(ax, {
			...a,
			ref: t
		})
	});
}, "ToggleGroupImplSingle")), nx = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ y8(function(e, t) {
	let { value: n, defaultValue: r, onValueChange: i = /* @__PURE__ */ y8(() => {}, "onValueChange"), ...a } = e, [o, s] = vr({
		prop: n,
		defaultProp: r ?? [],
		onChange: i,
		caller: b8
	}), c = _.useCallback((e) => s((t = []) => [...t, e]), [s]), l = _.useCallback((e) => s((t = []) => t.filter((t) => t !== e)), [s]);
	return /* @__PURE__ */ C.jsx(E8, {
		scope: e.__scopeToggleGroup,
		type: x8.Multiple,
		value: o,
		onItemActivate: c,
		onItemDeactivate: l,
		children: /* @__PURE__ */ C.jsx(ax, {
			...a,
			ref: t
		})
	});
}, "ToggleGroupImplMultiple")), [rx, ix] = S8(b8), ax = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ y8(function(e, t) {
	let { __scopeToggleGroup: n, disabled: r = !1, rovingFocus: i = !0, orientation: a, dir: o, loop: s = !0, ...c } = e, l = w8(n), u = na(o), d = {
		dir: u,
		...c
	};
	return /* @__PURE__ */ C.jsx(rx, {
		scope: n,
		rovingFocus: i,
		disabled: r,
		children: i ? /* @__PURE__ */ C.jsx(m1, {
			asChild: !0,
			...l,
			orientation: a,
			dir: u,
			loop: s,
			children: /* @__PURE__ */ C.jsx(L.div, {
				...d,
				ref: t
			})
		}) : /* @__PURE__ */ C.jsx(L.div, {
			...d,
			ref: t
		})
	});
}, "ToggleGroupImpl")), ox = "ToggleGroupItem", sx = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ y8(function(e, t) {
	let n = ex(ox, e.__scopeToggleGroup), r = ix(ox, e.__scopeToggleGroup), i = w8(e.__scopeToggleGroup), a = n.value.includes(e.value), o = r.disabled || e.disabled, s = {
		...e,
		pressed: a,
		disabled: o
	}, c = _.useRef(null);
	return r.rovingFocus ? /* @__PURE__ */ C.jsx(_1, {
		asChild: !0,
		...i,
		focusable: !o,
		active: a,
		ref: c,
		children: /* @__PURE__ */ C.jsx(cx, {
			...s,
			ref: t
		})
	}) : /* @__PURE__ */ C.jsx(cx, {
		...s,
		ref: t
	});
}, "ToggleGroupItem")), cx = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ y8(function(e, t) {
	let { __scopeToggleGroup: n, value: r, ...i } = e, a = ex(ox, n), o = {
		role: "radio",
		"aria-checked": e.pressed,
		"aria-pressed": void 0
	}, s = a.type === x8.Single ? o : void 0;
	return /* @__PURE__ */ C.jsx(_8, {
		...s,
		...i,
		ref: t,
		onPressedChange: (e) => {
			e ? a.onItemActivate(r) : a.onItemDeactivate(r);
		}
	});
}, "ToggleGroupItemImpl")), 
// node_modules/.pnpm/@radix-ui+react-tooltip@1.5.1_@types+react-dom@19.3.0_@types+react@19.3.4__@types+react_da7302aa49621ae81d891cd54ec6c970/node_modules/@radix-ui/react-tooltip/dist/index.mjs
lx = Object.defineProperty, ux = (e, t) => lx(e, "name", {
	value: t,
	configurable: !0
}), [dx, fx] = /* @__PURE__ */ hn("Tooltip", [d_]), px = d_(), mx = 700, hx = "tooltip.open", [gx, _x] = dx("TooltipProvider"), vx = /* @__PURE__ */ ux((e) => {
	let { __scopeTooltip: t, delayDuration: n = mx, skipDelayDuration: r = 300, disableHoverableContent: i = !1, children: a } = e, o = _.useRef(!0), s = _.useRef(!1), c = _.useRef(0);
	return _.useEffect(() => {
		let e = c.current;
		return () => window.clearTimeout(e);
	}, []), /* @__PURE__ */ C.jsx(gx, {
		scope: t,
		isOpenDelayedRef: o,
		delayDuration: n,
		onOpen: _.useCallback(() => {
			r <= 0 || (window.clearTimeout(c.current), o.current = !1);
		}, [r]),
		onClose: _.useCallback(() => {
			r <= 0 || (window.clearTimeout(c.current), c.current = window.setTimeout(() => o.current = !0, r));
		}, [r]),
		isPointerInTransitRef: s,
		onPointerInTransitChange: _.useCallback((e) => {
			s.current = e;
		}, []),
		disableHoverableContent: i,
		children: a
	});
}, "TooltipProvider"), yx = "Tooltip", [bx, xx] = dx(yx), Sx = /* @__PURE__ */ ux((e) => {
	let { __scopeTooltip: t, children: n, open: r, defaultOpen: i, onOpenChange: a, disableHoverableContent: o, delayDuration: s } = e, c = _x(yx, e.__scopeTooltip), l = px(t), u = _.useRef(null), [d] = _.useState(() => /* @__PURE__ */ new Set()), f = _.useCallback((e) => {
		u.current = e;
		for (let t of d) t(e);
	}, [d]), p = _.useCallback((e) => (d.add(e), () => {
		d.delete(e);
	}), [d]), [m, h] = _.useState(void 0), g = di(), v = _.useRef(0), y = o ?? c.disableHoverableContent, b = s ?? c.delayDuration, x = _.useRef(!1), [S, w] = vr({
		prop: r,
		defaultProp: i ?? !1,
		onChange: /* @__PURE__ */ ux((e) => {
			e ? (c.onOpen(), document.dispatchEvent(new CustomEvent(hx))) : c.onClose(), a?.(e);
		}, "onChange"),
		caller: yx
	}), T = _.useMemo(() => S ? x.current ? "delayed-open" : "instant-open" : "closed", [S]), E = _.useCallback(() => {
		window.clearTimeout(v.current), v.current = 0, x.current = !1, w(!0);
	}, [w]), D = _.useCallback(() => {
		window.clearTimeout(v.current), v.current = 0, w(!1);
	}, [w]), O = _.useCallback(() => {
		window.clearTimeout(v.current), v.current = window.setTimeout(() => {
			x.current = !0, w(!0), v.current = 0;
		}, b);
	}, [b, w]);
	_.useEffect(() => () => {
		v.current &&= (window.clearTimeout(v.current), 0);
	}, []);
	let k = m ?? g;
	return /* @__PURE__ */ C.jsx(m_, {
		...l,
		children: /* @__PURE__ */ C.jsx(bx, {
			scope: t,
			contentId: k,
			setContentId: h,
			open: S,
			stateAttribute: T,
			triggerRef: u,
			onTriggerChange: f,
			subscribeToTriggerChange: p,
			onTriggerEnter: _.useCallback(() => {
				c.isOpenDelayedRef.current ? O() : E();
			}, [
				c.isOpenDelayedRef,
				O,
				E
			]),
			onTriggerLeave: _.useCallback(() => {
				y ? D() : (window.clearTimeout(v.current), v.current = 0);
			}, [D, y]),
			onOpen: E,
			onClose: D,
			disableHoverableContent: y,
			children: n
		})
	});
}, "Tooltip"), Cx = "TooltipTrigger", wx = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ux(function(e, t) {
	let { __scopeTooltip: n, "aria-describedby": r, ...i } = e, a = xx(Cx, n), o = _x(Cx, n), s = px(n), c = a.onTriggerChange, l = I(t, _.useCallback((e) => {
		e && c(e);
	}, [c])), u = _.useRef(!1), d = _.useRef(!1), f = _.useCallback(() => u.current = !1, []);
	return _.useEffect(() => () => document.removeEventListener("pointerup", f), [f]), /* @__PURE__ */ C.jsx(g_, {
		asChild: !0,
		...s,
		children: /* @__PURE__ */ C.jsx(L.button, {
			"aria-describedby": a.open ? m5(r, a.contentId) : r,
			"data-state": a.stateAttribute,
			...i,
			ref: l,
			onPointerMove: R(e.onPointerMove, (e) => {
				e.pointerType !== "touch" && !d.current && !o.isPointerInTransitRef.current && (a.onTriggerEnter(), d.current = !0);
			}),
			onPointerLeave: R(e.onPointerLeave, () => {
				a.onTriggerLeave(), d.current = !1;
			}),
			onPointerDown: R(e.onPointerDown, () => {
				a.open && a.onClose(), u.current = !0, document.addEventListener("pointerup", f, { once: !0 });
			}),
			onFocus: R(e.onFocus, () => {
				u.current || a.onOpen();
			}),
			onBlur: R(e.onBlur, a.onClose),
			onClick: R(e.onClick, a.onClose)
		})
	});
}, "TooltipTrigger")), Tx = "TooltipPortal", [Ex, e5] = dx(Tx, { forceMount: void 0 }), t5 = /* @__PURE__ */ ux((e) => {
	let { __scopeTooltip: t, forceMount: n, children: r, container: i } = e, a = xx(Tx, t);
	return /* @__PURE__ */ C.jsx(Ex, {
		scope: t,
		forceMount: n,
		children: /* @__PURE__ */ C.jsx(Tr, {
			present: n || a.open,
			children: /* @__PURE__ */ C.jsx(rc, {
				asChild: !0,
				container: i,
				children: r
			})
		})
	});
}, "TooltipPortal"), n5 = "TooltipContent", r5 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ux(function(e, t) {
	let n = e5(n5, e.__scopeTooltip), { forceMount: r = n.forceMount, side: i = "top", ...a } = e, o = xx(n5, e.__scopeTooltip);
	return /* @__PURE__ */ C.jsx(Tr, {
		present: r || o.open,
		children: o.disableHoverableContent ? /* @__PURE__ */ C.jsx(o5, {
			side: i,
			...a,
			ref: t
		}) : /* @__PURE__ */ C.jsx(i5, {
			side: i,
			...a,
			ref: t
		})
	});
}, "TooltipContent")), i5 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ux(function(e, t) {
	let n = xx(n5, e.__scopeTooltip), r = _x(n5, e.__scopeTooltip), i = _.useRef(null), a = I(t, i), [o, s] = _.useState(null), { triggerRef: c, subscribeToTriggerChange: l, onClose: u } = n, d = i.current, [f, p] = _.useState(null);
	_n(() => (p(c.current), l(p)), [c, l]);
	let { onPointerInTransitChange: m } = r, h = _.useCallback(() => {
		s(null), m(!1);
	}, [m]), g = _.useCallback((e, t) => {
		let n = e.currentTarget, r = {
			x: e.clientX,
			y: e.clientY
		}, i = l5(r, c5(r, n.getBoundingClientRect())), a = u5(t.getBoundingClientRect()), o = f5([...i, ...a]);
		s(o), m(!0);
	}, [m]);
	return _.useEffect(() => () => h(), [h]), _.useEffect(() => {
		if (f && d) {
			let e = /* @__PURE__ */ ux((e) => g(e, d), "handleTriggerLeave"), t = /* @__PURE__ */ ux((e) => g(e, f), "handleContentLeave");
			return f.addEventListener("pointerleave", e), d.addEventListener("pointerleave", t), () => {
				f.removeEventListener("pointerleave", e), d.removeEventListener("pointerleave", t);
			};
		}
	}, [
		f,
		d,
		g,
		h
	]), _.useEffect(() => {
		if (o) {
			let e = /* @__PURE__ */ ux((e) => {
				let t = e.target, n = {
					x: e.clientX,
					y: e.clientY
				}, r = c.current?.contains(t) || d?.contains(t), i = !d5(n, o);
				r ? h() : i && (h(), u());
			}, "handleTrackPointerGrace");
			return document.addEventListener("pointermove", e), () => document.removeEventListener("pointermove", e);
		}
	}, [
		c,
		d,
		o,
		u,
		h
	]), /* @__PURE__ */ C.jsx(o5, {
		...e,
		ref: a
	});
}, "TooltipContentHoverable")), a5 = /* @__PURE__ */ Tt("TooltipContent"), o5 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ux(function(e, t) {
	let { __scopeTooltip: n, children: r, "aria-label": i, id: a, onEscapeKeyDown: o, onPointerDownOutside: s, ...c } = e, l = xx(n5, n), u = px(n), { onClose: d } = l, [f, p] = _.useState(null), m = I(t, p);
	hs(f), _.useEffect(() => (document.addEventListener(hx, d), () => document.removeEventListener(hx, d)), [d]);
	let { triggerRef: h } = l;
	_.useEffect(() => {
		let e = /* @__PURE__ */ ux((e) => {
			let t = h.current;
			t && e.target instanceof Node && e.target.contains(t) && d();
		}, "handleScroll");
		return window.addEventListener("scroll", e, { capture: !0 }), () => window.removeEventListener("scroll", e, { capture: !0 });
	}, [h, d]);
	let { setContentId: g } = l;
	return _n(() => (g(a), () => {
		g(void 0);
	}), [a, g]), /* @__PURE__ */ C.jsx(So, {
		asChild: !0,
		disableOutsidePointerEvents: !1,
		onEscapeKeyDown: o,
		onPointerDownOutside: s,
		onFocusOutside: (e) => e.preventDefault(),
		onDismiss: d,
		children: /* @__PURE__ */ C.jsxs(b_, {
			"data-state": l.stateAttribute,
			role: i ? void 0 : "tooltip",
			id: i ? void 0 : l.contentId,
			...u,
			...c,
			ref: m,
			style: {
				...c.style,
				"--radix-tooltip-content-transform-origin": "var(--radix-popper-transform-origin)",
				"--radix-tooltip-content-available-width": "var(--radix-popper-available-width)",
				"--radix-tooltip-content-available-height": "var(--radix-popper-available-height)",
				"--radix-tooltip-trigger-width": "var(--radix-popper-anchor-width)",
				"--radix-tooltip-trigger-height": "var(--radix-popper-anchor-height)"
			},
			children: [/* @__PURE__ */ C.jsx(a5, { children: r }), i ? /* @__PURE__ */ C.jsx(fn, {
				id: l.contentId,
				role: "tooltip",
				children: i
			}) : null]
		})
	});
}, "TooltipContentImpl")), s5 = /* @__PURE__ */ _.forwardRef(/* @__PURE__ */ ux(function(e, t) {
	let { __scopeTooltip: n, ...r } = e, i = px(n);
	return /* @__PURE__ */ C.jsx(C_, {
		...i,
		...r,
		ref: t
	});
}, "TooltipArrow"));
function c5(e, t) {
	let n = Math.abs(t.top - e.y), r = Math.abs(t.bottom - e.y), i = Math.abs(t.right - e.x), a = Math.abs(t.left - e.x);
	switch (Math.min(n, r, i, a)) {
		case a: return "left";
		case i: return "right";
		case n: return "top";
		case r: return "bottom";
		default: throw Error("unreachable");
	}
}
function l5(e, t, n = 5) {
	let r = [];
	switch (t) {
		case "top":
			r.push({
				x: e.x - n,
				y: e.y + n
			}, {
				x: e.x + n,
				y: e.y + n
			});
			break;
		case "bottom":
			r.push({
				x: e.x - n,
				y: e.y - n
			}, {
				x: e.x + n,
				y: e.y - n
			});
			break;
		case "left":
			r.push({
				x: e.x + n,
				y: e.y - n
			}, {
				x: e.x + n,
				y: e.y + n
			});
			break;
		case "right": r.push({
			x: e.x - n,
			y: e.y - n
		}, {
			x: e.x - n,
			y: e.y + n
		});
	}
	return r;
}
function u5(e) {
	let { top: t, right: n, bottom: r, left: i } = e;
	return [
		{
			x: i,
			y: t
		},
		{
			x: n,
			y: t
		},
		{
			x: n,
			y: r
		},
		{
			x: i,
			y: r
		}
	];
}
function d5(e, t) {
	let { x: n, y: r } = e, i = !1;
	for (let e = 0, a = t.length - 1; e < t.length; a = e++) {
		let o = t[e], s = t[a], c = o.x, l = o.y, u = s.x, d = s.y;
		l > r != d > r && n < (u - c) * (r - l) / (d - l) + c && (i = !i);
	}
	return i;
}
function f5(e) {
	let t = e.slice();
	return t.sort((e, t) => e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : +(e.y > t.y)), p5(t);
}
function p5(e) {
	if (e.length <= 1) return e.slice();
	let t = [];
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (; t.length >= 2;) {
			let e = t[t.length - 1], n = t[t.length - 2];
			if ((e.x - n.x) * (r.y - n.y) >= (e.y - n.y) * (r.x - n.x)) t.pop();
			else break;
		}
		t.push(r);
	}
	t.pop();
	let n = [];
	for (let t = e.length - 1; t >= 0; t--) {
		let r = e[t];
		for (; n.length >= 2;) {
			let e = n[n.length - 1], t = n[n.length - 2];
			if ((e.x - t.x) * (r.y - t.y) >= (e.y - t.y) * (r.x - t.x)) n.pop();
			else break;
		}
		n.push(r);
	}
	return n.pop(), t.length === 1 && n.length === 1 && t[0].x === n[0].x && t[0].y === n[0].y ? t : t.concat(n);
}
function m5(...e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of String(n).trim().split(/\s+/)) e && t.add(e);
	return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
ux(c5, "getExitSideFromRect"), ux(l5, "getPaddedExitPoints"), ux(u5, "getPointsFromRect"), ux(d5, "isPointInPolygon"), ux(f5, "getHull"), ux(p5, "getHullPresorted"), ux(m5, "concatAriaDescribedby");
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var h5 = (e) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e) ? e : (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function g5(e, t, n = []) {
	if (t == null) throw Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: h5(e),
		size: 24,
		node: t,
		...n.length > 0 ? { aliases: n } : {}
	};
}
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var _5 = (e) => {
	let t = "", n = !1;
	for (let r of e) r === "-" || r === "_" || r <= " " ? n = t.length > 0 : (t.length === 0 ? t += r.toLowerCase() : t += n ? r.toUpperCase() : r, n = !1);
	return t;
}, 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
v5 = (e) => {
	let t = _5(e);
	return t.charAt(0).toUpperCase() + t.slice(1);
}, 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
y5 = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
}, 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
b5 = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function x5(e) {
	return e != null;
}
function S5(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? b5.width, a = e.size ?? e.height ?? b5.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? y5(...c) : y5("lucide", ...s, ...c), u = t.strokeWidth ?? b5["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? b5.width) / Number(t.size ?? t.width ?? b5.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(b5).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && x5(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && x5(t.width) && { [r("width")]: t.width },
			..."height" in t && x5(t.height) && { [r("height")]: t.height },
			[r("stroke-width")]: u,
			...l && { [r("class")]: l },
			[r("viewBox")]: `0 0 ${i} ${a}`,
			...t.hasA11yProp === !1 ? { [r("aria-hidden")]: "true" } : {},
			..."attributes" in t && t.attributes
		},
		e.node.map((e) => {
			let [n, i, a] = e, o = t.nonScalingStroke ? {
				[r("vector-effect")]: "non-scaling-stroke",
				...i
			} : i;
			return a ? [
				n,
				o,
				a
			] : [n, o];
		})
	];
}
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function C5(e, t = {}) {
	return S5(e, {
		...t,
		attributeNames: {
			...t.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var w5 = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/context.mjs
T5 = _.createContext({}), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/Icon.mjs
E5 = _.forwardRef(({ color: e, size: t, width: n, height: r, strokeWidth: i, absoluteStrokeWidth: a, nonScalingStroke: o, className: s = "", children: c, iconNode: l = [], icon: u = {
	node: l,
	aliases: [],
	size: 24
}, ...d }, f) => {
	let { size: p = 24, strokeWidth: m = 2, absoluteStrokeWidth: h = !1, nonScalingStroke: g = !1, color: v = "currentColor", className: y = "" } = _.useContext(T5) ?? {}, b = w5(d), [x, S, C = []] = C5(u, {
		color: e ?? v,
		width: n ?? t ?? p,
		height: r ?? t ?? p,
		strokeWidth: i ?? m,
		absoluteStrokeWidth: a ?? h,
		nonScalingStroke: o ?? g,
		className: y5(y, s),
		hasA11yProp: b,
		attributes: d
	});
	return _.createElement(x, {
		ref: f,
		...S
	}, [...C.map(([e, t]) => _.createElement(e, t)), ...Array.isArray(c) ? c : [c]]);
});
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function q(e, t = [], n = []) {
	let r = typeof e == "string" ? g5(e, t, n) : e, i = _.forwardRef(({ className: e, ...t }, n) => _.createElement(E5, {
		ref: n,
		icon: r,
		className: e,
		...t
	}));
	return r.name && (i.displayName = v5(r.name)), i;
}
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/activity.mjs
var e7 = {
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
};
e7.node;
var t7 = q(e7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/arrow-down-right.mjs
n7 = {
	name: "arrow-down-right",
	size: 24,
	node: [["path", {
		d: "m7 7 10 10",
		key: "1fmybs"
	}], ["path", {
		d: "M17 7v10H7",
		key: "6fjiku"
	}]]
};
n7.node;
var r7 = q(n7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/arrow-down.mjs
i7 = {
	name: "arrow-down",
	size: 24,
	node: [["path", {
		d: "M12 5v14",
		key: "s699le"
	}], ["path", {
		d: "m19 12-7 7-7-7",
		key: "1idqje"
	}]]
};
i7.node;
var a7 = q(i7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/arrow-right.mjs
o7 = {
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
};
o7.node;
var s7 = q(o7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up-right.mjs
c7 = {
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
};
c7.node;
var l7 = q(c7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up.mjs
u7 = {
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
};
u7.node;
var d7 = q(u7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/bell.mjs
f7 = {
	name: "bell",
	size: 24,
	node: [["path", {
		d: "M10.268 21a2 2 0 0 0 3.464 0",
		key: "vwvbt9"
	}], ["path", {
		d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
		key: "11g9vi"
	}]]
};
f7.node;
var p7 = q(f7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/book-open.mjs
m7 = {
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
};
m7.node;
var h7 = q(m7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/bot.mjs
g7 = {
	name: "bot",
	size: 24,
	node: [
		["path", {
			d: "M12 8V4H8",
			key: "hb8ula"
		}],
		["rect", {
			width: "16",
			height: "12",
			x: "4",
			y: "8",
			rx: "2",
			key: "enze0r"
		}],
		["path", {
			d: "M2 14h2",
			key: "vft8re"
		}],
		["path", {
			d: "M20 14h2",
			key: "4cs60a"
		}],
		["path", {
			d: "M15 13v2",
			key: "1xurst"
		}],
		["path", {
			d: "M9 13v2",
			key: "rq6x2g"
		}]
	]
};
g7.node;
var _7 = q(g7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/brain.mjs
v7 = {
	name: "brain",
	size: 24,
	node: [
		["path", {
			d: "M12 18V5",
			key: "adv99a"
		}],
		["path", {
			d: "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4",
			key: "1e3is1"
		}],
		["path", {
			d: "M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294",
			key: "8yzyd4"
		}],
		["path", {
			d: "M17.996 5.125a4 4 0 0 1 2.526 5.77",
			key: "s06k2q"
		}],
		["path", {
			d: "M18 18a4 4 0 0 0 2-7.465",
			key: "152b8r"
		}],
		["path", {
			d: "M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517",
			key: "1nnhda"
		}],
		["path", {
			d: "M6 18a4 4 0 0 1-2-7.465",
			key: "1rafy3"
		}],
		["path", {
			d: "M6.004 5.125a4 4 0 0 0-2.526 5.77",
			key: "1ts0zl"
		}]
	]
};
v7.node;
var y7 = q(v7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/calendar.mjs
b7 = {
	name: "calendar",
	size: 24,
	node: [
		["path", {
			d: "M8 2v3",
			key: "1ioesn"
		}],
		["path", {
			d: "M16 2v3",
			key: "otl347"
		}],
		["rect", {
			x: "3",
			y: "3",
			width: "18",
			height: "18",
			rx: "2",
			key: "h1oib"
		}],
		["path", {
			d: "M3 9h18",
			key: "1pudct"
		}]
	]
};
b7.node;
var x7 = q(b7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs
S7 = {
	name: "chart-column",
	size: 24,
	node: [
		["path", {
			d: "M3 3v16a2 2 0 0 0 2 2h16",
			key: "c24i48"
		}],
		["path", {
			d: "M18 17V9",
			key: "2bz60n"
		}],
		["path", {
			d: "M13 17V5",
			key: "1frdt8"
		}],
		["path", {
			d: "M8 17v-3",
			key: "17ska0"
		}]
	],
	aliases: ["bar-chart-3"]
};
S7.node;
var C7 = q(S7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/chart-pie.mjs
w7 = {
	name: "chart-pie",
	size: 24,
	node: [["path", {
		d: "M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z",
		key: "pzmjnu"
	}], ["path", {
		d: "M21.21 15.89A10 10 0 1 1 8 2.83",
		key: "k2fpak"
	}]],
	aliases: ["pie-chart"]
};
w7.node;
var T7 = q(w7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs
E7 = {
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
};
E7.node;
var e9 = q(E7), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/chevron-down.mjs
t9 = {
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
};
t9.node;
var n9 = q(t9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/chevron-left.mjs
r9 = {
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
};
r9.node;
var i9 = q(r9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs
a9 = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
a9.node;
var o9 = q(a9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/chevron-up.mjs
s9 = {
	name: "chevron-up",
	size: 24,
	node: [["path", {
		d: "m18 15-6-6-6 6",
		key: "153udz"
	}]]
};
s9.node;
var c9 = q(s9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/chevrons-up-down.mjs
l9 = {
	name: "chevrons-up-down",
	size: 24,
	node: [["path", {
		d: "m7 15 5 5 5-5",
		key: "1hf1tw"
	}], ["path", {
		d: "m7 9 5-5 5 5",
		key: "sgt6xg"
	}]]
};
l9.node;
var u9 = q(l9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/circle-check.mjs
d9 = {
	name: "circle-check",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "m16 9-5.5 5.5L8 12",
		key: "xofnsj"
	}]],
	aliases: ["check-circle-2"]
};
d9.node;
var f9 = q(d9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/circle-exclamation-point.mjs
p9 = {
	name: "circle-exclamation-point",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["line", {
			x1: "12",
			x2: "12",
			y1: "8",
			y2: "12",
			key: "1pkeuh"
		}],
		["line", {
			x1: "12",
			x2: "12.01",
			y1: "16",
			y2: "16",
			key: "4dfq90"
		}]
	],
	aliases: ["alert-circle", "circle-alert"]
};
p9.node;
var m9 = q(p9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/circle-question-mark.mjs
h9 = {
	name: "circle-question-mark",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5",
			key: "1k8m61"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["help-circle", "circle-help"]
};
h9.node;
var g9 = q(h9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/circle.mjs
_9 = {
	name: "circle",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}]]
};
_9.node;
var v9 = q(_9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/clock.mjs
y9 = {
	name: "clock",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "M12 6v6l4 2",
		key: "mmk7yg"
	}]]
};
y9.node;
var b9 = q(y9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs
x9 = {
	name: "code-xml",
	size: 24,
	node: [
		["path", {
			d: "m18 16 4-4-4-4",
			key: "1inbqp"
		}],
		["path", {
			d: "m6 8-4 4 4 4",
			key: "15zrgr"
		}],
		["path", {
			d: "m14.5 4-5 16",
			key: "e7oirm"
		}]
	],
	aliases: ["code-2"]
};
x9.node;
var S9 = q(x9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/columns-3.mjs
C9 = {
	name: "columns-3",
	size: 24,
	node: [
		["rect", {
			width: "18",
			height: "18",
			x: "3",
			y: "3",
			rx: "2",
			key: "afitv7"
		}],
		["path", {
			d: "M9 3v18",
			key: "fh3hqa"
		}],
		["path", {
			d: "M15 3v18",
			key: "14nvp0"
		}]
	],
	aliases: ["panels-left-right"]
};
C9.node;
var w9 = q(C9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/command.mjs
T9 = {
	name: "command",
	size: 24,
	node: [["path", {
		d: "M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3",
		key: "11bfej"
	}]]
};
T9.node;
var E9 = q(T9), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/copy.mjs
eS = {
	name: "copy",
	size: 24,
	node: [["rect", {
		width: "14",
		height: "14",
		x: "8",
		y: "8",
		rx: "2",
		ry: "2",
		key: "17jyea"
	}], ["path", {
		d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
		key: "zix9uf"
	}]]
};
eS.node;
var tS = q(eS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/corner-down-left.mjs
nS = {
	name: "corner-down-left",
	size: 24,
	node: [["path", {
		d: "M20 4v7a4 4 0 0 1-4 4H4",
		key: "6o5b7l"
	}], ["path", {
		d: "m9 10-5 5 5 5",
		key: "1kshq7"
	}]]
};
nS.node;
var rS = q(nS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/cpu.mjs
iS = {
	name: "cpu",
	size: 24,
	node: [
		["path", {
			d: "M12 20v2",
			key: "1lh1kg"
		}],
		["path", {
			d: "M12 2v2",
			key: "tus03m"
		}],
		["path", {
			d: "M17 20v2",
			key: "1rnc9c"
		}],
		["path", {
			d: "M17 2v2",
			key: "11trls"
		}],
		["path", {
			d: "M2 12h2",
			key: "1t8f8n"
		}],
		["path", {
			d: "M2 17h2",
			key: "7oei6x"
		}],
		["path", {
			d: "M2 7h2",
			key: "asdhe0"
		}],
		["path", {
			d: "M20 12h2",
			key: "1q8mjw"
		}],
		["path", {
			d: "M20 17h2",
			key: "1fpfkl"
		}],
		["path", {
			d: "M20 7h2",
			key: "1o8tra"
		}],
		["path", {
			d: "M7 20v2",
			key: "4gnj0m"
		}],
		["path", {
			d: "M7 2v2",
			key: "1i4yhu"
		}],
		["rect", {
			x: "4",
			y: "4",
			width: "16",
			height: "16",
			rx: "2",
			key: "1vbyd7"
		}],
		["rect", {
			x: "8",
			y: "8",
			width: "8",
			height: "8",
			rx: "1",
			key: "z9xiuo"
		}]
	]
};
iS.node;
var aS = q(iS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/credit-card.mjs
oS = {
	name: "credit-card",
	size: 24,
	node: [
		["rect", {
			width: "20",
			height: "14",
			x: "2",
			y: "5",
			rx: "2",
			key: "ynyp8z"
		}],
		["line", {
			x1: "2",
			x2: "22",
			y1: "10",
			y2: "10",
			key: "1b3vmo"
		}],
		["path", {
			d: "M6 14h2",
			key: "mk7k0u"
		}]
	]
};
oS.node;
var sS = q(oS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs
cS = {
	name: "database",
	size: 24,
	node: [
		["ellipse", {
			cx: "12",
			cy: "5",
			rx: "9",
			ry: "3",
			key: "msslwz"
		}],
		["path", {
			d: "M3 5v14a9 3 0 0 0 18 0V5",
			key: "aqi0yr"
		}],
		["path", {
			d: "M3 12a9 3 0 0 0 18 0",
			key: "115u2b"
		}]
	]
};
cS.node;
var lS = q(cS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/download.mjs
uS = {
	name: "download",
	size: 24,
	node: [
		["path", {
			d: "M12 15V3",
			key: "m9g1x1"
		}],
		["path", {
			d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
			key: "ih7n3h"
		}],
		["path", {
			d: "m7 10 5 5 5-5",
			key: "brsn70"
		}]
	]
};
uS.node;
var dS = q(uS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/ellipsis-vertical.mjs
fS = {
	name: "ellipsis-vertical",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "1",
			key: "41hilf"
		}],
		["circle", {
			cx: "12",
			cy: "5",
			r: "1",
			key: "gxeob9"
		}],
		["circle", {
			cx: "12",
			cy: "19",
			r: "1",
			key: "lyex9k"
		}]
	],
	aliases: ["more-vertical"]
};
fS.node;
var pS = q(fS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/ellipsis.mjs
mS = {
	name: "ellipsis",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "1",
			key: "41hilf"
		}],
		["circle", {
			cx: "19",
			cy: "12",
			r: "1",
			key: "1wjl8i"
		}],
		["circle", {
			cx: "5",
			cy: "12",
			r: "1",
			key: "1pcz8c"
		}]
	],
	aliases: ["more-horizontal"]
};
mS.node;
var hS = q(mS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/external-link.mjs
gS = {
	name: "external-link",
	size: 24,
	node: [
		["path", {
			d: "M15 3h6v6",
			key: "1q9fwt"
		}],
		["path", {
			d: "M10 14 21 3",
			key: "gplh6r"
		}],
		["path", {
			d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
			key: "a6xqqp"
		}]
	]
};
gS.node;
var _S = q(gS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/eye-off.mjs
vS = {
	name: "eye-off",
	size: 24,
	node: [
		["path", {
			d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49",
			key: "sschsj"
		}],
		["path", {
			d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
			key: "151rxh"
		}],
		["path", {
			d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
			key: "13bj9a"
		}],
		["path", {
			d: "m2 2 20 20",
			key: "1ooewy"
		}]
	]
};
vS.node;
var yS = q(vS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/eye.mjs
bS = {
	name: "eye",
	size: 24,
	node: [["path", {
		d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
		key: "1nclc0"
	}], ["circle", {
		cx: "12",
		cy: "12",
		r: "3",
		key: "1v7zrd"
	}]]
};
bS.node;
var xS = q(bS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/file-text.mjs
SS = {
	name: "file-text",
	size: 24,
	node: [
		["path", {
			d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
			key: "1oefj6"
		}],
		["path", {
			d: "M14 2v5a1 1 0 0 0 1 1h5",
			key: "wfsgrz"
		}],
		["path", {
			d: "M10 9H8",
			key: "b1mrlr"
		}],
		["path", {
			d: "M16 13H8",
			key: "t4e002"
		}],
		["path", {
			d: "M16 17H8",
			key: "z1uh3a"
		}]
	]
};
SS.node;
var CS = q(SS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/folder.mjs
wS = {
	name: "folder",
	size: 24,
	node: [["path", {
		d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
		key: "1kt360"
	}]]
};
wS.node;
var TS = q(wS), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/funnel.mjs
ES = {
	name: "funnel",
	size: 24,
	node: [["path", {
		d: "M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z",
		key: "sc7q7i"
	}]],
	aliases: ["filter"]
};
ES.node;
var eC = q(ES), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/gauge.mjs
tC = {
	name: "gauge",
	size: 24,
	node: [["path", {
		d: "m12 14 4-4",
		key: "9kzdfg"
	}], ["path", {
		d: "M3.34 19a10 10 0 1 1 17.32 0",
		key: "19p75a"
	}]]
};
tC.node;
var nC = q(tC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/globe.mjs
rC = {
	name: "globe",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
			key: "13o1zl"
		}],
		["path", {
			d: "M2 12h20",
			key: "9i4pu4"
		}]
	]
};
rC.node;
var iC = q(rC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/grip-vertical.mjs
aC = {
	name: "grip-vertical",
	size: 24,
	node: [
		["circle", {
			cx: "9",
			cy: "12",
			r: "1",
			key: "1vctgf"
		}],
		["circle", {
			cx: "9",
			cy: "5",
			r: "1",
			key: "hp0tcf"
		}],
		["circle", {
			cx: "9",
			cy: "19",
			r: "1",
			key: "fkjjf6"
		}],
		["circle", {
			cx: "15",
			cy: "12",
			r: "1",
			key: "1tmaij"
		}],
		["circle", {
			cx: "15",
			cy: "5",
			r: "1",
			key: "19l28e"
		}],
		["circle", {
			cx: "15",
			cy: "19",
			r: "1",
			key: "f4zoj3"
		}]
	]
};
aC.node;
var oC = q(aC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/house.mjs
sC = {
	name: "house",
	size: 24,
	node: [["path", {
		d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",
		key: "5wwlr5"
	}], ["path", {
		d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
		key: "r6nss1"
	}]],
	aliases: ["home"]
};
sC.node;
var cC = q(sC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/info.mjs
lC = {
	name: "info",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M12 16v-4",
			key: "1dtifu"
		}],
		["path", {
			d: "M12 8h.01",
			key: "e9boi3"
		}]
	]
};
lC.node;
var uC = q(lC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/keyboard.mjs
dC = {
	name: "keyboard",
	size: 24,
	node: [
		["path", {
			d: "M10 8h.01",
			key: "1r9ogq"
		}],
		["path", {
			d: "M12 12h.01",
			key: "1mp3jc"
		}],
		["path", {
			d: "M14 8h.01",
			key: "1primd"
		}],
		["path", {
			d: "M16 12h.01",
			key: "1l6xoz"
		}],
		["path", {
			d: "M18 8h.01",
			key: "emo2bl"
		}],
		["path", {
			d: "M6 8h.01",
			key: "x9i8wu"
		}],
		["path", {
			d: "M7 16h10",
			key: "wp8him"
		}],
		["path", {
			d: "M8 12h.01",
			key: "czm47f"
		}],
		["rect", {
			width: "20",
			height: "16",
			x: "2",
			y: "4",
			rx: "2",
			key: "18n3k1"
		}]
	]
};
dC.node;
var fC = q(dC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/layers.mjs
pC = {
	name: "layers",
	size: 24,
	node: [
		["path", {
			d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
			key: "zw3jo"
		}],
		["path", {
			d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
			key: "1wduqc"
		}],
		["path", {
			d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
			key: "kqbvx6"
		}]
	],
	aliases: ["layers-3"]
};
pC.node;
var mC = q(pC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/layout-dashboard.mjs
hC = {
	name: "layout-dashboard",
	size: 24,
	node: [
		["rect", {
			width: "7",
			height: "9",
			x: "3",
			y: "3",
			rx: "1",
			key: "10lvy0"
		}],
		["rect", {
			width: "7",
			height: "5",
			x: "14",
			y: "3",
			rx: "1",
			key: "16une8"
		}],
		["rect", {
			width: "7",
			height: "9",
			x: "14",
			y: "12",
			rx: "1",
			key: "1hutg5"
		}],
		["rect", {
			width: "7",
			height: "5",
			x: "3",
			y: "16",
			rx: "1",
			key: "ldoo1y"
		}]
	]
};
hC.node;
var gC = q(hC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/layout-grid.mjs
_C = {
	name: "layout-grid",
	size: 24,
	node: [
		["rect", {
			width: "7",
			height: "7",
			x: "3",
			y: "3",
			rx: "1",
			key: "1g98yp"
		}],
		["rect", {
			width: "7",
			height: "7",
			x: "14",
			y: "3",
			rx: "1",
			key: "6d4xhi"
		}],
		["rect", {
			width: "7",
			height: "7",
			x: "14",
			y: "14",
			rx: "1",
			key: "nxv5o0"
		}],
		["rect", {
			width: "7",
			height: "7",
			x: "3",
			y: "14",
			rx: "1",
			key: "1bb6yr"
		}]
	]
};
_C.node;
var vC = q(_C), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/link-horizontal.mjs
yC = {
	name: "link-horizontal",
	size: 24,
	node: [
		["path", {
			d: "M9 17H7A5 5 0 0 1 7 7h2",
			key: "8i5ue5"
		}],
		["path", {
			d: "M15 7h2a5 5 0 1 1 0 10h-2",
			key: "1b9ql8"
		}],
		["line", {
			x1: "8",
			x2: "16",
			y1: "12",
			y2: "12",
			key: "1jonct"
		}]
	],
	aliases: ["link-2"]
};
yC.node;
var bC = q(yC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/list-filter.mjs
xC = {
	name: "list-filter",
	size: 24,
	node: [
		["path", {
			d: "M2 5h20",
			key: "1fs1ex"
		}],
		["path", {
			d: "M6 12h12",
			key: "8npq4p"
		}],
		["path", {
			d: "M9 19h6",
			key: "456am0"
		}]
	]
};
xC.node;
var SC = q(xC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/loader-circle.mjs
CC = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
CC.node;
var wC = q(CC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/lock.mjs
TC = {
	name: "lock",
	size: 24,
	node: [["rect", {
		width: "18",
		height: "11",
		x: "3",
		y: "11",
		rx: "2",
		ry: "2",
		key: "1w4ew1"
	}], ["path", {
		d: "M7 11V7a5 5 0 0 1 10 0v4",
		key: "fwvmzm"
	}]]
};
TC.node;
var EC = q(TC), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/log-out.mjs
ew = {
	name: "log-out",
	size: 24,
	node: [
		["path", {
			d: "m16 17 5-5-5-5",
			key: "1bji2h"
		}],
		["path", {
			d: "M21 12H9",
			key: "dn1m92"
		}],
		["path", {
			d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
			key: "1uf3rs"
		}]
	]
};
ew.node;
var tw = q(ew), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/mail.mjs
nw = {
	name: "mail",
	size: 24,
	node: [["path", {
		d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",
		key: "132q7q"
	}], ["rect", {
		x: "2",
		y: "4",
		width: "20",
		height: "16",
		rx: "2",
		key: "izxlao"
	}]]
};
nw.node;
var rw = q(nw), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/map-pin.mjs
iw = {
	name: "map-pin",
	size: 24,
	node: [["path", {
		d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
		key: "1r0f0z"
	}], ["circle", {
		cx: "12",
		cy: "10",
		r: "3",
		key: "ilqhr7"
	}]]
};
iw.node;
var aw = q(iw), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/maximize-2.mjs
ow = {
	name: "maximize-2",
	size: 24,
	node: [
		["path", {
			d: "M15 3h6v6",
			key: "1q9fwt"
		}],
		["path", {
			d: "m21 3-7 7",
			key: "1l2asr"
		}],
		["path", {
			d: "m3 21 7-7",
			key: "tjx5ai"
		}],
		["path", {
			d: "M9 21H3v-6",
			key: "wtvkvv"
		}]
	]
};
ow.node;
var sw = q(ow), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/menu.mjs
cw = {
	name: "menu",
	size: 24,
	node: [
		["path", {
			d: "M4 5h16",
			key: "1tepv9"
		}],
		["path", {
			d: "M4 12h16",
			key: "1lakjw"
		}],
		["path", {
			d: "M4 19h16",
			key: "1djgab"
		}]
	]
};
cw.node;
var lw = q(cw), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/message-square.mjs
uw = {
	name: "message-square",
	size: 24,
	node: [["path", {
		d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z",
		key: "18887p"
	}]]
};
uw.node;
var dw = q(uw), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/minus.mjs
fw = {
	name: "minus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}]]
};
fw.node;
var pw = q(fw), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/monitor.mjs
mw = {
	name: "monitor",
	size: 24,
	node: [
		["rect", {
			width: "20",
			height: "14",
			x: "2",
			y: "3",
			rx: "2",
			key: "48i651"
		}],
		["line", {
			x1: "8",
			x2: "16",
			y1: "21",
			y2: "21",
			key: "1svkeh"
		}],
		["line", {
			x1: "12",
			x2: "12",
			y1: "17",
			y2: "21",
			key: "vw1qmm"
		}]
	]
};
mw.node;
var hw = q(mw), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/moon.mjs
gw = {
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
};
gw.node;
var _w = q(gw), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/palette.mjs
vw = {
	name: "palette",
	size: 24,
	node: [
		["path", {
			d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
			key: "e79jfc"
		}],
		["circle", {
			cx: "13.5",
			cy: "6.5",
			r: ".5",
			fill: "currentColor",
			key: "1okk4w"
		}],
		["circle", {
			cx: "17.5",
			cy: "10.5",
			r: ".5",
			fill: "currentColor",
			key: "f64h9f"
		}],
		["circle", {
			cx: "6.5",
			cy: "12.5",
			r: ".5",
			fill: "currentColor",
			key: "qy21gx"
		}],
		["circle", {
			cx: "8.5",
			cy: "7.5",
			r: ".5",
			fill: "currentColor",
			key: "fotxhn"
		}]
	]
};
vw.node;
var yw = q(vw), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/pen-line.mjs
bw = {
	name: "pen-line",
	size: 24,
	node: [["path", {
		d: "M13 21h8",
		key: "1jsn5i"
	}], ["path", {
		d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
		key: "1a8usu"
	}]],
	aliases: ["edit-3"]
};
bw.node;
var xw = q(bw), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/play.mjs
Sw = {
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
};
Sw.node;
var Cw = q(Sw), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs
ww = {
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
};
ww.node;
var Tw = q(ww), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
Ew = {
	name: "refresh-cw",
	size: 24,
	node: [
		["path", {
			d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
			key: "v9h5vc"
		}],
		["path", {
			d: "M21 3v5h-5",
			key: "1q7to0"
		}],
		["path", {
			d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
			key: "3uifl3"
		}],
		["path", {
			d: "M8 16H3v5",
			key: "1cv678"
		}]
	]
};
Ew.node;
var eT = q(Ew), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/rocket.mjs
tT = {
	name: "rocket",
	size: 24,
	node: [
		["path", {
			d: "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",
			key: "qeys4"
		}],
		["path", {
			d: "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09",
			key: "u4xsad"
		}],
		["path", {
			d: "M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z",
			key: "676m9"
		}],
		["path", {
			d: "M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05",
			key: "92ym6u"
		}]
	]
};
tT.node;
var nT = q(tT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs
rT = {
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
};
rT.node;
var iT = q(rT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/save.mjs
aT = {
	name: "save",
	size: 24,
	node: [
		["path", {
			d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
			key: "1c8476"
		}],
		["path", {
			d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",
			key: "1ydtos"
		}],
		["path", {
			d: "M7 3v4a1 1 0 0 0 1 1h7",
			key: "t51u73"
		}]
	]
};
aT.node;
var oT = q(aT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs
sT = {
	name: "search",
	size: 24,
	node: [["path", {
		d: "m21 21-4.34-4.34",
		key: "14j7rj"
	}], ["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}]]
};
sT.node;
var cT = q(sT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/send.mjs
lT = {
	name: "send",
	size: 24,
	node: [["path", {
		d: "M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z",
		key: "16rpl6"
	}], ["path", {
		d: "M20.7 3.3 9.34 14.66",
		key: "zlf921"
	}]]
};
lT.node;
var uT = q(lT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs
dT = {
	name: "settings",
	size: 24,
	node: [["path", {
		d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
		key: "1i5ecw"
	}], ["circle", {
		cx: "12",
		cy: "12",
		r: "3",
		key: "1v7zrd"
	}]]
};
dT.node;
var fT = q(dT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/shield.mjs
pT = {
	name: "shield",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}]]
};
pT.node;
var mT = q(pT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.mjs
hT = {
	name: "sliders-horizontal",
	size: 24,
	node: [
		["path", {
			d: "M10 5H3",
			key: "1qgfaw"
		}],
		["path", {
			d: "M12 19H3",
			key: "yhmn1j"
		}],
		["path", {
			d: "M14 3v4",
			key: "1sua03"
		}],
		["path", {
			d: "M16 17v4",
			key: "1q0r14"
		}],
		["path", {
			d: "M21 12h-9",
			key: "1o4lsq"
		}],
		["path", {
			d: "M21 19h-5",
			key: "1rlt1p"
		}],
		["path", {
			d: "M21 5h-7",
			key: "1oszz2"
		}],
		["path", {
			d: "M8 10v4",
			key: "tgpxqk"
		}],
		["path", {
			d: "M8 12H3",
			key: "a7s4jb"
		}]
	]
};
hT.node;
var gT = q(hT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/sparkles.mjs
_T = {
	name: "sparkles",
	size: 24,
	node: [
		["path", {
			d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
			key: "1s2grr"
		}],
		["path", {
			d: "M20 2v4",
			key: "1rf3ol"
		}],
		["path", {
			d: "M22 4h-4",
			key: "gwowj6"
		}],
		["circle", {
			cx: "4",
			cy: "20",
			r: "2",
			key: "6kqj1y"
		}]
	],
	aliases: ["stars"]
};
_T.node;
var vT = q(_T), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/star.mjs
yT = {
	name: "star",
	size: 24,
	node: [["path", {
		d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z",
		key: "1ijqcx"
	}]]
};
yT.node;
var bT = q(yT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/sun.mjs
xT = {
	name: "sun",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "4",
			key: "4exip2"
		}],
		["path", {
			d: "M12 2v2",
			key: "tus03m"
		}],
		["path", {
			d: "M12 20v2",
			key: "1lh1kg"
		}],
		["path", {
			d: "m4.93 4.93 1.41 1.41",
			key: "149t6j"
		}],
		["path", {
			d: "m17.66 17.66 1.41 1.41",
			key: "ptbguv"
		}],
		["path", {
			d: "M2 12h2",
			key: "1t8f8n"
		}],
		["path", {
			d: "M20 12h2",
			key: "1q8mjw"
		}],
		["path", {
			d: "m6.34 17.66-1.41 1.41",
			key: "1m8zz5"
		}],
		["path", {
			d: "m19.07 4.93-1.41 1.41",
			key: "1shlcs"
		}]
	]
};
xT.node;
var ST = q(xT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/table-2.mjs
CT = {
	name: "table-2",
	size: 24,
	node: [
		["path", {
			d: "M3 9h18",
			key: "1pudct"
		}],
		["path", {
			d: "M9 3v18",
			key: "fh3hqa"
		}],
		["rect", {
			x: "3",
			y: "3",
			width: "18",
			height: "18",
			rx: "2",
			key: "h1oib"
		}]
	]
};
CT.node;
var wT = q(CT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs
TT = {
	name: "tag",
	size: 24,
	node: [["path", {
		d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
		key: "vktsd0"
	}], ["circle", {
		cx: "7.5",
		cy: "7.5",
		r: ".5",
		fill: "currentColor",
		key: "kqv944"
	}]]
};
TT.node;
var ET = q(TT), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/terminal.mjs
eE = {
	name: "terminal",
	size: 24,
	node: [["path", {
		d: "M12 19h8",
		key: "baeox8"
	}], ["path", {
		d: "m4 17 6-6-6-6",
		key: "1yngyt"
	}]]
};
eE.node;
var tE = q(eE), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs
nE = {
	name: "trash",
	size: 24,
	node: [
		["path", {
			d: "M10 11v6",
			key: "nco0om"
		}],
		["path", {
			d: "M14 11v6",
			key: "outv1u"
		}],
		["path", {
			d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
			key: "miytrc"
		}],
		["path", {
			d: "M3 6h18",
			key: "d0wm0j"
		}],
		["path", {
			d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
			key: "e791ji"
		}]
	],
	aliases: ["trash-2"]
};
nE.node;
var rE = q(nE), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/trending-down.mjs
iE = {
	name: "trending-down",
	size: 24,
	node: [["path", {
		d: "M16 17h6v-6",
		key: "t6n2it"
	}], ["path", {
		d: "m22 17-8.5-8.5-5 5L2 7",
		key: "x473p"
	}]]
};
iE.node;
var aE = q(iE), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/trending-up.mjs
oE = {
	name: "trending-up",
	size: 24,
	node: [["path", {
		d: "M16 7h6v6",
		key: "box55l"
	}], ["path", {
		d: "m22 7-8.5 8.5-5-5L2 17",
		key: "1t1m79"
	}]]
};
oE.node;
var sE = q(oE), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
cE = {
	name: "triangle-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
			key: "wmoenq"
		}],
		["path", {
			d: "M12 9v4",
			key: "juzpu7"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["alert-triangle", "triangle-alert"]
};
cE.node;
var lE = q(cE), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/upload.mjs
uE = {
	name: "upload",
	size: 24,
	node: [
		["path", {
			d: "M12 3v12",
			key: "1x0j5s"
		}],
		["path", {
			d: "m17 8-5-5-5 5",
			key: "7q97r8"
		}],
		["path", {
			d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
			key: "ih7n3h"
		}]
	]
};
uE.node;
var dE = q(uE), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/user.mjs
fE = {
	name: "user",
	size: 24,
	node: [["path", {
		d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",
		key: "975kel"
	}], ["circle", {
		cx: "12",
		cy: "7",
		r: "4",
		key: "17ys0d"
	}]]
};
fE.node;
var pE = q(fE), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/users.mjs
mE = {
	name: "users",
	size: 24,
	node: [
		["path", {
			d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
			key: "1yyitq"
		}],
		["path", {
			d: "M16 3.128a4 4 0 0 1 0 7.744",
			key: "16gr8j"
		}],
		["path", {
			d: "M22 21v-2a4 4 0 0 0-3-3.87",
			key: "kshegd"
		}],
		["circle", {
			cx: "9",
			cy: "7",
			r: "4",
			key: "nufk8"
		}]
	]
};
mE.node;
var hE = q(mE), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs
gE = {
	name: "x",
	size: 24,
	node: [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]
};
gE.node;
var _E = q(gE), 
// node_modules/.pnpm/lucide-react@1.96.0_@types+react@19.3.4_react@19.3.1/node_modules/lucide-react/dist/esm/icons/zap.mjs
vE = {
	name: "zap",
	size: 24,
	node: [["path", {
		d: "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z",
		key: "1ozidm"
	}]]
};
vE.node;
// src/lib/icons.tsx
var yE = {
	activity: t7,
	"alert-circle": m9,
	"alert-triangle": lE,
	"arrow-down": a7,
	"arrow-down-right": r7,
	"arrow-right": s7,
	"arrow-up": d7,
	"arrow-up-right": l7,
	"bar-chart": C7,
	bell: p7,
	"book-open": h7,
	bot: _7,
	brain: y7,
	calendar: x7,
	check: e9,
	"check-circle": f9,
	"chevron-down": n9,
	"chevron-left": i9,
	"chevron-right": o9,
	"chevron-up": c9,
	"chevrons-up-down": u9,
	circle: v9,
	clock: b9,
	code: S9,
	columns: w9,
	command: E9,
	copy: tS,
	cpu: aS,
	"credit-card": sS,
	database: lS,
	download: dS,
	edit: xw,
	"external-link": _S,
	eye: xS,
	"eye-off": yS,
	"file-text": CS,
	filter: eC,
	folder: TS,
	gauge: nC,
	globe: iC,
	"grip-vertical": oC,
	"help-circle": g9,
	home: cC,
	info: uC,
	keyboard: fC,
	layers: mC,
	"layout-dashboard": gC,
	"layout-grid": vC,
	link: bC,
	"list-filter": SC,
	"loader-circle": wC,
	lock: EC,
	"log-out": tw,
	mail: rw,
	"map-pin": aw,
	maximize: sw,
	menu: lw,
	"message-square": dw,
	minus: pw,
	monitor: hw,
	moon: _w,
	"more-horizontal": hS,
	"more-vertical": pS,
	palette: yw,
	"pie-chart": T7,
	play: Cw,
	plus: Tw,
	"refresh-cw": eT,
	rocket: nT,
	"rotate-ccw": iT,
	save: oT,
	search: cT,
	send: uT,
	settings: fT,
	shield: mT,
	"sliders-horizontal": gT,
	sparkles: vT,
	star: bT,
	sun: ST,
	table: wT,
	tag: ET,
	terminal: tE,
	trash: rE,
	"trending-down": aE,
	"trending-up": sE,
	upload: dE,
	user: pE,
	users: hE,
	x: _E,
	zap: q(vE)
};
function bE({ name: e, className: t, strokeWidth: n = 2, "aria-hidden": r = !0 }) {
	let i = e ? yE[String(e).trim().replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase()] ?? null : null;
	return i ? /* @__PURE__ */ C.jsx(i, {
		className: t,
		strokeWidth: n,
		"aria-hidden": r
	}) : null;
}
Object.keys(yE);
// node_modules/.pnpm/clsx@2.1.1/node_modules/clsx/dist/clsx.mjs
function xE(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = xE(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function SE() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = xE(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/.pnpm/tailwind-merge@3.7.3/node_modules/tailwind-merge/dist/bundle-mjs.mjs
var CE = (e, t) => {
	let n = Array(e.length + t.length);
	for (let t = 0; t < e.length; t++) n[t] = e[t];
	for (let r = 0; r < t.length; r++) n[e.length + r] = t[r];
	return n;
}, wE = (e = /* @__PURE__ */ new Map(), t = null, n) => ({
	nextPart: e,
	validators: t,
	classGroupId: n
}), TE = "-", EE = [], eD = "arbitrary..", tD = (e) => {
	let t = iD(e), { conflictingClassGroups: n, conflictingClassGroupModifiers: r } = e;
	return {
		getClassGroupId: (e) => {
			if (e.startsWith("[") && e.endsWith("]")) return rD(e);
			let n = e.split(TE);
			return nD(n, +(n[0] === "" && n.length > 1), t);
		},
		getConflictingClassGroupIds: (e, t) => {
			if (t) {
				let t = r[e], i = n[e];
				return t ? i ? CE(i, t) : t : i || EE;
			}
			return n[e] || EE;
		}
	};
}, nD = (e, t, n) => {
	if (e.length - t === 0) return n.classGroupId;
	let r = e[t], i = n.nextPart.get(r);
	if (i) {
		let n = nD(e, t + 1, i);
		if (n) return n;
	}
	let a = n.validators;
	if (a === null) return;
	let o = t === 0 ? e.join(TE) : e.slice(t).join(TE), s = a.length;
	for (let e = 0; e < s; e++) {
		let t = a[e];
		if (t.validator(o)) return t.classGroupId;
	}
}, rD = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
	let t = e.slice(1, -1), n = t.indexOf(":"), r = t.slice(0, n);
	return r ? eD + r : void 0;
})(), iD = (e) => {
	let { theme: t, classGroups: n } = e;
	return aD(n, t);
}, aD = (e, t) => {
	let n = wE();
	for (let r in e) oD(e[r], n, r, t);
	return n;
}, oD = (e, t, n, r) => {
	let i = e.length;
	for (let a = 0; a < i; a++) sD(e[a], t, n, r);
}, sD = (e, t, n, r) => {
	typeof e == "string" ? cD(e, t, n) : typeof e == "function" ? lD(e, t, n, r) : uD(e, t, n, r);
}, cD = (e, t, n) => {
	let r = e === "" ? t : dD(t, e);
	r.classGroupId = n;
}, lD = (e, t, n, r) => {
	fD(e) ? oD(e(r), t, n, r) : (t.validators === null && (t.validators = []), t.validators.push({
		classGroupId: n,
		validator: e
	}));
}, uD = (e, t, n, r) => {
	let i = Object.entries(e), a = i.length;
	for (let e = 0; e < a; e++) {
		let [a, o] = i[e];
		oD(o, dD(t, a), n, r);
	}
}, dD = (e, t) => {
	let n = e, r = t.split(TE), i = r.length;
	for (let e = 0; e < i; e++) {
		let t = r[e], i = n.nextPart.get(t);
		i || (i = wE(), n.nextPart.set(t, i)), n = i;
	}
	return n;
}, fD = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, pD = (e) => {
	if (e < 1) return {
		get: () => void 0,
		set: () => {}
	};
	let t = 0, n = Object.create(null), r = Object.create(null), i = (i, a) => {
		n[i] = a, ++t > e && (t = 0, r = n, n = Object.create(null));
	};
	return {
		get(e) {
			let t = n[e];
			if (t !== void 0) return t;
			if ((t = r[e]) !== void 0) return i(e, t), t;
		},
		set(e, t) {
			e in n ? n[e] = t : i(e, t);
		}
	};
}, mD = "!", hD = ":", gD = [], _D = (e, t, n, r, i) => ({
	modifiers: e,
	hasImportantModifier: t,
	baseClassName: n,
	maybePostfixModifierPosition: r,
	isExternal: i
}), vD = (e) => {
	let { prefix: t, experimentalParseClassName: n } = e, r = (e) => {
		let t = [], n = 0, r = 0, i = 0, a, o = e.length;
		for (let s = 0; s < o; s++) {
			let c = e[s];
			if (n === 0 && r === 0) {
				if (c === hD) {
					t.push(e.slice(i, s)), i = s + 1;
					continue;
				}
				if (c === "/") {
					a = s;
					continue;
				}
			}
			if (c === "[") n++;
			else if (c === "]") n--;
			else if (c === "(") r++;
			else if (c === ")") r--;
			else if (c === "\\") s++;
			else if (c === "\"" || c === "'") for (; ++s < o;) {
				let t = e[s];
				if (t === "\\") s++;
				else if (t === c) break;
			}
		}
		let s = t.length === 0 ? e : e.slice(i), c = s, l = !1;
		s.endsWith(mD) ? (c = s.slice(0, -1), l = !0) : s.startsWith(mD) && (c = s.slice(1), l = !0);
		let u = l && s.startsWith(mD) ? 1 : 0, d = a && a > i ? a - i - u : void 0;
		return _D(t, l, c, d);
	};
	if (t) {
		let e = t + hD, n = r;
		r = (t) => t.startsWith(e) ? n(t.slice(e.length)) : _D(gD, !1, t, void 0, !0);
	}
	if (n) {
		let e = r;
		r = (t) => n({
			className: t,
			parseClassName: e
		});
	}
	return r;
}, yD = (e) => {
	let t = /* @__PURE__ */ new Map();
	return e.orderSensitiveModifiers.forEach((e, n) => {
		t.set(e, 1e6 + n);
	}), (e) => {
		let n = [], r = [];
		for (let i = 0; i < e.length; i++) {
			let a = e[i], o = a[0] === "[", s = t.has(a);
			o || s ? (r.length > 0 && (r.sort(), n.push(...r), r = []), n.push(a)) : r.push(a);
		}
		return r.length > 0 && (r.sort(), n.push(...r)), n;
	};
}, bD = (e) => {
	let t = Object.create(null), n = e.postfixLookupClassGroups;
	if (n) for (let e = 0; e < n.length; e++) t[n[e]] = !0;
	return t;
}, xD = /\s+/, SD = (e, t) => {
	let { parseClassName: n, getClassGroupId: r, getConflictingClassGroupIds: i, sortModifiers: a, postfixLookupClassGroupIds: o } = t, s = [], c = e.trim().split(xD), l = "";
	for (let e = c.length - 1; e >= 0; --e) {
		let t = c[e], { isExternal: u, modifiers: d, hasImportantModifier: f, baseClassName: p, maybePostfixModifierPosition: m } = n(t);
		if (u) {
			l = t + (l.length > 0 ? " " + l : l);
			continue;
		}
		let h = !!m, g;
		if (h) {
			g = r(p.substring(0, m));
			let e = g && o[g] ? r(p) : void 0;
			e && e !== g && (g = e, h = !1);
		} else g = r(p);
		if (!g) {
			if (!h || !(g = r(p))) {
				l = t + (l.length > 0 ? " " + l : l);
				continue;
			}
			h = !1;
		}
		let _ = d.length === 0 ? "" : d.length === 1 ? d[0] : a(d).join(":"), v = f ? _ + mD : _, y = v + g;
		if (s.indexOf(y) > -1) continue;
		s.push(y);
		let b = i(g, h);
		for (let e = 0; e < b.length; ++e) {
			let t = b[e];
			s.push(v + t);
		}
		l = t + (l.length > 0 ? " " + l : l);
	}
	return l;
}, CD = (...e) => {
	let t = 0, n, r, i = "";
	for (; t < e.length;) (n = e[t++]) && (r = wD(n)) && (i && (i += " "), i += r);
	return i;
}, wD = (e) => {
	if (typeof e == "string") return e;
	let t, n = "";
	for (let r = 0; r < e.length; r++) e[r] && (t = wD(e[r])) && (n && (n += " "), n += t);
	return n;
}, TD = (e, ...t) => {
	let n, r, i, a, o = (o) => (n = ((e) => ({
		cache: pD(e.cacheSize),
		parseClassName: vD(e),
		sortModifiers: yD(e),
		postfixLookupClassGroupIds: bD(e),
		...tD(e)
	}))(t.reduce((e, t) => t(e), e())), r = n.cache.get, i = n.cache.set, a = s, s(o)), s = (e) => {
		let t = r(e);
		if (t) return t;
		let a = SD(e, n);
		return i(e, a), a;
	};
	return a = o, (...e) => a(CD(...e));
}, ED = [], eO = (e) => {
	let t = (t) => t[e] || ED;
	return t.isThemeGetter = !0, t.themeKey = e, t;
}, tO = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, nO = /^\((?:(\w[\w-]*):)?(.+)\)$/i, rO = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, iO = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, aO = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, oO = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, sO = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, cO = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, lO = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, uO = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, dO = (e) => rO.test(e), J = (e) => !!e && !Number.isNaN(Number(e)), fO = (e) => !!e && Number.isInteger(Number(e)), pO = (e) => e.endsWith("%") && J(e.slice(0, -1)), mO = (e) => iO.test(e), hO = () => !0, gO = (e) => (aO.test(e) || oO.test(e)) && !sO.test(e), _O = (e) => cO.test(e) && !sO.test(e), vO = () => !1, yO = (e) => lO.test(e), bO = (e) => uO.test(e), xO = (e) => !Y(e) && !X(e), SO = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), CO = (e) => pk(e, _k, vO), Y = (e) => tO.test(e), wO = (e) => pk(e, vk, gO), TO = (e) => pk(e, yk, _O), EO = (e) => pk(e, bk, J), ek = (e) => pk(e, Sk, hO), tk = (e) => pk(e, xk, vO), nk = (e) => pk(e, hk, vO), rk = (e) => pk(e, gk, bO), ik = (e) => pk(e, Ck, yO), X = (e) => nO.test(e), ak = (e) => mk(e, vk), ok = (e) => mk(e, yk, !0), sk = (e) => mk(e, xk), ck = (e) => mk(e, hk), lk = (e) => mk(e, _k), uk = (e) => mk(e, gk), dk = (e) => mk(e, Ck, !0), fk = (e) => mk(e, Sk, !0), pk = (e, t, n) => {
	let r = tO.exec(e);
	return r ? r[1] ? t(r[1]) : n(r[2]) : !1;
}, mk = (e, t, n = !1) => {
	let r = nO.exec(e);
	return r ? r[1] ? t(r[1]) : n : !1;
}, hk = (e) => e === "position" || e === "percentage", gk = (e) => e === "image" || e === "url", _k = (e) => e === "length" || e === "size" || e === "bg-size", vk = (e) => e === "length", yk = (e) => e !== "color", bk = (e) => e === "number", xk = (e) => e === "family-name", Sk = (e) => e === "number" || e === "weight", Ck = (e) => e === "shadow", wk = /*#__PURE__*/ TD(() => {
	let e = eO("color"), t = eO("font"), n = eO("text"), r = eO("font-weight"), i = eO("tracking"), a = eO("leading"), o = eO("breakpoint"), s = eO("container"), c = eO("spacing"), l = eO("radius"), u = eO("shadow"), d = eO("inset-shadow"), f = eO("text-shadow"), p = eO("drop-shadow"), m = eO("blur"), h = eO("perspective"), g = eO("aspect"), _ = eO("ease"), v = eO("animate"), y = () => [
		"auto",
		"avoid",
		"all",
		"avoid-page",
		"page",
		"left",
		"right",
		"column"
	], b = () => [
		"center",
		"top",
		"bottom",
		"left",
		"right",
		"top-left",
		"left-top",
		"top-right",
		"right-top",
		"bottom-right",
		"right-bottom",
		"bottom-left",
		"left-bottom"
	], x = () => [
		...b(),
		X,
		Y
	], S = () => [
		"auto",
		"hidden",
		"clip",
		"visible",
		"scroll"
	], C = () => [
		"auto",
		"contain",
		"none"
	], w = () => [
		X,
		Y,
		c
	], T = () => [
		dO,
		"full",
		"auto",
		...w()
	], E = () => [
		fO,
		"none",
		"subgrid",
		X,
		Y
	], D = () => [
		"auto",
		{ span: [
			"full",
			fO,
			X,
			Y
		] },
		fO,
		X,
		Y
	], O = () => [
		fO,
		"auto",
		X,
		Y
	], k = () => [
		"auto",
		"min",
		"max",
		"fr",
		J,
		X,
		Y
	], ee = () => [
		"start",
		"end",
		"center",
		"between",
		"around",
		"evenly",
		"stretch",
		"baseline",
		"center-safe",
		"end-safe"
	], A = () => [
		"start",
		"end",
		"center",
		"stretch",
		"center-safe",
		"end-safe"
	], j = () => ["auto", ...w()], M = () => [
		dO,
		"auto",
		"full",
		"dvw",
		"dvh",
		"lvw",
		"lvh",
		"svw",
		"svh",
		"min",
		"max",
		"fit",
		...w()
	], te = () => [
		s,
		dO,
		"screen",
		"full",
		"dvw",
		"lvw",
		"svw",
		"min",
		"max",
		"fit",
		...w()
	], ne = () => [
		dO,
		"screen",
		"full",
		"lh",
		"dvh",
		"lvh",
		"svh",
		"min",
		"max",
		"fit",
		...w()
	], N = () => [
		e,
		X,
		Y
	], re = () => [
		...b(),
		ck,
		nk,
		{ position: [X, Y] }
	], ie = () => ["no-repeat", { repeat: [
		"",
		"x",
		"y",
		"space",
		"round"
	] }], ae = () => [
		"auto",
		"cover",
		"contain",
		lk,
		CO,
		{ size: [X, Y] }
	], oe = () => [
		pO,
		ak,
		wO
	], se = () => [
		"",
		"none",
		"full",
		l,
		X,
		Y
	], ce = () => [
		"",
		J,
		ak,
		wO
	], le = () => [
		"solid",
		"dashed",
		"dotted",
		"double"
	], ue = () => [
		"normal",
		"multiply",
		"screen",
		"overlay",
		"darken",
		"lighten",
		"color-dodge",
		"color-burn",
		"hard-light",
		"soft-light",
		"difference",
		"exclusion",
		"hue",
		"saturation",
		"color",
		"luminosity"
	], de = () => [
		J,
		pO,
		ok,
		TO
	], fe = () => [
		"",
		"none",
		m,
		X,
		Y
	], pe = () => [
		"none",
		J,
		X,
		Y
	], me = () => [
		"none",
		J,
		X,
		Y
	], P = () => [
		J,
		X,
		Y
	], F = () => [
		dO,
		"full",
		...w()
	];
	return {
		cacheSize: 500,
		theme: {
			animate: [
				"spin",
				"ping",
				"pulse",
				"bounce"
			],
			aspect: ["video"],
			blur: [mO],
			breakpoint: [mO],
			color: [hO],
			container: [mO],
			"drop-shadow": [mO],
			ease: [
				"in",
				"out",
				"in-out"
			],
			font: [xO],
			"font-weight": [
				"thin",
				"extralight",
				"light",
				"normal",
				"medium",
				"semibold",
				"bold",
				"extrabold",
				"black"
			],
			"inset-shadow": [mO],
			leading: [
				"none",
				"tight",
				"snug",
				"normal",
				"relaxed",
				"loose"
			],
			perspective: [
				"dramatic",
				"near",
				"normal",
				"midrange",
				"distant",
				"none"
			],
			radius: [mO],
			shadow: [mO],
			spacing: ["px", J],
			text: [mO],
			"text-shadow": [mO],
			tracking: [
				"tighter",
				"tight",
				"normal",
				"wide",
				"wider",
				"widest"
			]
		},
		classGroups: {
			aspect: [{ aspect: [
				"auto",
				"square",
				dO,
				Y,
				X,
				g
			] }],
			container: ["container"],
			"container-type": [{ "@container": [
				"",
				"normal",
				"size",
				X,
				Y
			] }],
			"container-named": [SO],
			columns: [{ columns: [
				J,
				"auto",
				Y,
				X,
				s
			] }],
			"break-after": [{ "break-after": y() }],
			"break-before": [{ "break-before": y() }],
			"break-inside": [{ "break-inside": [
				"auto",
				"avoid",
				"avoid-page",
				"avoid-column"
			] }],
			"box-decoration": [{ "box-decoration": ["slice", "clone"] }],
			box: [{ box: ["border", "content"] }],
			display: [
				"block",
				"inline-block",
				"inline",
				"flex",
				"inline-flex",
				"table",
				"inline-table",
				"table-caption",
				"table-cell",
				"table-column",
				"table-column-group",
				"table-footer-group",
				"table-header-group",
				"table-row-group",
				"table-row",
				"flow-root",
				"grid",
				"inline-grid",
				"contents",
				"list-item",
				"hidden"
			],
			sr: ["sr-only"],
			"not-sr": ["not-sr-only"],
			float: [{ float: [
				"right",
				"left",
				"none",
				"start",
				"end"
			] }],
			clear: [{ clear: [
				"left",
				"right",
				"both",
				"none",
				"start",
				"end"
			] }],
			isolation: ["isolate", "isolation-auto"],
			contain: [{ contain: [
				"none",
				"content",
				"strict",
				X,
				Y
			] }],
			"contain-size": [{ contain: ["size", "inline-size"] }],
			"contain-layout": ["contain-layout"],
			"contain-paint": ["contain-paint"],
			"contain-style": ["contain-style"],
			"object-fit": [{ object: [
				"contain",
				"cover",
				"fill",
				"none",
				"scale-down"
			] }],
			"object-position": [{ object: x() }],
			overflow: [{ overflow: S() }],
			"overflow-x": [{ "overflow-x": S() }],
			"overflow-y": [{ "overflow-y": S() }],
			overscroll: [{ overscroll: C() }],
			"overscroll-x": [{ "overscroll-x": C() }],
			"overscroll-y": [{ "overscroll-y": C() }],
			position: [
				"static",
				"fixed",
				"absolute",
				"relative",
				"sticky"
			],
			inset: [{ inset: T() }],
			"inset-x": [{ "inset-x": T() }],
			"inset-y": [{ "inset-y": T() }],
			start: [{
				"inset-s": T(),
				start: T()
			}],
			end: [{
				"inset-e": T(),
				end: T()
			}],
			"inset-bs": [{ "inset-bs": T() }],
			"inset-be": [{ "inset-be": T() }],
			top: [{ top: T() }],
			right: [{ right: T() }],
			bottom: [{ bottom: T() }],
			left: [{ left: T() }],
			visibility: [
				"visible",
				"invisible",
				"collapse"
			],
			z: [{ z: [
				fO,
				"auto",
				X,
				Y
			] }],
			basis: [{ basis: [
				dO,
				"full",
				"auto",
				s,
				...w()
			] }],
			"flex-direction": [{ flex: [
				"row",
				"row-reverse",
				"col",
				"col-reverse"
			] }],
			"flex-wrap": [{ flex: [
				"nowrap",
				"wrap",
				"wrap-reverse"
			] }],
			flex: [{ flex: [
				J,
				dO,
				"auto",
				"initial",
				"none",
				X,
				Y
			] }],
			grow: [{ grow: [
				"",
				J,
				X,
				Y
			] }],
			shrink: [{ shrink: [
				"",
				J,
				X,
				Y
			] }],
			order: [{ order: [
				fO,
				"first",
				"last",
				"none",
				X,
				Y
			] }],
			"grid-cols": [{ "grid-cols": E() }],
			"col-start-end": [{ col: D() }],
			"col-start": [{ "col-start": O() }],
			"col-end": [{ "col-end": O() }],
			"grid-rows": [{ "grid-rows": E() }],
			"row-start-end": [{ row: D() }],
			"row-start": [{ "row-start": O() }],
			"row-end": [{ "row-end": O() }],
			"grid-flow": [{ "grid-flow": [
				"row",
				"col",
				"dense",
				"row-dense",
				"col-dense"
			] }],
			"auto-cols": [{ "auto-cols": k() }],
			"auto-rows": [{ "auto-rows": k() }],
			gap: [{ gap: w() }],
			"gap-x": [{ "gap-x": w() }],
			"gap-y": [{ "gap-y": w() }],
			"justify-content": [{ justify: [...ee(), "normal"] }],
			"justify-items": [{ "justify-items": [...A(), "normal"] }],
			"justify-self": [{ "justify-self": ["auto", ...A()] }],
			"align-content": [{ content: ["normal", ...ee()] }],
			"align-items": [{ items: [...A(), { baseline: ["", "last"] }] }],
			"align-self": [{ self: [
				"auto",
				...A(),
				{ baseline: ["", "last"] }
			] }],
			"place-content": [{ "place-content": ee() }],
			"place-items": [{ "place-items": [...A(), "baseline"] }],
			"place-self": [{ "place-self": ["auto", ...A()] }],
			p: [{ p: w() }],
			px: [{ px: w() }],
			py: [{ py: w() }],
			ps: [{ ps: w() }],
			pe: [{ pe: w() }],
			pbs: [{ pbs: w() }],
			pbe: [{ pbe: w() }],
			pt: [{ pt: w() }],
			pr: [{ pr: w() }],
			pb: [{ pb: w() }],
			pl: [{ pl: w() }],
			m: [{ m: j() }],
			mx: [{ mx: j() }],
			my: [{ my: j() }],
			ms: [{ ms: j() }],
			me: [{ me: j() }],
			mbs: [{ mbs: j() }],
			mbe: [{ mbe: j() }],
			mt: [{ mt: j() }],
			mr: [{ mr: j() }],
			mb: [{ mb: j() }],
			ml: [{ ml: j() }],
			"space-x": [{ "space-x": w() }],
			"space-x-reverse": ["space-x-reverse"],
			"space-y": [{ "space-y": w() }],
			"space-y-reverse": ["space-y-reverse"],
			size: [{ size: M() }],
			"inline-size": [{ inline: ["auto", ...te()] }],
			"min-inline-size": [{ "min-inline": ["auto", ...te()] }],
			"max-inline-size": [{ "max-inline": ["none", ...te()] }],
			"block-size": [{ block: ["auto", ...ne()] }],
			"min-block-size": [{ "min-block": ["auto", ...ne()] }],
			"max-block-size": [{ "max-block": ["none", ...ne()] }],
			w: [{ w: [
				s,
				"screen",
				...M()
			] }],
			"min-w": [{ "min-w": [
				s,
				"screen",
				"none",
				...M()
			] }],
			"max-w": [{ "max-w": [
				s,
				"screen",
				"none",
				"prose",
				{ screen: [o] },
				...M()
			] }],
			h: [{ h: [
				"screen",
				"lh",
				...M()
			] }],
			"min-h": [{ "min-h": [
				"screen",
				"lh",
				"none",
				...M()
			] }],
			"max-h": [{ "max-h": [
				"screen",
				"lh",
				"none",
				...M()
			] }],
			"font-size": [{ text: [
				"base",
				n,
				ak,
				wO
			] }],
			"font-smoothing": ["antialiased", "subpixel-antialiased"],
			"font-style": ["italic", "not-italic"],
			"font-weight": [{ font: [
				r,
				fk,
				ek
			] }],
			"font-stretch": [{ "font-stretch": [
				"ultra-condensed",
				"extra-condensed",
				"condensed",
				"semi-condensed",
				"normal",
				"semi-expanded",
				"expanded",
				"extra-expanded",
				"ultra-expanded",
				pO,
				X,
				Y
			] }],
			"font-family": [{ font: [
				sk,
				tk,
				t
			] }],
			"font-features": [{ "font-features": [X, Y] }],
			"fvn-normal": ["normal-nums"],
			"fvn-ordinal": ["ordinal"],
			"fvn-slashed-zero": ["slashed-zero"],
			"fvn-figure": ["lining-nums", "oldstyle-nums"],
			"fvn-spacing": ["proportional-nums", "tabular-nums"],
			"fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
			tracking: [{ tracking: [
				i,
				X,
				Y
			] }],
			"line-clamp": [{ "line-clamp": [
				J,
				"none",
				X,
				Y
			] }],
			leading: [{ leading: [
				"none",
				a,
				...w()
			] }],
			"list-image": [{ "list-image": [
				"none",
				X,
				Y
			] }],
			"list-style-position": [{ list: ["inside", "outside"] }],
			"list-style-type": [{ list: [
				"disc",
				"decimal",
				"none",
				X,
				Y
			] }],
			"text-alignment": [{ text: [
				"left",
				"center",
				"right",
				"justify",
				"start",
				"end"
			] }],
			"placeholder-color": [{ placeholder: N() }],
			"text-color": [{ text: N() }],
			"text-decoration": [
				"underline",
				"overline",
				"line-through",
				"no-underline"
			],
			"text-decoration-style": [{ decoration: [...le(), "wavy"] }],
			"text-decoration-thickness": [{ decoration: [
				J,
				"from-font",
				"auto",
				ak,
				ck,
				wO
			] }],
			"text-decoration-color": [{ decoration: N() }],
			"underline-offset": [{ "underline-offset": [
				J,
				"auto",
				X,
				Y
			] }],
			"text-transform": [
				"uppercase",
				"lowercase",
				"capitalize",
				"normal-case"
			],
			"text-overflow": ["text-ellipsis", "text-clip"],
			truncate: ["truncate"],
			"text-wrap": [{ text: [
				"wrap",
				"nowrap",
				"balance",
				"pretty"
			] }],
			indent: [{ indent: w() }],
			"tab-size": [{ tab: [
				fO,
				X,
				Y
			] }],
			"vertical-align": [{ align: [
				"baseline",
				"top",
				"middle",
				"bottom",
				"text-top",
				"text-bottom",
				"sub",
				"super",
				X,
				Y
			] }],
			whitespace: [{ whitespace: [
				"normal",
				"nowrap",
				"pre",
				"pre-line",
				"pre-wrap",
				"break-spaces"
			] }],
			break: [{ break: [
				"normal",
				"words",
				"all",
				"keep"
			] }],
			wrap: [{ wrap: [
				"break-word",
				"anywhere",
				"normal"
			] }],
			hyphens: [{ hyphens: [
				"none",
				"manual",
				"auto"
			] }],
			content: [{ content: [
				"none",
				X,
				Y
			] }],
			"bg-attachment": [{ bg: [
				"fixed",
				"local",
				"scroll"
			] }],
			"bg-clip": [{ "bg-clip": [
				"border",
				"padding",
				"content",
				"text"
			] }],
			"bg-origin": [{ "bg-origin": [
				"border",
				"padding",
				"content"
			] }],
			"bg-position": [{ bg: re() }],
			"bg-repeat": [{ bg: ie() }],
			"bg-size": [{ bg: ae() }],
			"bg-image": [{ bg: [
				"none",
				{
					linear: [
						{ to: [
							"t",
							"tr",
							"r",
							"br",
							"b",
							"bl",
							"l",
							"tl"
						] },
						fO,
						X,
						Y
					],
					radial: [
						"",
						X,
						Y
					],
					conic: [
						"",
						fO,
						X,
						Y
					]
				},
				uk,
				rk
			] }],
			"bg-color": [{ bg: N() }],
			"gradient-from-pos": [{ from: oe() }],
			"gradient-via-pos": [{ via: oe() }],
			"gradient-to-pos": [{ to: oe() }],
			"gradient-from": [{ from: N() }],
			"gradient-via": [{ via: N() }],
			"gradient-to": [{ to: N() }],
			rounded: [{ rounded: se() }],
			"rounded-s": [{ "rounded-s": se() }],
			"rounded-e": [{ "rounded-e": se() }],
			"rounded-t": [{ "rounded-t": se() }],
			"rounded-r": [{ "rounded-r": se() }],
			"rounded-b": [{ "rounded-b": se() }],
			"rounded-l": [{ "rounded-l": se() }],
			"rounded-ss": [{ "rounded-ss": se() }],
			"rounded-se": [{ "rounded-se": se() }],
			"rounded-ee": [{ "rounded-ee": se() }],
			"rounded-es": [{ "rounded-es": se() }],
			"rounded-tl": [{ "rounded-tl": se() }],
			"rounded-tr": [{ "rounded-tr": se() }],
			"rounded-br": [{ "rounded-br": se() }],
			"rounded-bl": [{ "rounded-bl": se() }],
			"border-w": [{ border: ce() }],
			"border-w-x": [{ "border-x": ce() }],
			"border-w-y": [{ "border-y": ce() }],
			"border-w-s": [{ "border-s": ce() }],
			"border-w-e": [{ "border-e": ce() }],
			"border-w-bs": [{ "border-bs": ce() }],
			"border-w-be": [{ "border-be": ce() }],
			"border-w-t": [{ "border-t": ce() }],
			"border-w-r": [{ "border-r": ce() }],
			"border-w-b": [{ "border-b": ce() }],
			"border-w-l": [{ "border-l": ce() }],
			"divide-x": [{ "divide-x": ce() }],
			"divide-x-reverse": ["divide-x-reverse"],
			"divide-y": [{ "divide-y": ce() }],
			"divide-y-reverse": ["divide-y-reverse"],
			"border-style": [{ border: [
				...le(),
				"hidden",
				"none"
			] }],
			"divide-style": [{ divide: [
				...le(),
				"hidden",
				"none"
			] }],
			"border-color": [{ border: N() }],
			"border-color-x": [{ "border-x": N() }],
			"border-color-y": [{ "border-y": N() }],
			"border-color-s": [{ "border-s": N() }],
			"border-color-e": [{ "border-e": N() }],
			"border-color-bs": [{ "border-bs": N() }],
			"border-color-be": [{ "border-be": N() }],
			"border-color-t": [{ "border-t": N() }],
			"border-color-r": [{ "border-r": N() }],
			"border-color-b": [{ "border-b": N() }],
			"border-color-l": [{ "border-l": N() }],
			"divide-color": [{ divide: N() }],
			"outline-style": [{ outline: [
				...le(),
				"none",
				"hidden"
			] }],
			"outline-offset": [{ "outline-offset": [
				J,
				X,
				Y
			] }],
			"outline-w": [{ outline: [
				"",
				J,
				ak,
				wO
			] }],
			"outline-color": [{ outline: N() }],
			shadow: [{ shadow: [
				"",
				"inner",
				"none",
				u,
				dk,
				ik
			] }],
			"shadow-color": [{ shadow: N() }],
			"inset-shadow": [{ "inset-shadow": [
				"none",
				d,
				dk,
				ik
			] }],
			"inset-shadow-color": [{ "inset-shadow": N() }],
			"ring-w": [{ ring: ce() }],
			"ring-w-inset": ["ring-inset"],
			"ring-color": [{ ring: N() }],
			"ring-offset-w": [{ "ring-offset": [J, wO] }],
			"ring-offset-color": [{ "ring-offset": N() }],
			"inset-ring-w": [{ "inset-ring": ce() }],
			"inset-ring-color": [{ "inset-ring": N() }],
			"text-shadow": [{ "text-shadow": [
				"none",
				f,
				dk,
				ik
			] }],
			"text-shadow-color": [{ "text-shadow": N() }],
			opacity: [{ opacity: [
				J,
				X,
				Y
			] }],
			"mix-blend": [{ "mix-blend": [
				...ue(),
				"plus-darker",
				"plus-lighter"
			] }],
			"bg-blend": [{ "bg-blend": ue() }],
			"mask-clip": [{ "mask-clip": [
				"border",
				"padding",
				"content",
				"fill",
				"stroke",
				"view"
			] }, "mask-no-clip"],
			"mask-composite": [{ mask: [
				"add",
				"subtract",
				"intersect",
				"exclude"
			] }],
			"mask-image-linear-pos": [{ "mask-linear": [
				J,
				X,
				Y
			] }],
			"mask-image-linear-from-pos": [{ "mask-linear-from": de() }],
			"mask-image-linear-to-pos": [{ "mask-linear-to": de() }],
			"mask-image-linear-from-color": [{ "mask-linear-from": N() }],
			"mask-image-linear-to-color": [{ "mask-linear-to": N() }],
			"mask-image-t-from-pos": [{ "mask-t-from": de() }],
			"mask-image-t-to-pos": [{ "mask-t-to": de() }],
			"mask-image-t-from-color": [{ "mask-t-from": N() }],
			"mask-image-t-to-color": [{ "mask-t-to": N() }],
			"mask-image-r-from-pos": [{ "mask-r-from": de() }],
			"mask-image-r-to-pos": [{ "mask-r-to": de() }],
			"mask-image-r-from-color": [{ "mask-r-from": N() }],
			"mask-image-r-to-color": [{ "mask-r-to": N() }],
			"mask-image-b-from-pos": [{ "mask-b-from": de() }],
			"mask-image-b-to-pos": [{ "mask-b-to": de() }],
			"mask-image-b-from-color": [{ "mask-b-from": N() }],
			"mask-image-b-to-color": [{ "mask-b-to": N() }],
			"mask-image-l-from-pos": [{ "mask-l-from": de() }],
			"mask-image-l-to-pos": [{ "mask-l-to": de() }],
			"mask-image-l-from-color": [{ "mask-l-from": N() }],
			"mask-image-l-to-color": [{ "mask-l-to": N() }],
			"mask-image-x-from-pos": [{ "mask-x-from": de() }],
			"mask-image-x-to-pos": [{ "mask-x-to": de() }],
			"mask-image-x-from-color": [{ "mask-x-from": N() }],
			"mask-image-x-to-color": [{ "mask-x-to": N() }],
			"mask-image-y-from-pos": [{ "mask-y-from": de() }],
			"mask-image-y-to-pos": [{ "mask-y-to": de() }],
			"mask-image-y-from-color": [{ "mask-y-from": N() }],
			"mask-image-y-to-color": [{ "mask-y-to": N() }],
			"mask-image-radial": [{ "mask-radial": [X, Y] }],
			"mask-image-radial-from-pos": [{ "mask-radial-from": de() }],
			"mask-image-radial-to-pos": [{ "mask-radial-to": de() }],
			"mask-image-radial-from-color": [{ "mask-radial-from": N() }],
			"mask-image-radial-to-color": [{ "mask-radial-to": N() }],
			"mask-image-radial-shape": [{ mask: ["circle", "ellipse"] }],
			"mask-image-radial-size": [{ "mask-radial": [{
				closest: ["side", "corner"],
				farthest: ["side", "corner"]
			}] }],
			"mask-image-radial-pos": [{ "mask-radial-at": x() }],
			"mask-image-conic-pos": [{ "mask-conic": [
				J,
				X,
				Y
			] }],
			"mask-image-conic-from-pos": [{ "mask-conic-from": de() }],
			"mask-image-conic-to-pos": [{ "mask-conic-to": de() }],
			"mask-image-conic-from-color": [{ "mask-conic-from": N() }],
			"mask-image-conic-to-color": [{ "mask-conic-to": N() }],
			"mask-mode": [{ mask: [
				"alpha",
				"luminance",
				"match"
			] }],
			"mask-origin": [{ "mask-origin": [
				"border",
				"padding",
				"content",
				"fill",
				"stroke",
				"view"
			] }],
			"mask-position": [{ mask: re() }],
			"mask-repeat": [{ mask: ie() }],
			"mask-size": [{ mask: ae() }],
			"mask-type": [{ "mask-type": ["alpha", "luminance"] }],
			"mask-image": [{ mask: [
				"none",
				X,
				Y
			] }],
			filter: [{ filter: [
				"",
				"none",
				X,
				Y
			] }],
			blur: [{ blur: fe() }],
			brightness: [{ brightness: [
				J,
				X,
				Y
			] }],
			contrast: [{ contrast: [
				J,
				X,
				Y
			] }],
			"drop-shadow": [{ "drop-shadow": [
				"",
				"none",
				p,
				dk,
				ik
			] }],
			"drop-shadow-color": [{ "drop-shadow": N() }],
			grayscale: [{ grayscale: [
				"",
				J,
				X,
				Y
			] }],
			"hue-rotate": [{ "hue-rotate": [
				J,
				X,
				Y
			] }],
			invert: [{ invert: [
				"",
				J,
				X,
				Y
			] }],
			saturate: [{ saturate: [
				J,
				X,
				Y
			] }],
			sepia: [{ sepia: [
				"",
				J,
				X,
				Y
			] }],
			"backdrop-filter": [{ "backdrop-filter": [
				"",
				"none",
				X,
				Y
			] }],
			"backdrop-blur": [{ "backdrop-blur": fe() }],
			"backdrop-brightness": [{ "backdrop-brightness": [
				J,
				X,
				Y
			] }],
			"backdrop-contrast": [{ "backdrop-contrast": [
				J,
				X,
				Y
			] }],
			"backdrop-grayscale": [{ "backdrop-grayscale": [
				"",
				J,
				X,
				Y
			] }],
			"backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
				J,
				X,
				Y
			] }],
			"backdrop-invert": [{ "backdrop-invert": [
				"",
				J,
				X,
				Y
			] }],
			"backdrop-opacity": [{ "backdrop-opacity": [
				J,
				X,
				Y
			] }],
			"backdrop-saturate": [{ "backdrop-saturate": [
				J,
				X,
				Y
			] }],
			"backdrop-sepia": [{ "backdrop-sepia": [
				"",
				J,
				X,
				Y
			] }],
			"border-collapse": [{ border: ["collapse", "separate"] }],
			"border-spacing": [{ "border-spacing": w() }],
			"border-spacing-x": [{ "border-spacing-x": w() }],
			"border-spacing-y": [{ "border-spacing-y": w() }],
			"table-layout": [{ table: ["auto", "fixed"] }],
			caption: [{ caption: ["top", "bottom"] }],
			transition: [{ transition: [
				"",
				"all",
				"colors",
				"opacity",
				"shadow",
				"transform",
				"none",
				X,
				Y
			] }],
			"transition-behavior": [{ transition: ["normal", "discrete"] }],
			duration: [{ duration: [
				J,
				"initial",
				X,
				Y
			] }],
			ease: [{ ease: [
				"linear",
				"initial",
				_,
				X,
				Y
			] }],
			delay: [{ delay: [
				J,
				X,
				Y
			] }],
			animate: [{ animate: [
				"none",
				v,
				X,
				Y
			] }],
			backface: [{ backface: ["hidden", "visible"] }],
			perspective: [{ perspective: [
				h,
				X,
				Y
			] }],
			"perspective-origin": [{ "perspective-origin": x() }],
			rotate: [{ rotate: pe() }],
			"rotate-x": [{ "rotate-x": pe() }],
			"rotate-y": [{ "rotate-y": pe() }],
			"rotate-z": [{ "rotate-z": pe() }],
			scale: [{ scale: me() }],
			"scale-x": [{ "scale-x": me() }],
			"scale-y": [{ "scale-y": me() }],
			"scale-z": [{ "scale-z": me() }],
			"scale-3d": ["scale-3d"],
			skew: [{ skew: P() }],
			"skew-x": [{ "skew-x": P() }],
			"skew-y": [{ "skew-y": P() }],
			transform: [{ transform: [
				X,
				Y,
				"",
				"none",
				"gpu",
				"cpu"
			] }],
			"transform-origin": [{ origin: x() }],
			"transform-style": [{ transform: ["3d", "flat"] }],
			"transform-box": [{ transform: [
				"content",
				"border",
				"fill",
				"stroke",
				"view"
			] }],
			translate: [{ translate: F() }],
			"translate-x": [{ "translate-x": F() }],
			"translate-y": [{ "translate-y": F() }],
			"translate-z": [{ "translate-z": F() }],
			"translate-none": ["translate-none"],
			"translate-3d": ["translate-3d"],
			zoom: [{ zoom: [
				fO,
				X,
				Y
			] }],
			accent: [{ accent: N() }],
			appearance: [{ appearance: ["none", "auto"] }],
			"caret-color": [{ caret: N() }],
			"color-scheme": [{ scheme: [
				"normal",
				"dark",
				"light",
				"light-dark",
				"only-dark",
				"only-light"
			] }],
			cursor: [{ cursor: [
				"auto",
				"default",
				"pointer",
				"wait",
				"text",
				"move",
				"help",
				"not-allowed",
				"none",
				"context-menu",
				"progress",
				"cell",
				"crosshair",
				"vertical-text",
				"alias",
				"copy",
				"no-drop",
				"grab",
				"grabbing",
				"all-scroll",
				"col-resize",
				"row-resize",
				"n-resize",
				"e-resize",
				"s-resize",
				"w-resize",
				"ne-resize",
				"nw-resize",
				"se-resize",
				"sw-resize",
				"ew-resize",
				"ns-resize",
				"nesw-resize",
				"nwse-resize",
				"zoom-in",
				"zoom-out",
				X,
				Y
			] }],
			"field-sizing": [{ "field-sizing": ["fixed", "content"] }],
			"pointer-events": [{ "pointer-events": ["auto", "none"] }],
			resize: [{ resize: [
				"none",
				"",
				"y",
				"x"
			] }],
			"scroll-behavior": [{ scroll: ["auto", "smooth"] }],
			"scrollbar-thumb-color": [{ "scrollbar-thumb": N() }],
			"scrollbar-track-color": [{ "scrollbar-track": N() }],
			"scrollbar-gutter": [{ "scrollbar-gutter": [
				"auto",
				"stable",
				"both"
			] }],
			"scrollbar-w": [{ scrollbar: [
				"auto",
				"thin",
				"none"
			] }],
			"scroll-m": [{ "scroll-m": w() }],
			"scroll-mx": [{ "scroll-mx": w() }],
			"scroll-my": [{ "scroll-my": w() }],
			"scroll-ms": [{ "scroll-ms": w() }],
			"scroll-me": [{ "scroll-me": w() }],
			"scroll-mbs": [{ "scroll-mbs": w() }],
			"scroll-mbe": [{ "scroll-mbe": w() }],
			"scroll-mt": [{ "scroll-mt": w() }],
			"scroll-mr": [{ "scroll-mr": w() }],
			"scroll-mb": [{ "scroll-mb": w() }],
			"scroll-ml": [{ "scroll-ml": w() }],
			"scroll-p": [{ "scroll-p": w() }],
			"scroll-px": [{ "scroll-px": w() }],
			"scroll-py": [{ "scroll-py": w() }],
			"scroll-ps": [{ "scroll-ps": w() }],
			"scroll-pe": [{ "scroll-pe": w() }],
			"scroll-pbs": [{ "scroll-pbs": w() }],
			"scroll-pbe": [{ "scroll-pbe": w() }],
			"scroll-pt": [{ "scroll-pt": w() }],
			"scroll-pr": [{ "scroll-pr": w() }],
			"scroll-pb": [{ "scroll-pb": w() }],
			"scroll-pl": [{ "scroll-pl": w() }],
			"snap-align": [{ snap: [
				"start",
				"end",
				"center",
				"align-none"
			] }],
			"snap-stop": [{ snap: ["normal", "always"] }],
			"snap-type": [{ snap: [
				"none",
				"x",
				"y",
				"both"
			] }],
			"snap-strictness": [{ snap: ["mandatory", "proximity"] }],
			touch: [{ touch: [
				"auto",
				"none",
				"manipulation"
			] }],
			"touch-x": [{ "touch-pan": [
				"x",
				"left",
				"right"
			] }],
			"touch-y": [{ "touch-pan": [
				"y",
				"up",
				"down"
			] }],
			"touch-pz": ["touch-pinch-zoom"],
			select: [{ select: [
				"none",
				"text",
				"all",
				"auto"
			] }],
			"will-change": [{ "will-change": [
				"auto",
				"scroll",
				"contents",
				"transform",
				X,
				Y
			] }],
			fill: [{ fill: ["none", ...N()] }],
			"stroke-w": [{ stroke: [
				J,
				ak,
				wO,
				EO
			] }],
			stroke: [{ stroke: ["none", ...N()] }],
			"forced-color-adjust": [{ "forced-color-adjust": ["auto", "none"] }]
		},
		conflictingClassGroups: {
			"container-named": ["container-type"],
			overflow: ["overflow-x", "overflow-y"],
			overscroll: ["overscroll-x", "overscroll-y"],
			inset: [
				"inset-x",
				"inset-y",
				"inset-bs",
				"inset-be",
				"start",
				"end",
				"top",
				"right",
				"bottom",
				"left"
			],
			"inset-x": [
				"start",
				"end",
				"right",
				"left"
			],
			"inset-y": [
				"inset-bs",
				"inset-be",
				"top",
				"bottom"
			],
			flex: [
				"basis",
				"grow",
				"shrink"
			],
			gap: ["gap-x", "gap-y"],
			"place-content": ["align-content", "justify-content"],
			"place-items": ["align-items", "justify-items"],
			"place-self": ["align-self", "justify-self"],
			p: [
				"px",
				"py",
				"ps",
				"pe",
				"pbs",
				"pbe",
				"pt",
				"pr",
				"pb",
				"pl"
			],
			px: [
				"ps",
				"pe",
				"pr",
				"pl"
			],
			py: [
				"pbs",
				"pbe",
				"pt",
				"pb"
			],
			m: [
				"mx",
				"my",
				"ms",
				"me",
				"mbs",
				"mbe",
				"mt",
				"mr",
				"mb",
				"ml"
			],
			mx: [
				"ms",
				"me",
				"mr",
				"ml"
			],
			my: [
				"mbs",
				"mbe",
				"mt",
				"mb"
			],
			size: ["w", "h"],
			"font-size": ["leading"],
			"fvn-normal": [
				"fvn-ordinal",
				"fvn-slashed-zero",
				"fvn-figure",
				"fvn-spacing",
				"fvn-fraction"
			],
			"fvn-ordinal": ["fvn-normal"],
			"fvn-slashed-zero": ["fvn-normal"],
			"fvn-figure": ["fvn-normal"],
			"fvn-spacing": ["fvn-normal"],
			"fvn-fraction": ["fvn-normal"],
			"line-clamp": ["display", "overflow"],
			truncate: [
				"text-overflow",
				"overflow",
				"overflow-x",
				"overflow-y",
				"whitespace"
			],
			sr: /* @__PURE__ */ "not-sr.position.size.w.h.p.px.py.ps.pe.pbs.pbe.pt.pr.pb.pl.m.mx.my.ms.me.mbs.mbe.mt.mr.mb.ml.overflow.overflow-x.overflow-y.whitespace".split("."),
			"not-sr": ["sr"],
			rounded: [
				"rounded-s",
				"rounded-e",
				"rounded-t",
				"rounded-r",
				"rounded-b",
				"rounded-l",
				"rounded-ss",
				"rounded-se",
				"rounded-ee",
				"rounded-es",
				"rounded-tl",
				"rounded-tr",
				"rounded-br",
				"rounded-bl"
			],
			"rounded-s": ["rounded-ss", "rounded-es"],
			"rounded-e": ["rounded-se", "rounded-ee"],
			"rounded-t": ["rounded-tl", "rounded-tr"],
			"rounded-r": ["rounded-tr", "rounded-br"],
			"rounded-b": ["rounded-br", "rounded-bl"],
			"rounded-l": ["rounded-tl", "rounded-bl"],
			"border-spacing": ["border-spacing-x", "border-spacing-y"],
			"border-w": [
				"border-w-x",
				"border-w-y",
				"border-w-s",
				"border-w-e",
				"border-w-bs",
				"border-w-be",
				"border-w-t",
				"border-w-r",
				"border-w-b",
				"border-w-l"
			],
			"border-w-x": [
				"border-w-s",
				"border-w-e",
				"border-w-r",
				"border-w-l"
			],
			"border-w-y": [
				"border-w-bs",
				"border-w-be",
				"border-w-t",
				"border-w-b"
			],
			"border-color": [
				"border-color-x",
				"border-color-y",
				"border-color-s",
				"border-color-e",
				"border-color-bs",
				"border-color-be",
				"border-color-t",
				"border-color-r",
				"border-color-b",
				"border-color-l"
			],
			"border-color-x": [
				"border-color-s",
				"border-color-e",
				"border-color-r",
				"border-color-l"
			],
			"border-color-y": [
				"border-color-bs",
				"border-color-be",
				"border-color-t",
				"border-color-b"
			],
			"mask-image-x-from-pos": ["mask-image-r-from-pos", "mask-image-l-from-pos"],
			"mask-image-x-to-pos": ["mask-image-r-to-pos", "mask-image-l-to-pos"],
			"mask-image-x-from-color": ["mask-image-r-from-color", "mask-image-l-from-color"],
			"mask-image-x-to-color": ["mask-image-r-to-color", "mask-image-l-to-color"],
			"mask-image-y-from-pos": ["mask-image-t-from-pos", "mask-image-b-from-pos"],
			"mask-image-y-to-pos": ["mask-image-t-to-pos", "mask-image-b-to-pos"],
			"mask-image-y-from-color": ["mask-image-t-from-color", "mask-image-b-from-color"],
			"mask-image-y-to-color": ["mask-image-t-to-color", "mask-image-b-to-color"],
			translate: [
				"translate-x",
				"translate-y",
				"translate-none"
			],
			"translate-none": [
				"translate",
				"translate-x",
				"translate-y",
				"translate-z",
				"translate-3d"
			],
			"translate-x": ["translate-none"],
			"translate-y": ["translate-none"],
			"translate-z": ["translate-none"],
			"translate-3d": ["translate-none"],
			"scroll-m": [
				"scroll-mx",
				"scroll-my",
				"scroll-ms",
				"scroll-me",
				"scroll-mbs",
				"scroll-mbe",
				"scroll-mt",
				"scroll-mr",
				"scroll-mb",
				"scroll-ml"
			],
			"scroll-mx": [
				"scroll-ms",
				"scroll-me",
				"scroll-mr",
				"scroll-ml"
			],
			"scroll-my": [
				"scroll-mbs",
				"scroll-mbe",
				"scroll-mt",
				"scroll-mb"
			],
			"scroll-p": [
				"scroll-px",
				"scroll-py",
				"scroll-ps",
				"scroll-pe",
				"scroll-pbs",
				"scroll-pbe",
				"scroll-pt",
				"scroll-pr",
				"scroll-pb",
				"scroll-pl"
			],
			"scroll-px": [
				"scroll-ps",
				"scroll-pe",
				"scroll-pr",
				"scroll-pl"
			],
			"scroll-py": [
				"scroll-pbs",
				"scroll-pbe",
				"scroll-pt",
				"scroll-pb"
			],
			contain: [
				"contain-size",
				"contain-layout",
				"contain-paint",
				"contain-style"
			],
			"contain-size": ["contain"],
			"contain-layout": ["contain"],
			"contain-paint": ["contain"],
			"contain-style": ["contain"],
			touch: [
				"touch-x",
				"touch-y",
				"touch-pz"
			],
			"touch-x": ["touch"],
			"touch-y": ["touch"],
			"touch-pz": ["touch"]
		},
		conflictingClassGroupModifiers: { "font-size": ["leading"] },
		postfixLookupClassGroups: ["container-type"],
		orderSensitiveModifiers: [
			"*",
			"**",
			"after",
			"backdrop",
			"before",
			"details-content",
			"file",
			"first-letter",
			"first-line",
			"marker",
			"placeholder",
			"selection"
		]
	};
});
// src/lib/utils.ts
function Z(...e) {
	return wk(SE(e));
}
function Tk(e) {
	return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
function Ek(e) {
	if (typeof e != "string" || !/^\d{4}-\d{2}-\d{2}$/.test(e)) return null;
	let [t, n, r] = e.split("-").map(Number), i = new Date(t, n - 1, r);
	return i.getFullYear() !== t || i.getMonth() !== n - 1 || i.getDate() !== r ? null : i;
}
function eA(e) {
	let t = Ek(e);
	return t ? t.toLocaleDateString(void 0, {
		year: "numeric",
		month: "short",
		day: "numeric"
	}) : "";
}
function tA(e) {
	try {
		let t = document.createElement("textarea");
		t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t), t.select();
		let n = document.execCommand("copy");
		return document.body.removeChild(t), n;
	} catch {
		return !1;
	}
}
function nA(e) {
	return Array.isArray(e) ? e.map((e) => {
		if (typeof e == "string" || typeof e == "number") return {
			label: String(e),
			value: String(e)
		};
		let t = e ?? {}, n = t.value === void 0 ? t.label : t.value;
		return {
			label: String(t.label ?? n ?? ""),
			value: String(n ?? ""),
			description: t.description === void 0 ? void 0 : String(t.description),
			disabled: !!t.disabled,
			icon: t.icon !== void 0 && t.icon !== null ? String(t.icon) : void 0
		};
	}) : [];
}
// node_modules/.pnpm/class-variance-authority@0.7.1/node_modules/class-variance-authority/dist/index.mjs
var rA = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, iA = SE, aA = (e, t) => (n) => {
	if (t?.variants == null) return iA(e, n?.class, n?.className);
	let { variants: r, defaultVariants: i } = t, a = Object.keys(r).map((e) => {
		let t = n?.[e], a = i?.[e];
		if (t === null) return null;
		let o = rA(t) || rA(a);
		return r[e][o];
	}), o = n && Object.entries(n).reduce((e, t) => {
		let [n, r] = t;
		return r === void 0 || (e[n] = r), e;
	}, {});
	return iA(e, a, t?.compoundVariants?.reduce((e, t) => {
		let { class: n, className: r, ...a } = t;
		return Object.entries(a).every((e) => {
			let [t, n] = e;
			return Array.isArray(n) ? n.includes({
				...i,
				...o
			}[t]) : {
				...i,
				...o
			}[t] === n;
		}) ? [
			...e,
			n,
			r
		] : e;
	}, []), n?.class, n?.className);
}, 
// src/components/ui.tsx
oA = aA("stx-focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-field,calc(var(--radius)-2px))] text-sm font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 select-none cursor-pointer", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 active:scale-[0.985]",
			secondary: "bg-secondary text-secondary-foreground border border-border hover:bg-secondary/70 active:scale-[0.985]",
			destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 active:scale-[0.985]",
			outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground active:scale-[0.985]",
			ghost: "hover:bg-accent hover:text-accent-foreground",
			link: "text-primary underline-offset-4 hover:underline",
			success: "bg-success text-success-foreground hover:bg-success/90 shadow-sm"
		},
		size: {
			sm: "h-8 px-3 text-xs rounded-[calc(var(--radius)-4px)]",
			default: "h-9 px-4 py-2",
			lg: "h-10 px-6 text-[15px]",
			icon: "size-9",
			"icon-sm": "size-8 rounded-[calc(var(--radius)-4px)]"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
_.forwardRef(function({ className: e, variant: t, size: n, daisy: r, loading: i, disabled: a, children: o, ...s }, c) {
	return r ? /* @__PURE__ */ C.jsxs("button", {
		ref: c,
		className: Z("btn", t === "destructive" ? "btn-error" : t === "secondary" ? "btn-secondary" : t === "outline" ? "btn-outline" : t === "ghost" ? "btn-ghost" : t === "link" ? "btn-link" : t === "success" ? "btn-success" : "btn-primary", n === "sm" ? "btn-sm" : n === "lg" ? "btn-lg" : n === "icon" ? "btn-square" : n === "icon-sm" ? "btn-sm btn-square" : "", e),
		disabled: a || i,
		...s,
		children: [i ? /* @__PURE__ */ C.jsx("span", { className: "loading loading-spinner loading-xs" }) : null, o]
	}) : /* @__PURE__ */ C.jsxs("button", {
		ref: c,
		className: Z(oA({
			variant: t,
			size: n
		}), e),
		disabled: a || i,
		...s,
		children: [i ? /* @__PURE__ */ C.jsx(sA, { className: "size-4" }) : null, o]
	});
});
function sA({ className: e }) {
	return /* @__PURE__ */ C.jsx("span", {
		role: "status",
		"aria-label": "Loading",
		className: Z("inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent", e)
	});
}
var cA = aA("inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-4 tracking-wide transition-colors [&_svg]:size-3 [&_svg]:shrink-0", {
	variants: { variant: {
		default: "border-transparent bg-primary text-primary-foreground",
		secondary: "border-transparent bg-secondary text-secondary-foreground",
		outline: "border-border text-foreground",
		success: "border-transparent bg-[color-mix(in_oklab,var(--success)_18%,transparent)] text-[color-mix(in_oklab,var(--success)_75%,var(--foreground))]",
		warning: "border-transparent bg-[color-mix(in_oklab,var(--warning)_20%,transparent)] text-[color-mix(in_oklab,var(--warning)_65%,var(--foreground))]",
		destructive: "border-transparent bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] text-destructive",
		info: "border-transparent bg-[color-mix(in_oklab,var(--info)_18%,transparent)] text-[color-mix(in_oklab,var(--info)_75%,var(--foreground))]",
		muted: "border-transparent bg-muted text-muted-foreground"
	} },
	defaultVariants: { variant: "default" }
});
function lA({ className: e, variant: t, icon: n, children: r, ...i }) {
	return /* @__PURE__ */ C.jsxs("span", {
		className: Z(cA({ variant: t }), e),
		...i,
		children: [n ? /* @__PURE__ */ C.jsx(bE, { name: n }) : null, r]
	});
}
function uA({ className: e, children: t, ...n }) {
	return /* @__PURE__ */ C.jsx("div", {
		className: Z("rounded-[var(--radius)] border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]", e),
		...n,
		children: t
	});
}
function dA({ className: e, children: t, ...n }) {
	return /* @__PURE__ */ C.jsx("div", {
		className: Z("flex flex-col gap-1.5 p-5 pb-3", e),
		...n,
		children: t
	});
}
function fA({ className: e, children: t, ...n }) {
	return /* @__PURE__ */ C.jsx("h3", {
		className: Z("stx-heading text-base font-semibold leading-tight tracking-tight", e),
		...n,
		children: t
	});
}
function pA({ className: e, children: t, ...n }) {
	return /* @__PURE__ */ C.jsx("div", {
		className: Z("p-5 pt-2", e),
		...n,
		children: t
	});
}
function mA({ className: e, orientation: t = "horizontal", label: n }) {
	return t === "vertical" ? /* @__PURE__ */ C.jsx("div", {
		role: "separator",
		"aria-orientation": "vertical",
		className: Z("mx-1 h-5 w-px shrink-0 bg-border", e)
	}) : n ? /* @__PURE__ */ C.jsxs("div", {
		role: "separator",
		className: Z("flex items-center gap-3 text-xs text-muted-foreground", e),
		children: [
			/* @__PURE__ */ C.jsx("span", { className: "h-px flex-1 bg-border" }),
			/* @__PURE__ */ C.jsx("span", { children: n }),
			/* @__PURE__ */ C.jsx("span", { className: "h-px flex-1 bg-border" })
		]
	}) : /* @__PURE__ */ C.jsx("div", {
		role: "separator",
		className: Z("h-px w-full bg-border", e)
	});
}
function hA({ label: e, helper: t, error: n, htmlFor: r, required: i, className: a, children: o, action: s }) {
	return /* @__PURE__ */ C.jsxs("div", {
		className: Z("flex w-full flex-col gap-1.5", a),
		children: [
			e ? /* @__PURE__ */ C.jsxs("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ C.jsxs("label", {
					htmlFor: r,
					className: "text-[13px] font-medium leading-none text-foreground",
					children: [e, i ? /* @__PURE__ */ C.jsx("span", {
						className: "ml-0.5 text-destructive",
						children: "*"
					}) : null]
				}), s]
			}) : null,
			o,
			n ? /* @__PURE__ */ C.jsx("p", {
				role: "alert",
				className: "text-xs font-medium text-destructive",
				children: n
			}) : t ? /* @__PURE__ */ C.jsx("p", {
				className: "text-xs text-muted-foreground",
				children: t
			}) : null
		]
	});
}
function gA({ points: e }) {
	if (e.length < 2) return null;
	let t = Math.min(...e), n = Math.max(...e) - t || 1, r = e.map((r, i) => {
		let a = i / (e.length - 1) * 120, o = 33 - (r - t) / n * 30;
		return `${a.toFixed(1)},${o.toFixed(1)}`;
	}), i = `M ${r.join(" L ")}`, a = `${i} L 120,36 L 0,36 Z`;
	return /* @__PURE__ */ C.jsxs("svg", {
		viewBox: "0 0 120 36",
		className: "h-9 w-28 shrink-0 overflow-visible",
		role: "img",
		"aria-label": "Sparkline trend",
		children: [
			/* @__PURE__ */ C.jsx("path", {
				d: a,
				fill: "color-mix(in oklab, var(--primary) 14%, transparent)"
			}),
			/* @__PURE__ */ C.jsx("path", {
				d: i,
				fill: "none",
				stroke: "var(--primary)",
				strokeWidth: 1.75,
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ C.jsx("circle", {
				cx: r[r.length - 1].split(",")[0],
				cy: r[r.length - 1].split(",")[1],
				r: 2.4,
				fill: "var(--primary)"
			})
		]
	});
}
var _A = {
	up: "text-[color-mix(in_oklab,var(--success)_78%,var(--foreground))] bg-[color-mix(in_oklab,var(--success)_14%,transparent)]",
	down: "text-[color-mix(in_oklab,var(--destructive)_80%,var(--foreground))] bg-[color-mix(in_oklab,var(--destructive)_13%,transparent)]",
	flat: "text-muted-foreground bg-muted"
}, vA = {
	info: {
		box: "border-[color-mix(in_oklab,var(--info)_35%,var(--border))] bg-[color-mix(in_oklab,var(--info)_9%,var(--background))]",
		icon: "text-info",
		iconName: "info"
	},
	success: {
		box: "border-[color-mix(in_oklab,var(--success)_35%,var(--border))] bg-[color-mix(in_oklab,var(--success)_9%,var(--background))]",
		icon: "text-[color-mix(in_oklab,var(--success)_80%,var(--foreground))]",
		iconName: "check-circle"
	},
	warning: {
		box: "border-[color-mix(in_oklab,var(--warning)_40%,var(--border))] bg-[color-mix(in_oklab,var(--warning)_10%,var(--background))]",
		icon: "text-[color-mix(in_oklab,var(--warning)_80%,var(--foreground))]",
		iconName: "alert-triangle"
	},
	destructive: {
		box: "border-[color-mix(in_oklab,var(--destructive)_38%,var(--border))] bg-[color-mix(in_oklab,var(--destructive)_8%,var(--background))]",
		icon: "text-destructive",
		iconName: "alert-circle"
	},
	default: {
		box: "border-border bg-card",
		icon: "text-muted-foreground",
		iconName: "sparkles"
	}
}, yA = {
	xs: "size-6 text-[10px]",
	sm: "size-8 text-xs",
	md: "size-10 text-sm",
	lg: "size-12 text-base",
	xl: "size-16 text-lg"
}, bA = {
	1: "",
	2: "sm:col-span-2",
	3: "sm:col-span-2 lg:col-span-3",
	4: "sm:col-span-2 lg:col-span-4"
}, xA = {
	primary: "before:bg-[radial-gradient(60%_80%_at_20%_0%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent)]",
	accent: "before:bg-[radial-gradient(60%_80%_at_20%_0%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent)]",
	success: "before:bg-[radial-gradient(60%_80%_at_20%_0%,color-mix(in_oklab,var(--success)_20%,transparent),transparent)]",
	warning: "before:bg-[radial-gradient(60%_80%_at_20%_0%,color-mix(in_oklab,var(--warning)_22%,transparent),transparent)]",
	muted: ""
};
function SA({ item: e, border: t = !0 }) {
	let n = String(e.accent || "primary"), r = e.border === void 0 ? t : !!e.border;
	return /* @__PURE__ */ C.jsxs("div", {
		className: Z("group relative flex h-full w-full flex-col gap-2 overflow-hidden rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-all duration-200 before:pointer-events-none before:absolute before:inset-0 before:opacity-80 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_14px_36px_-18px_rgb(0_0_0/0.35)]", xA[n] ?? xA.primary, !r && "border-transparent shadow-none hover:border-transparent hover:shadow-none"),
		children: [/* @__PURE__ */ C.jsxs("div", {
			className: "relative flex items-center justify-between gap-2",
			children: [e.icon ? /* @__PURE__ */ C.jsx("span", {
				className: "flex size-8 items-center justify-center rounded-[calc(var(--radius)-2px)] border border-border bg-background/80 text-foreground shadow-sm",
				children: /* @__PURE__ */ C.jsx(bE, {
					name: String(e.icon),
					className: "size-4"
				})
			}) : /* @__PURE__ */ C.jsx("span", {}), e.tag ? /* @__PURE__ */ C.jsx("span", {
				className: "rounded-full border border-border bg-background/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground",
				children: String(e.tag)
			}) : null]
		}), /* @__PURE__ */ C.jsxs("div", {
			className: "relative mt-1 grid gap-1",
			children: [
				e.value !== void 0 && e.value !== null && e.value !== "" ? /* @__PURE__ */ C.jsx("div", {
					className: "stx-heading text-2xl font-semibold leading-none tracking-tight tabular-nums",
					children: String(e.value)
				}) : null,
				/* @__PURE__ */ C.jsx("div", {
					className: "stx-heading text-[15px] font-semibold leading-snug tracking-tight",
					children: String(e.title ?? "")
				}),
				e.description ? /* @__PURE__ */ C.jsx("p", {
					className: "text-[13px] leading-relaxed text-muted-foreground",
					children: String(e.description)
				}) : null
			]
		})]
	});
}
function CA() {
	return typeof navigator > "u" ? !1 : /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
}
// src/components/controls.tsx
var wA = "__stx_empty__";
function TA() {
	return _.useId().replace(/[^a-zA-Z0-9_-]/g, "");
}
function EA({ value: e, onChange: t, options: n, placeholder: r = "Select…", disabled: i, id: a, ariaLabel: o, invalid: s, className: c }) {
	let l = b(), u = e === "" ? void 0 : e || void 0;
	return /* @__PURE__ */ C.jsxs(n3, {
		value: u === wA ? void 0 : u,
		onValueChange: (e) => t(e === wA ? "" : e),
		disabled: i,
		children: [/* @__PURE__ */ C.jsxs(i3, {
			id: a,
			"aria-label": o,
			"data-stx-select-trigger": !0,
			className: Z("stx-focus-ring flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm text-foreground shadow-sm transition-colors hover:bg-accent/40 data-[placeholder]:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:ring-2 data-[state=open]:ring-ring/40", s && "border-destructive", c),
			children: [/* @__PURE__ */ C.jsx("span", {
				className: "truncate text-left",
				children: /* @__PURE__ */ C.jsx(o3, { placeholder: r })
			}), /* @__PURE__ */ C.jsx(s3, {
				asChild: !0,
				children: /* @__PURE__ */ C.jsx(n9, { className: "size-4 shrink-0 opacity-60" })
			})]
		}), /* @__PURE__ */ C.jsx(u3, {
			container: l ?? void 0,
			children: /* @__PURE__ */ C.jsx(f3, {
				position: "popper",
				sideOffset: 4,
				className: "z-[2147483002] max-h-[min(20rem,var(--radix-select-content-available-height))] min-w-[8rem] overflow-hidden rounded-[var(--radius)] border border-border bg-popover text-popover-foreground shadow-lg stx-animate-in",
				style: { width: "var(--radix-select-trigger-width)" },
				children: /* @__PURE__ */ C.jsx(w3, {
					className: "stx-scroll max-h-72 overflow-y-auto p-1",
					children: n.map((e) => /* @__PURE__ */ C.jsxs(n6, {
						value: e.value === "" ? wA : e.value,
						disabled: e.disabled,
						className: "stx-focus-ring relative flex w-full cursor-pointer select-none items-center gap-2 rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
						children: [/* @__PURE__ */ C.jsxs("div", {
							className: "flex flex-col",
							children: [/* @__PURE__ */ C.jsx(i6, { children: e.label }), e.description ? /* @__PURE__ */ C.jsx("span", {
								className: "text-[11px] text-muted-foreground",
								children: e.description
							}) : null]
						}), /* @__PURE__ */ C.jsx(o6, {
							className: "absolute right-2 flex size-3.5 items-center justify-center",
							children: /* @__PURE__ */ C.jsx(e9, { className: "size-3.5" })
						})]
					}, e.value || wA))
				})
			})
		})]
	});
}
var ej = [
	"Su",
	"Mo",
	"Tu",
	"We",
	"Th",
	"Fr",
	"Sa"
], tj = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
function nj({ month: e, onMonthChange: t, selected: n, onSelect: r, minDate: i, maxDate: a }) {
	let o = new Date(e.getFullYear(), e.getMonth(), 1), s = new Date(o);
	s.setDate(1 - o.getDay());
	let c = [];
	for (let e = 0; e < 42; e++) {
		let t = new Date(s);
		t.setDate(s.getDate() + e), c.push(t);
	}
	let l = Tk(/* @__PURE__ */ new Date());
	return /* @__PURE__ */ C.jsxs("div", {
		className: "w-[17rem] select-none",
		children: [
			/* @__PURE__ */ C.jsxs("div", {
				className: "mb-2 flex items-center justify-between",
				children: [
					/* @__PURE__ */ C.jsx("button", {
						type: "button",
						"aria-label": "Previous month",
						className: "stx-focus-ring inline-flex size-7 items-center justify-center rounded-md hover:bg-accent",
						onClick: () => t(new Date(e.getFullYear(), e.getMonth() - 1, 1)),
						children: /* @__PURE__ */ C.jsx(i9, { className: "size-4" })
					}),
					/* @__PURE__ */ C.jsxs("div", {
						className: "text-sm font-semibold",
						"aria-live": "polite",
						children: [
							tj[e.getMonth()],
							" ",
							e.getFullYear()
						]
					}),
					/* @__PURE__ */ C.jsx("button", {
						type: "button",
						"aria-label": "Next month",
						className: "stx-focus-ring inline-flex size-7 items-center justify-center rounded-md hover:bg-accent",
						onClick: () => t(new Date(e.getFullYear(), e.getMonth() + 1, 1)),
						children: /* @__PURE__ */ C.jsx(o9, { className: "size-4" })
					})
				]
			}),
			/* @__PURE__ */ C.jsx("div", {
				className: "mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground",
				children: ej.map((e) => /* @__PURE__ */ C.jsx("div", {
					className: "py-1",
					children: e
				}, e))
			}),
			/* @__PURE__ */ C.jsx("div", {
				className: "grid grid-cols-7 gap-0.5",
				children: c.map((t) => {
					let o = Tk(t), s = t.getMonth() !== e.getMonth(), c = n && o === Tk(n), u = !!(i && t < new Date(i.getFullYear(), i.getMonth(), i.getDate()) || a && t > new Date(a.getFullYear(), a.getMonth(), a.getDate()));
					return /* @__PURE__ */ C.jsx("button", {
						type: "button",
						"data-date": o,
						disabled: u,
						"aria-label": t.toDateString(),
						"aria-pressed": !!c,
						onClick: () => r(t),
						className: Z("stx-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-md text-xs transition-colors disabled:pointer-events-none disabled:opacity-30", s ? "text-muted-foreground/50" : "text-foreground", o === l && !c && "ring-1 ring-inset ring-ring/50 font-semibold", c ? "bg-primary text-primary-foreground hover:bg-primary" : "hover:bg-accent hover:text-accent-foreground"),
						children: t.getDate()
					}, o);
				})
			})
		]
	});
}
function rj({ theme: e, active: t, onPick: n }) {
	return /* @__PURE__ */ C.jsxs("button", {
		type: "button",
		"data-stx-theme-option": e.name,
		"aria-pressed": t,
		title: e.description,
		onClick: () => n(e.name),
		className: Z("stx-focus-ring flex w-full cursor-pointer flex-col gap-1.5 rounded-[calc(var(--radius)-2px)] border p-2 text-left transition-all hover:-translate-y-px hover:border-primary/50 hover:shadow-sm", t ? "border-primary bg-primary/[0.06] ring-1 ring-primary/30" : "border-border bg-card"),
		children: [/* @__PURE__ */ C.jsxs("span", {
			className: "relative flex h-9 w-full items-center gap-1 overflow-hidden rounded-md border px-1.5",
			style: {
				background: e.preview.bg,
				borderColor: e.preview.card,
				color: e.preview.fg
			},
			children: [
				/* @__PURE__ */ C.jsx("span", {
					className: "size-2.5 rounded-full",
					style: { background: e.preview.primary }
				}),
				/* @__PURE__ */ C.jsx("span", {
					className: "size-2.5 rounded-full",
					style: { background: e.preview.accent }
				}),
				/* @__PURE__ */ C.jsx("span", {
					className: "size-2.5 rounded-full",
					style: { background: e.preview.card }
				}),
				/* @__PURE__ */ C.jsx("span", {
					className: "ml-auto h-4 w-8 rounded-sm",
					style: { background: e.preview.card }
				}),
				/* @__PURE__ */ C.jsx("span", {
					className: "h-4 w-4 rounded-sm",
					style: { background: e.preview.primary }
				}),
				t ? /* @__PURE__ */ C.jsx("span", {
					className: "absolute right-1 top-1 inline-flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm",
					children: /* @__PURE__ */ C.jsx(e9, { className: "size-2.5" })
				}) : null
			]
		}), /* @__PURE__ */ C.jsxs("span", {
			className: "flex items-center justify-between gap-1",
			children: [/* @__PURE__ */ C.jsx("span", {
				className: "truncate text-xs font-medium",
				children: e.label
			}), /* @__PURE__ */ C.jsx("span", {
				className: "text-[10px] uppercase tracking-wide text-muted-foreground",
				children: e.mode === "dark" ? "dark" : "light"
			})]
		})]
	});
}
var ij = {
	default: {
		icon: p7,
		tone: "text-foreground"
	},
	info: {
		icon: uC,
		tone: "text-info"
	},
	success: {
		icon: f9,
		tone: "text-[color-mix(in_oklab,var(--success)_80%,var(--foreground))]"
	},
	warning: {
		icon: lE,
		tone: "text-[color-mix(in_oklab,var(--warning)_80%,var(--foreground))]"
	},
	destructive: {
		icon: m9,
		tone: "text-destructive"
	},
	error: {
		icon: m9,
		tone: "text-destructive"
	}
};
function aj(e) {
	return `${e.title ?? ""}\0${e.description}\0${e.variant}\0${e.duration}`;
}
function oj(e) {
	let t = {};
	for (let n of e) n.defaultValue === void 0 ? n.type === "chips" ? t[n.name] = [] : n.type === "toggle" ? t[n.name] = !1 : t[n.name] = "" : t[n.name] = n.defaultValue;
	return t;
}
function sj(e, t) {
	let n = oj(e);
	if (t && typeof t == "object" && !Array.isArray(t)) for (let r of e) {
		let e = t[r.name];
		e !== void 0 && (n[r.name] = e);
	}
	return n;
}
function cj(e) {
	return JSON.stringify(Object.keys(e).sort().map((t) => [t, e[t]]));
}
// node_modules/.pnpm/@tanstack+table-core@8.21.3/node_modules/@tanstack/table-core/build/lib/index.mjs
function lj(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function uj(e, t) {
	return (n) => {
		t.setState((t) => ({
			...t,
			[e]: lj(n, t[e])
		}));
	};
}
function dj(e) {
	return e instanceof Function;
}
function Q(e, t, n) {
	let r = [], i;
	return (a) => {
		let o;
		n.key && n.debug && (o = Date.now());
		let s = e(a), c;
		if (!(s.length !== r.length || s.some((e, t) => r[t] !== e))) return i;
		if (r = s, n.key && n.debug && (c = Date.now()), i = t(...s), n == null || n.onChange == null || n.onChange(i), n.key && n.debug && n != null && n.debug()) {
			let e = Math.round((Date.now() - o) * 100) / 100, t = Math.round((Date.now() - c) * 100) / 100, r = t / 16, i = (e, t) => {
				for (e = String(e); e.length < t;) e = " " + e;
				return e;
			};
			console.info(`%c⏱ ${i(t, 5)} /${i(e, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * r, 120))}deg 100% 31%);`, n?.key);
		}
		return i;
	};
}
function $(e, t, n, r) {
	return {
		debug: () => e?.debugAll ?? e[t],
		key: !1,
		onChange: r
	};
}
var fj = "debugHeaders";
function pj(e, t, n) {
	let r = {
		id: n.id ?? t.id,
		column: t,
		index: n.index,
		isPlaceholder: !!n.isPlaceholder,
		placeholderId: n.placeholderId,
		depth: n.depth,
		subHeaders: [],
		colSpan: 0,
		rowSpan: 0,
		headerGroup: null,
		getLeafHeaders: () => {
			let e = [], t = (n) => {
				n.subHeaders && n.subHeaders.length && n.subHeaders.map(t), e.push(n);
			};
			return t(r), e;
		},
		getContext: () => ({
			table: e,
			header: r,
			column: t
		})
	};
	return e._features.forEach((t) => {
		t.createHeader == null || t.createHeader(r, e);
	}), r;
}
var mj = { createTable: (e) => {
	e.getHeaderGroups = Q(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => {
		let a = r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], o = i?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], s = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id)));
		return hj(t, [
			...a,
			...s,
			...o
		], e);
	}, $(e.options, fj, "getHeaderGroups")), e.getCenterHeaderGroups = Q(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => (n = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id))), hj(t, n, e, "center")), $(e.options, fj, "getCenterHeaderGroups")), e.getLeftHeaderGroups = Q(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left
	], (t, n, r) => hj(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "left"), $(e.options, fj, "getLeftHeaderGroups")), e.getRightHeaderGroups = Q(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.right
	], (t, n, r) => hj(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "right"), $(e.options, fj, "getRightHeaderGroups")), e.getFooterGroups = Q(() => [e.getHeaderGroups()], (e) => [...e].reverse(), $(e.options, fj, "getFooterGroups")), e.getLeftFooterGroups = Q(() => [e.getLeftHeaderGroups()], (e) => [...e].reverse(), $(e.options, fj, "getLeftFooterGroups")), e.getCenterFooterGroups = Q(() => [e.getCenterHeaderGroups()], (e) => [...e].reverse(), $(e.options, fj, "getCenterFooterGroups")), e.getRightFooterGroups = Q(() => [e.getRightHeaderGroups()], (e) => [...e].reverse(), $(e.options, fj, "getRightFooterGroups")), e.getFlatHeaders = Q(() => [e.getHeaderGroups()], (e) => e.map((e) => e.headers).flat(), $(e.options, fj, "getFlatHeaders")), e.getLeftFlatHeaders = Q(() => [e.getLeftHeaderGroups()], (e) => e.map((e) => e.headers).flat(), $(e.options, fj, "getLeftFlatHeaders")), e.getCenterFlatHeaders = Q(() => [e.getCenterHeaderGroups()], (e) => e.map((e) => e.headers).flat(), $(e.options, fj, "getCenterFlatHeaders")), e.getRightFlatHeaders = Q(() => [e.getRightHeaderGroups()], (e) => e.map((e) => e.headers).flat(), $(e.options, fj, "getRightFlatHeaders")), e.getCenterLeafHeaders = Q(() => [e.getCenterFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), $(e.options, fj, "getCenterLeafHeaders")), e.getLeftLeafHeaders = Q(() => [e.getLeftFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), $(e.options, fj, "getLeftLeafHeaders")), e.getRightLeafHeaders = Q(() => [e.getRightFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), $(e.options, fj, "getRightLeafHeaders")), e.getLeafHeaders = Q(() => [
		e.getLeftHeaderGroups(),
		e.getCenterHeaderGroups(),
		e.getRightHeaderGroups()
	], (e, t, n) => [
		...e[0]?.headers ?? [],
		...t[0]?.headers ?? [],
		...n[0]?.headers ?? []
	].map((e) => e.getLeafHeaders()).flat(), $(e.options, fj, "getLeafHeaders"));
} };
function hj(e, t, n, r) {
	let i = 0, a = function(e, t) {
		t === void 0 && (t = 1), i = Math.max(i, t), e.filter((e) => e.getIsVisible()).forEach((e) => {
			var n;
			(n = e.columns) != null && n.length && a(e.columns, t + 1);
		}, 0);
	};
	a(e);
	let o = [], s = (e, t) => {
		let i = {
			depth: t,
			id: [r, `${t}`].filter(Boolean).join("_"),
			headers: []
		}, a = [];
		e.forEach((e) => {
			let o = [...a].reverse()[0], s = e.column.depth === i.depth, c, l = !1;
			if (s && e.column.parent ? c = e.column.parent : (c = e.column, l = !0), o && o?.column === c) o.subHeaders.push(e);
			else {
				let i = pj(n, c, {
					id: [
						r,
						t,
						c.id,
						e?.id
					].filter(Boolean).join("_"),
					isPlaceholder: l,
					placeholderId: l ? `${a.filter((e) => e.column === c).length}` : void 0,
					depth: t,
					index: a.length
				});
				i.subHeaders.push(e), a.push(i);
			}
			i.headers.push(e), e.headerGroup = i;
		}), o.push(i), t > 0 && s(a, t - 1);
	};
	s(t.map((e, t) => pj(n, e, {
		depth: i,
		index: t
	})), i - 1), o.reverse();
	let c = (e) => e.filter((e) => e.column.getIsVisible()).map((e) => {
		let t = 0, n = 0, r = [0];
		e.subHeaders && e.subHeaders.length ? (r = [], c(e.subHeaders).forEach((e) => {
			let { colSpan: n, rowSpan: i } = e;
			t += n, r.push(i);
		})) : t = 1;
		let i = Math.min(...r);
		return n += i, e.colSpan = t, e.rowSpan = n, {
			colSpan: t,
			rowSpan: n
		};
	});
	return c(o[0]?.headers ?? []), o;
}
var gj = (e, t, n, r, i, a, o) => {
	let s = {
		id: t,
		index: r,
		original: n,
		depth: i,
		parentId: o,
		_valuesCache: {},
		_uniqueValuesCache: {},
		getValue: (t) => {
			if (s._valuesCache.hasOwnProperty(t)) return s._valuesCache[t];
			let n = e.getColumn(t);
			if (n != null && n.accessorFn) return s._valuesCache[t] = n.accessorFn(s.original, r), s._valuesCache[t];
		},
		getUniqueValues: (t) => {
			if (s._uniqueValuesCache.hasOwnProperty(t)) return s._uniqueValuesCache[t];
			let n = e.getColumn(t);
			if (n != null && n.accessorFn) return n.columnDef.getUniqueValues ? s._uniqueValuesCache[t] = n.columnDef.getUniqueValues(s.original, r) : s._uniqueValuesCache[t] = [s.getValue(t)], s._uniqueValuesCache[t];
		},
		renderValue: (t) => s.getValue(t) ?? e.options.renderFallbackValue,
		subRows: a ?? [],
		getLeafRows: () => function(e, t) {
			let n = [], r = (e) => {
				e.forEach((e) => {
					n.push(e);
					let i = t(e);
					i != null && i.length && r(i);
				});
			};
			return r(e), n;
		}(s.subRows, (e) => e.subRows),
		getParentRow: () => s.parentId ? e.getRow(s.parentId, !0) : void 0,
		getParentRows: () => {
			let e = [], t = s;
			for (;;) {
				let n = t.getParentRow();
				if (!n) break;
				e.push(n), t = n;
			}
			return e.reverse();
		},
		getAllCells: Q(() => [e.getAllLeafColumns()], (t) => t.map((t) => function(e, t, n, r) {
			let i = {
				id: `${t.id}_${n.id}`,
				row: t,
				column: n,
				getValue: () => t.getValue(r),
				renderValue: () => i.getValue() ?? e.options.renderFallbackValue,
				getContext: Q(() => [
					e,
					n,
					t,
					i
				], (e, t, n, r) => ({
					table: e,
					column: t,
					row: n,
					cell: r,
					getValue: r.getValue,
					renderValue: r.renderValue
				}), $(e.options, "debugCells", "cell.getContext"))
			};
			return e._features.forEach((r) => {
				r.createCell == null || r.createCell(i, n, t, e);
			}, {}), i;
		}(e, s, t, t.id)), $(e.options, "debugRows", "getAllCells")),
		_getAllCellsByColumnId: Q(() => [s.getAllCells()], (e) => e.reduce((e, t) => (e[t.column.id] = t, e), {}), $(e.options, "debugRows", "getAllCellsByColumnId"))
	};
	for (let t = 0; t < e._features.length; t++) {
		let n = e._features[t];
		n == null || n.createRow == null || n.createRow(s, e);
	}
	return s;
}, _j = { createColumn: (e, t) => {
	e._getFacetedRowModel = t.options.getFacetedRowModel && t.options.getFacetedRowModel(t, e.id), e.getFacetedRowModel = () => e._getFacetedRowModel ? e._getFacetedRowModel() : t.getPreFilteredRowModel(), e._getFacetedUniqueValues = t.options.getFacetedUniqueValues && t.options.getFacetedUniqueValues(t, e.id), e.getFacetedUniqueValues = () => e._getFacetedUniqueValues ? e._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getFacetedMinMaxValues = t.options.getFacetedMinMaxValues && t.options.getFacetedMinMaxValues(t, e.id), e.getFacetedMinMaxValues = () => {
		if (e._getFacetedMinMaxValues) return e._getFacetedMinMaxValues();
	};
} }, vj = (e, t, n) => {
	var r, i;
	let a = n == null || (r = n.toString()) == null ? void 0 : r.toLowerCase();
	return !!((i = e.getValue(t)) != null && (i = i.toString()) != null && (i = i.toLowerCase()) != null && i.includes(a));
};
vj.autoRemove = (e) => tM(e);
var yj = (e, t, n) => {
	var r;
	return !!((r = e.getValue(t)) != null && (r = r.toString()) != null && r.includes(n));
};
yj.autoRemove = (e) => tM(e);
var bj = (e, t, n) => {
	var r;
	return ((r = e.getValue(t)) == null || (r = r.toString()) == null ? void 0 : r.toLowerCase()) === n?.toLowerCase();
};
bj.autoRemove = (e) => tM(e);
var xj = (e, t, n) => e.getValue(t)?.includes(n);
xj.autoRemove = (e) => tM(e);
var Sj = (e, t, n) => !n.some((n) => {
	var r;
	return !((r = e.getValue(t)) != null && r.includes(n));
});
Sj.autoRemove = (e) => tM(e) || !(e != null && e.length);
var Cj = (e, t, n) => n.some((n) => e.getValue(t)?.includes(n));
Cj.autoRemove = (e) => tM(e) || !(e != null && e.length);
var wj = (e, t, n) => e.getValue(t) === n;
wj.autoRemove = (e) => tM(e);
var Tj = (e, t, n) => e.getValue(t) == n;
Tj.autoRemove = (e) => tM(e);
var Ej = (e, t, n) => {
	let [r, i] = n, a = e.getValue(t);
	return a >= r && a <= i;
};
Ej.resolveFilterValue = (e) => {
	let [t, n] = e, r = typeof t == "number" ? t : parseFloat(t), i = typeof n == "number" ? n : parseFloat(n), a = t === null || Number.isNaN(r) ? -1e400 : r, o = n === null || Number.isNaN(i) ? 1e400 : i;
	if (a > o) {
		let e = a;
		a = o, o = e;
	}
	return [a, o];
}, Ej.autoRemove = (e) => tM(e) || tM(e[0]) && tM(e[1]);
var eM = {
	includesString: vj,
	includesStringSensitive: yj,
	equalsString: bj,
	arrIncludes: xj,
	arrIncludesAll: Sj,
	arrIncludesSome: Cj,
	equals: wj,
	weakEquals: Tj,
	inNumberRange: Ej
};
function tM(e) {
	return e == null || e === "";
}
var nM = {
	getDefaultColumnDef: () => ({ filterFn: "auto" }),
	getInitialState: (e) => ({
		columnFilters: [],
		...e
	}),
	getDefaultOptions: (e) => ({
		onColumnFiltersChange: uj("columnFilters", e),
		filterFromLeafRows: !1,
		maxLeafRowFilterDepth: 100
	}),
	createColumn: (e, t) => {
		e.getAutoFilterFn = () => {
			let n = t.getCoreRowModel().flatRows[0]?.getValue(e.id);
			return typeof n == "string" ? eM.includesString : typeof n == "number" ? eM.inNumberRange : typeof n == "boolean" || typeof n == "object" && n ? eM.equals : Array.isArray(n) ? eM.arrIncludes : eM.weakEquals;
		}, e.getFilterFn = () => dj(e.columnDef.filterFn) ? e.columnDef.filterFn : e.columnDef.filterFn === "auto" ? e.getAutoFilterFn() : t.options.filterFns?.[e.columnDef.filterFn] ?? eM[e.columnDef.filterFn], e.getCanFilter = () => (e.columnDef.enableColumnFilter ?? !0) && (t.options.enableColumnFilters ?? !0) && (t.options.enableFilters ?? !0) && !!e.accessorFn, e.getIsFiltered = () => e.getFilterIndex() > -1, e.getFilterValue = () => {
			var n;
			return (n = t.getState().columnFilters) == null || (n = n.find((t) => t.id === e.id)) == null ? void 0 : n.value;
		}, e.getFilterIndex = () => t.getState().columnFilters?.findIndex((t) => t.id === e.id) ?? -1, e.setFilterValue = (n) => {
			t.setColumnFilters((t) => {
				let r = e.getFilterFn(), i = t?.find((t) => t.id === e.id), a = lj(n, i ? i.value : void 0);
				if (rM(r, a, e)) return t?.filter((t) => t.id !== e.id) ?? [];
				let o = {
					id: e.id,
					value: a
				};
				return i ? t?.map((t) => t.id === e.id ? o : t) ?? [] : t != null && t.length ? [...t, o] : [o];
			});
		};
	},
	createRow: (e, t) => {
		e.columnFilters = {}, e.columnFiltersMeta = {};
	},
	createTable: (e) => {
		e.setColumnFilters = (t) => {
			let n = e.getAllLeafColumns();
			e.options.onColumnFiltersChange == null || e.options.onColumnFiltersChange((e) => lj(t, e)?.filter((e) => {
				let t = n.find((t) => t.id === e.id);
				return !(t && rM(t.getFilterFn(), e.value, t));
			}));
		}, e.resetColumnFilters = (t) => {
			e.setColumnFilters(t ? [] : e.initialState?.columnFilters ?? []);
		}, e.getPreFilteredRowModel = () => e.getCoreRowModel(), e.getFilteredRowModel = () => (!e._getFilteredRowModel && e.options.getFilteredRowModel && (e._getFilteredRowModel = e.options.getFilteredRowModel(e)), e.options.manualFiltering || !e._getFilteredRowModel ? e.getPreFilteredRowModel() : e._getFilteredRowModel());
	}
};
function rM(e, t, n) {
	return (e && e.autoRemove ? e.autoRemove(t, n) : !1) || t === void 0 || typeof t == "string" && !t;
}
var iM = {
	sum: (e, t, n) => n.reduce((t, n) => {
		let r = n.getValue(e);
		return t + (typeof r == "number" ? r : 0);
	}, 0),
	min: (e, t, n) => {
		let r;
		return n.forEach((t) => {
			let n = t.getValue(e);
			n != null && (r > n || r === void 0 && n >= n) && (r = n);
		}), r;
	},
	max: (e, t, n) => {
		let r;
		return n.forEach((t) => {
			let n = t.getValue(e);
			n != null && (r < n || r === void 0 && n >= n) && (r = n);
		}), r;
	},
	extent: (e, t, n) => {
		let r, i;
		return n.forEach((t) => {
			let n = t.getValue(e);
			n != null && (r === void 0 ? n >= n && (r = i = n) : (r > n && (r = n), i < n && (i = n)));
		}), [r, i];
	},
	mean: (e, t) => {
		let n = 0, r = 0;
		if (t.forEach((t) => {
			let i = t.getValue(e);
			i != null && (i = +i) >= i && (++n, r += i);
		}), n) return r / n;
	},
	median: (e, t) => {
		if (!t.length) return;
		let n = t.map((t) => t.getValue(e));
		if (!(Array.isArray(n) && n.every((e) => typeof e == "number"))) return;
		if (n.length === 1) return n[0];
		let r = Math.floor(n.length / 2), i = n.sort((e, t) => e - t);
		return n.length % 2 == 0 ? (i[r - 1] + i[r]) / 2 : i[r];
	},
	unique: (e, t) => Array.from(new Set(t.map((t) => t.getValue(e))).values()),
	uniqueCount: (e, t) => new Set(t.map((t) => t.getValue(e))).size,
	count: (e, t) => t.length
}, aM = {
	getDefaultColumnDef: () => ({
		aggregatedCell: (e) => {
			var t;
			return ((t = e.getValue()) == null || t.toString == null ? void 0 : t.toString()) ?? null;
		},
		aggregationFn: "auto"
	}),
	getInitialState: (e) => ({
		grouping: [],
		...e
	}),
	getDefaultOptions: (e) => ({
		onGroupingChange: uj("grouping", e),
		groupedColumnMode: "reorder"
	}),
	createColumn: (e, t) => {
		e.toggleGrouping = () => {
			t.setGrouping((t) => t != null && t.includes(e.id) ? t.filter((t) => t !== e.id) : [...t ?? [], e.id]);
		}, e.getCanGroup = () => (e.columnDef.enableGrouping ?? !0) && (t.options.enableGrouping ?? !0) && (!!e.accessorFn || !!e.columnDef.getGroupingValue), e.getIsGrouped = () => t.getState().grouping?.includes(e.id), e.getGroupedIndex = () => t.getState().grouping?.indexOf(e.id), e.getToggleGroupingHandler = () => {
			let t = e.getCanGroup();
			return () => {
				t && e.toggleGrouping();
			};
		}, e.getAutoAggregationFn = () => {
			let n = t.getCoreRowModel().flatRows[0]?.getValue(e.id);
			if (typeof n == "number") return iM.sum;
			if (Object.prototype.toString.call(n) === "[object Date]") return iM.extent;
		}, e.getAggregationFn = () => {
			if (!e) throw Error();
			return dj(e.columnDef.aggregationFn) ? e.columnDef.aggregationFn : e.columnDef.aggregationFn === "auto" ? e.getAutoAggregationFn() : t.options.aggregationFns?.[e.columnDef.aggregationFn] ?? iM[e.columnDef.aggregationFn];
		};
	},
	createTable: (e) => {
		e.setGrouping = (t) => e.options.onGroupingChange == null ? void 0 : e.options.onGroupingChange(t), e.resetGrouping = (t) => {
			e.setGrouping(t ? [] : e.initialState?.grouping ?? []);
		}, e.getPreGroupedRowModel = () => e.getFilteredRowModel(), e.getGroupedRowModel = () => (!e._getGroupedRowModel && e.options.getGroupedRowModel && (e._getGroupedRowModel = e.options.getGroupedRowModel(e)), e.options.manualGrouping || !e._getGroupedRowModel ? e.getPreGroupedRowModel() : e._getGroupedRowModel());
	},
	createRow: (e, t) => {
		e.getIsGrouped = () => !!e.groupingColumnId, e.getGroupingValue = (n) => {
			if (e._groupingValuesCache.hasOwnProperty(n)) return e._groupingValuesCache[n];
			let r = t.getColumn(n);
			return r != null && r.columnDef.getGroupingValue ? (e._groupingValuesCache[n] = r.columnDef.getGroupingValue(e.original), e._groupingValuesCache[n]) : e.getValue(n);
		}, e._groupingValuesCache = {};
	},
	createCell: (e, t, n, r) => {
		e.getIsGrouped = () => t.getIsGrouped() && t.id === n.groupingColumnId, e.getIsPlaceholder = () => !e.getIsGrouped() && t.getIsGrouped(), e.getIsAggregated = () => {
			var t;
			return !e.getIsGrouped() && !e.getIsPlaceholder() && !!((t = n.subRows) != null && t.length);
		};
	}
}, oM = {
	getInitialState: (e) => ({
		columnOrder: [],
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnOrderChange: uj("columnOrder", e) }),
	createColumn: (e, t) => {
		e.getIndex = Q((e) => [hM(t, e)], (t) => t.findIndex((t) => t.id === e.id), $(t.options, "debugColumns", "getIndex")), e.getIsFirstColumn = (n) => hM(t, n)[0]?.id === e.id, e.getIsLastColumn = (n) => {
			let r = hM(t, n);
			return r[r.length - 1]?.id === e.id;
		};
	},
	createTable: (e) => {
		e.setColumnOrder = (t) => e.options.onColumnOrderChange == null ? void 0 : e.options.onColumnOrderChange(t), e.resetColumnOrder = (t) => {
			e.setColumnOrder(t ? [] : e.initialState.columnOrder ?? []);
		}, e._getOrderColumnsFn = Q(() => [
			e.getState().columnOrder,
			e.getState().grouping,
			e.options.groupedColumnMode
		], (e, t, n) => (r) => {
			let i = [];
			if (!(e != null && e.length)) i = r;
			else {
				let t = [...e], n = [...r];
				for (; n.length && t.length;) {
					let e = t.shift(), r = n.findIndex((t) => t.id === e);
					r > -1 && i.push(n.splice(r, 1)[0]);
				}
				i = [...i, ...n];
			}
			return function(e, t, n) {
				if (!(t != null && t.length) || !n) return e;
				let r = e.filter((e) => !t.includes(e.id));
				return n === "remove" ? r : [...t.map((t) => e.find((e) => e.id === t)).filter(Boolean), ...r];
			}(i, t, n);
		}, $(e.options, "debugTable", "_getOrderColumnsFn"));
	}
}, sM = () => ({
	left: [],
	right: []
}), cM = {
	getInitialState: (e) => ({
		columnPinning: sM(),
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnPinningChange: uj("columnPinning", e) }),
	createColumn: (e, t) => {
		e.pin = (n) => {
			let r = e.getLeafColumns().map((e) => e.id).filter(Boolean);
			t.setColumnPinning((e) => n === "right" ? {
				left: (e?.left ?? []).filter((e) => !(r != null && r.includes(e))),
				right: [...(e?.right ?? []).filter((e) => !(r != null && r.includes(e))), ...r]
			} : n === "left" ? {
				left: [...(e?.left ?? []).filter((e) => !(r != null && r.includes(e))), ...r],
				right: (e?.right ?? []).filter((e) => !(r != null && r.includes(e)))
			} : {
				left: (e?.left ?? []).filter((e) => !(r != null && r.includes(e))),
				right: (e?.right ?? []).filter((e) => !(r != null && r.includes(e)))
			});
		}, e.getCanPin = () => e.getLeafColumns().some((e) => (e.columnDef.enablePinning ?? !0) && (t.options.enableColumnPinning ?? t.options.enablePinning ?? !0)), e.getIsPinned = () => {
			let n = e.getLeafColumns().map((e) => e.id), { left: r, right: i } = t.getState().columnPinning, a = n.some((e) => r?.includes(e)), o = n.some((e) => i?.includes(e));
			return a ? "left" : o ? "right" : !1;
		}, e.getPinnedIndex = () => {
			var n;
			let r = e.getIsPinned();
			return r ? ((n = t.getState().columnPinning) == null || (n = n[r]) == null ? void 0 : n.indexOf(e.id)) ?? -1 : 0;
		};
	},
	createRow: (e, t) => {
		e.getCenterVisibleCells = Q(() => [
			e._getAllVisibleCells(),
			t.getState().columnPinning.left,
			t.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.column.id));
		}, $(t.options, "debugRows", "getCenterVisibleCells")), e.getLeftVisibleCells = Q(() => [e._getAllVisibleCells(), t.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "left"
		})), $(t.options, "debugRows", "getLeftVisibleCells")), e.getRightVisibleCells = Q(() => [e._getAllVisibleCells(), t.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "right"
		})), $(t.options, "debugRows", "getRightVisibleCells"));
	},
	createTable: (e) => {
		e.setColumnPinning = (t) => e.options.onColumnPinningChange == null ? void 0 : e.options.onColumnPinningChange(t), e.resetColumnPinning = (t) => e.setColumnPinning(t ? sM() : e.initialState?.columnPinning ?? sM()), e.getIsSomeColumnsPinned = (t) => {
			let n = e.getState().columnPinning;
			return t ? !!n[t]?.length : !!(n.left?.length || n.right?.length);
		}, e.getLeftLeafColumns = Q(() => [e.getAllLeafColumns(), e.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), $(e.options, "debugColumns", "getLeftLeafColumns")), e.getRightLeafColumns = Q(() => [e.getAllLeafColumns(), e.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), $(e.options, "debugColumns", "getRightLeafColumns")), e.getCenterLeafColumns = Q(() => [
			e.getAllLeafColumns(),
			e.getState().columnPinning.left,
			e.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.id));
		}, $(e.options, "debugColumns", "getCenterLeafColumns"));
	}
}, lM = {
	size: 150,
	minSize: 20,
	maxSize: 2 ** 53 - 1
}, uM = () => ({
	startOffset: null,
	startSize: null,
	deltaOffset: null,
	deltaPercentage: null,
	isResizingColumn: !1,
	columnSizingStart: []
}), dM = {
	getDefaultColumnDef: () => lM,
	getInitialState: (e) => ({
		columnSizing: {},
		columnSizingInfo: uM(),
		...e
	}),
	getDefaultOptions: (e) => ({
		columnResizeMode: "onEnd",
		columnResizeDirection: "ltr",
		onColumnSizingChange: uj("columnSizing", e),
		onColumnSizingInfoChange: uj("columnSizingInfo", e)
	}),
	createColumn: (e, t) => {
		e.getSize = () => {
			let n = t.getState().columnSizing[e.id];
			return Math.min(Math.max(e.columnDef.minSize ?? lM.minSize, n ?? e.columnDef.size ?? lM.size), e.columnDef.maxSize ?? lM.maxSize);
		}, e.getStart = Q((e) => [
			e,
			hM(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(0, e.getIndex(t)).reduce((e, t) => e + t.getSize(), 0), $(t.options, "debugColumns", "getStart")), e.getAfter = Q((e) => [
			e,
			hM(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(e.getIndex(t) + 1).reduce((e, t) => e + t.getSize(), 0), $(t.options, "debugColumns", "getAfter")), e.resetSize = () => {
			t.setColumnSizing((t) => {
				let { [e.id]: n, ...r } = t;
				return r;
			});
		}, e.getCanResize = () => (e.columnDef.enableResizing ?? !0) && (t.options.enableColumnResizing ?? !0), e.getIsResizing = () => t.getState().columnSizingInfo.isResizingColumn === e.id;
	},
	createHeader: (e, t) => {
		e.getSize = () => {
			let t = 0, n = (e) => {
				e.subHeaders.length ? e.subHeaders.forEach(n) : t += e.column.getSize() ?? 0;
			};
			return n(e), t;
		}, e.getStart = () => {
			if (e.index > 0) {
				let t = e.headerGroup.headers[e.index - 1];
				return t.getStart() + t.getSize();
			}
			return 0;
		}, e.getResizeHandler = (n) => {
			let r = t.getColumn(e.column.id), i = r?.getCanResize();
			return (a) => {
				if (!r || !i || (a.persist == null || a.persist(), pM(a) && a.touches && a.touches.length > 1)) return;
				let o = e.getSize(), s = e ? e.getLeafHeaders().map((e) => [e.column.id, e.column.getSize()]) : [[r.id, r.getSize()]], c = pM(a) ? Math.round(a.touches[0].clientX) : a.clientX, l = {}, u = (e, n) => {
					typeof n == "number" && (t.setColumnSizingInfo((e) => {
						let r = t.options.columnResizeDirection === "rtl" ? -1 : 1, i = (n - (e?.startOffset ?? 0)) * r, a = Math.max(i / (e?.startSize ?? 0), -.999999);
						return e.columnSizingStart.forEach((e) => {
							let [t, n] = e;
							l[t] = Math.round(Math.max(n + n * a, 0) * 100) / 100;
						}), {
							...e,
							deltaOffset: i,
							deltaPercentage: a
						};
					}), t.options.columnResizeMode === "onChange" || e === "end") && t.setColumnSizing((e) => ({
						...e,
						...l
					}));
				}, d = (e) => u("move", e), f = (e) => {
					u("end", e), t.setColumnSizingInfo((e) => ({
						...e,
						isResizingColumn: !1,
						startOffset: null,
						startSize: null,
						deltaOffset: null,
						deltaPercentage: null,
						columnSizingStart: []
					}));
				}, p = n || (typeof document < "u" ? document : null), m = {
					moveHandler: (e) => d(e.clientX),
					upHandler: (e) => {
						p?.removeEventListener("mousemove", m.moveHandler), p?.removeEventListener("mouseup", m.upHandler), f(e.clientX);
					}
				}, h = {
					moveHandler: (e) => (e.cancelable && (e.preventDefault(), e.stopPropagation()), d(e.touches[0].clientX), !1),
					upHandler: (e) => {
						p?.removeEventListener("touchmove", h.moveHandler), p?.removeEventListener("touchend", h.upHandler), e.cancelable && (e.preventDefault(), e.stopPropagation()), f(e.touches[0]?.clientX);
					}
				}, g = function() {
					if (typeof fM == "boolean") return fM;
					let e = !1;
					try {
						let t = { get passive() {
							return e = !0, !1;
						} }, n = () => {};
						window.addEventListener("test", n, t), window.removeEventListener("test", n);
					} catch {
						e = !1;
					}
					return fM = e;
				}() ? { passive: !1 } : !1;
				pM(a) ? (p?.addEventListener("touchmove", h.moveHandler, g), p?.addEventListener("touchend", h.upHandler, g)) : (p?.addEventListener("mousemove", m.moveHandler, g), p?.addEventListener("mouseup", m.upHandler, g)), t.setColumnSizingInfo((e) => ({
					...e,
					startOffset: c,
					startSize: o,
					deltaOffset: 0,
					deltaPercentage: 0,
					columnSizingStart: s,
					isResizingColumn: r.id
				}));
			};
		};
	},
	createTable: (e) => {
		e.setColumnSizing = (t) => e.options.onColumnSizingChange == null ? void 0 : e.options.onColumnSizingChange(t), e.setColumnSizingInfo = (t) => e.options.onColumnSizingInfoChange == null ? void 0 : e.options.onColumnSizingInfoChange(t), e.resetColumnSizing = (t) => {
			e.setColumnSizing(t ? {} : e.initialState.columnSizing ?? {});
		}, e.resetHeaderSizeInfo = (t) => {
			e.setColumnSizingInfo(t ? uM() : e.initialState.columnSizingInfo ?? uM());
		}, e.getTotalSize = () => e.getHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getLeftTotalSize = () => e.getLeftHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getCenterTotalSize = () => e.getCenterHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getRightTotalSize = () => e.getRightHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0;
	}
}, fM = null;
function pM(e) {
	return e.type === "touchstart";
}
var mM = {
	getInitialState: (e) => ({
		columnVisibility: {},
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnVisibilityChange: uj("columnVisibility", e) }),
	createColumn: (e, t) => {
		e.toggleVisibility = (n) => {
			e.getCanHide() && t.setColumnVisibility((t) => ({
				...t,
				[e.id]: n ?? !e.getIsVisible()
			}));
		}, e.getIsVisible = () => {
			let n = e.columns;
			return (n.length ? n.some((e) => e.getIsVisible()) : t.getState().columnVisibility?.[e.id]) ?? !0;
		}, e.getCanHide = () => (e.columnDef.enableHiding ?? !0) && (t.options.enableHiding ?? !0), e.getToggleVisibilityHandler = () => (t) => {
			e.toggleVisibility == null || e.toggleVisibility(t.target.checked);
		};
	},
	createRow: (e, t) => {
		e._getAllVisibleCells = Q(() => [e.getAllCells(), t.getState().columnVisibility], (e) => e.filter((e) => e.column.getIsVisible()), $(t.options, "debugRows", "_getAllVisibleCells")), e.getVisibleCells = Q(() => [
			e.getLeftVisibleCells(),
			e.getCenterVisibleCells(),
			e.getRightVisibleCells()
		], (e, t, n) => [
			...e,
			...t,
			...n
		], $(t.options, "debugRows", "getVisibleCells"));
	},
	createTable: (e) => {
		let t = (t, n) => Q(() => [n(), n().filter((e) => e.getIsVisible()).map((e) => e.id).join("_")], (e) => e.filter((e) => e.getIsVisible == null ? void 0 : e.getIsVisible()), $(e.options, "debugColumns", t));
		e.getVisibleFlatColumns = t("getVisibleFlatColumns", () => e.getAllFlatColumns()), e.getVisibleLeafColumns = t("getVisibleLeafColumns", () => e.getAllLeafColumns()), e.getLeftVisibleLeafColumns = t("getLeftVisibleLeafColumns", () => e.getLeftLeafColumns()), e.getRightVisibleLeafColumns = t("getRightVisibleLeafColumns", () => e.getRightLeafColumns()), e.getCenterVisibleLeafColumns = t("getCenterVisibleLeafColumns", () => e.getCenterLeafColumns()), e.setColumnVisibility = (t) => e.options.onColumnVisibilityChange == null ? void 0 : e.options.onColumnVisibilityChange(t), e.resetColumnVisibility = (t) => {
			e.setColumnVisibility(t ? {} : e.initialState.columnVisibility ?? {});
		}, e.toggleAllColumnsVisible = (t) => {
			t ??= !e.getIsAllColumnsVisible(), e.setColumnVisibility(e.getAllLeafColumns().reduce((e, n) => ({
				...e,
				[n.id]: t || !(n.getCanHide != null && n.getCanHide())
			}), {}));
		}, e.getIsAllColumnsVisible = () => !e.getAllLeafColumns().some((e) => !(e.getIsVisible != null && e.getIsVisible())), e.getIsSomeColumnsVisible = () => e.getAllLeafColumns().some((e) => e.getIsVisible == null ? void 0 : e.getIsVisible()), e.getToggleAllColumnsVisibilityHandler = () => (t) => {
			e.toggleAllColumnsVisible(t.target?.checked);
		};
	}
};
function hM(e, t) {
	return t ? t === "center" ? e.getCenterVisibleLeafColumns() : t === "left" ? e.getLeftVisibleLeafColumns() : e.getRightVisibleLeafColumns() : e.getVisibleLeafColumns();
}
var gM = { createTable: (e) => {
	e._getGlobalFacetedRowModel = e.options.getFacetedRowModel && e.options.getFacetedRowModel(e, "__global__"), e.getGlobalFacetedRowModel = () => e.options.manualFiltering || !e._getGlobalFacetedRowModel ? e.getPreFilteredRowModel() : e._getGlobalFacetedRowModel(), e._getGlobalFacetedUniqueValues = e.options.getFacetedUniqueValues && e.options.getFacetedUniqueValues(e, "__global__"), e.getGlobalFacetedUniqueValues = () => e._getGlobalFacetedUniqueValues ? e._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getGlobalFacetedMinMaxValues = e.options.getFacetedMinMaxValues && e.options.getFacetedMinMaxValues(e, "__global__"), e.getGlobalFacetedMinMaxValues = () => {
		if (e._getGlobalFacetedMinMaxValues) return e._getGlobalFacetedMinMaxValues();
	};
} }, _M = {
	getInitialState: (e) => ({
		globalFilter: void 0,
		...e
	}),
	getDefaultOptions: (e) => ({
		onGlobalFilterChange: uj("globalFilter", e),
		globalFilterFn: "auto",
		getColumnCanGlobalFilter: (t) => {
			var n;
			let r = (n = e.getCoreRowModel().flatRows[0]) == null || (n = n._getAllCellsByColumnId()[t.id]) == null ? void 0 : n.getValue();
			return typeof r == "string" || typeof r == "number";
		}
	}),
	createColumn: (e, t) => {
		e.getCanGlobalFilter = () => (e.columnDef.enableGlobalFilter ?? !0) && (t.options.enableGlobalFilter ?? !0) && (t.options.enableFilters ?? !0) && ((t.options.getColumnCanGlobalFilter == null ? void 0 : t.options.getColumnCanGlobalFilter(e)) ?? !0) && !!e.accessorFn;
	},
	createTable: (e) => {
		e.getGlobalAutoFilterFn = () => eM.includesString, e.getGlobalFilterFn = () => {
			let { globalFilterFn: t } = e.options;
			return dj(t) ? t : t === "auto" ? e.getGlobalAutoFilterFn() : e.options.filterFns?.[t] ?? eM[t];
		}, e.setGlobalFilter = (t) => {
			e.options.onGlobalFilterChange == null || e.options.onGlobalFilterChange(t);
		}, e.resetGlobalFilter = (t) => {
			e.setGlobalFilter(t ? void 0 : e.initialState.globalFilter);
		};
	}
}, vM = {
	getInitialState: (e) => ({
		expanded: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onExpandedChange: uj("expanded", e),
		paginateExpandedRows: !0
	}),
	createTable: (e) => {
		let t = !1, n = !1;
		e._autoResetExpanded = () => {
			if (!t) e._queue(() => {
				t = !0;
			});
			else if (e.options.autoResetAll ?? e.options.autoResetExpanded ?? !e.options.manualExpanding) {
				if (n) return;
				n = !0, e._queue(() => {
					e.resetExpanded(), n = !1;
				});
			}
		}, e.setExpanded = (t) => e.options.onExpandedChange == null ? void 0 : e.options.onExpandedChange(t), e.toggleAllRowsExpanded = (t) => {
			t ?? !e.getIsAllRowsExpanded() ? e.setExpanded(!0) : e.setExpanded({});
		}, e.resetExpanded = (t) => {
			e.setExpanded(t ? {} : e.initialState?.expanded ?? {});
		}, e.getCanSomeRowsExpand = () => e.getPrePaginationRowModel().flatRows.some((e) => e.getCanExpand()), e.getToggleAllRowsExpandedHandler = () => (t) => {
			t.persist == null || t.persist(), e.toggleAllRowsExpanded();
		}, e.getIsSomeRowsExpanded = () => {
			let t = e.getState().expanded;
			return t === !0 || Object.values(t).some(Boolean);
		}, e.getIsAllRowsExpanded = () => {
			let t = e.getState().expanded;
			return typeof t == "boolean" ? t === !0 : !(!Object.keys(t).length || e.getRowModel().flatRows.some((e) => !e.getIsExpanded()));
		}, e.getExpandedDepth = () => {
			let t = 0;
			return (e.getState().expanded === !0 ? Object.keys(e.getRowModel().rowsById) : Object.keys(e.getState().expanded)).forEach((e) => {
				let n = e.split(".");
				t = Math.max(t, n.length);
			}), t;
		}, e.getPreExpandedRowModel = () => e.getSortedRowModel(), e.getExpandedRowModel = () => (!e._getExpandedRowModel && e.options.getExpandedRowModel && (e._getExpandedRowModel = e.options.getExpandedRowModel(e)), e.options.manualExpanding || !e._getExpandedRowModel ? e.getPreExpandedRowModel() : e._getExpandedRowModel());
	},
	createRow: (e, t) => {
		e.toggleExpanded = (n) => {
			t.setExpanded((r) => {
				let i = r === !0 || !!(r != null && r[e.id]), a = {};
				if (r === !0 ? Object.keys(t.getRowModel().rowsById).forEach((e) => {
					a[e] = !0;
				}) : a = r, n ??= !i, !i && n) return {
					...a,
					[e.id]: !0
				};
				if (i && !n) {
					let { [e.id]: t, ...n } = a;
					return n;
				}
				return r;
			});
		}, e.getIsExpanded = () => {
			let n = t.getState().expanded;
			return !!((t.options.getIsRowExpanded == null ? void 0 : t.options.getIsRowExpanded(e)) ?? (n === !0 || n?.[e.id]));
		}, e.getCanExpand = () => {
			var n;
			return (t.options.getRowCanExpand == null ? void 0 : t.options.getRowCanExpand(e)) ?? ((t.options.enableExpanding ?? !0) && !!((n = e.subRows) != null && n.length));
		}, e.getIsAllParentsExpanded = () => {
			let n = !0, r = e;
			for (; n && r.parentId;) r = t.getRow(r.parentId, !0), n = r.getIsExpanded();
			return n;
		}, e.getToggleExpandedHandler = () => {
			let t = e.getCanExpand();
			return () => {
				t && e.toggleExpanded();
			};
		};
	}
}, yM = 0, bM = 10, xM = () => ({
	pageIndex: yM,
	pageSize: bM
}), SM = {
	getInitialState: (e) => ({
		...e,
		pagination: {
			...xM(),
			...e?.pagination
		}
	}),
	getDefaultOptions: (e) => ({ onPaginationChange: uj("pagination", e) }),
	createTable: (e) => {
		let t = !1, n = !1;
		e._autoResetPageIndex = () => {
			if (!t) e._queue(() => {
				t = !0;
			});
			else if (e.options.autoResetAll ?? e.options.autoResetPageIndex ?? !e.options.manualPagination) {
				if (n) return;
				n = !0, e._queue(() => {
					e.resetPageIndex(), n = !1;
				});
			}
		}, e.setPagination = (t) => e.options.onPaginationChange == null ? void 0 : e.options.onPaginationChange((e) => lj(t, e)), e.resetPagination = (t) => {
			e.setPagination(t ? xM() : e.initialState.pagination ?? xM());
		}, e.setPageIndex = (t) => {
			e.setPagination((n) => {
				let r = lj(t, n.pageIndex), i = e.options.pageCount === void 0 || e.options.pageCount === -1 ? 2 ** 53 - 1 : e.options.pageCount - 1;
				return r = Math.max(0, Math.min(r, i)), {
					...n,
					pageIndex: r
				};
			});
		}, e.resetPageIndex = (t) => {
			var n;
			e.setPageIndex(t ? yM : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageIndex) ?? yM);
		}, e.resetPageSize = (t) => {
			var n;
			e.setPageSize(t ? bM : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageSize) ?? bM);
		}, e.setPageSize = (t) => {
			e.setPagination((e) => {
				let n = Math.max(1, lj(t, e.pageSize)), r = e.pageSize * e.pageIndex, i = Math.floor(r / n);
				return {
					...e,
					pageIndex: i,
					pageSize: n
				};
			});
		}, e.setPageCount = (t) => e.setPagination((n) => {
			let r = lj(t, e.options.pageCount ?? -1);
			return typeof r == "number" && (r = Math.max(-1, r)), {
				...n,
				pageCount: r
			};
		}), e.getPageOptions = Q(() => [e.getPageCount()], (e) => {
			let t = [];
			return e && e > 0 && (t = [...Array(e)].fill(null).map((e, t) => t)), t;
		}, $(e.options, "debugTable", "getPageOptions")), e.getCanPreviousPage = () => e.getState().pagination.pageIndex > 0, e.getCanNextPage = () => {
			let { pageIndex: t } = e.getState().pagination, n = e.getPageCount();
			return n === -1 || n !== 0 && t < n - 1;
		}, e.previousPage = () => e.setPageIndex((e) => e - 1), e.nextPage = () => e.setPageIndex((e) => e + 1), e.firstPage = () => e.setPageIndex(0), e.lastPage = () => e.setPageIndex(e.getPageCount() - 1), e.getPrePaginationRowModel = () => e.getExpandedRowModel(), e.getPaginationRowModel = () => (!e._getPaginationRowModel && e.options.getPaginationRowModel && (e._getPaginationRowModel = e.options.getPaginationRowModel(e)), e.options.manualPagination || !e._getPaginationRowModel ? e.getPrePaginationRowModel() : e._getPaginationRowModel()), e.getPageCount = () => e.options.pageCount ?? Math.ceil(e.getRowCount() / e.getState().pagination.pageSize), e.getRowCount = () => e.options.rowCount ?? e.getPrePaginationRowModel().rows.length;
	}
}, CM = () => ({
	top: [],
	bottom: []
}), wM = {
	getInitialState: (e) => ({
		rowPinning: CM(),
		...e
	}),
	getDefaultOptions: (e) => ({ onRowPinningChange: uj("rowPinning", e) }),
	createRow: (e, t) => {
		e.pin = (n, r, i) => {
			let a = r ? e.getLeafRows().map((e) => {
				let { id: t } = e;
				return t;
			}) : [], o = i ? e.getParentRows().map((e) => {
				let { id: t } = e;
				return t;
			}) : [], s = /* @__PURE__ */ new Set([
				...o,
				e.id,
				...a
			]);
			t.setRowPinning((e) => n === "bottom" ? {
				top: (e?.top ?? []).filter((e) => !(s != null && s.has(e))),
				bottom: [...(e?.bottom ?? []).filter((e) => !(s != null && s.has(e))), ...Array.from(s)]
			} : n === "top" ? {
				top: [...(e?.top ?? []).filter((e) => !(s != null && s.has(e))), ...Array.from(s)],
				bottom: (e?.bottom ?? []).filter((e) => !(s != null && s.has(e)))
			} : {
				top: (e?.top ?? []).filter((e) => !(s != null && s.has(e))),
				bottom: (e?.bottom ?? []).filter((e) => !(s != null && s.has(e)))
			});
		}, e.getCanPin = () => {
			let { enableRowPinning: n, enablePinning: r } = t.options;
			return typeof n == "function" ? n(e) : n ?? r ?? !0;
		}, e.getIsPinned = () => {
			let n = [e.id], { top: r, bottom: i } = t.getState().rowPinning, a = n.some((e) => r?.includes(e)), o = n.some((e) => i?.includes(e));
			return a ? "top" : o ? "bottom" : !1;
		}, e.getPinnedIndex = () => {
			let n = e.getIsPinned();
			return n ? ((n === "top" ? t.getTopRows() : t.getBottomRows())?.map((e) => {
				let { id: t } = e;
				return t;
			}))?.indexOf(e.id) ?? -1 : -1;
		};
	},
	createTable: (e) => {
		e.setRowPinning = (t) => e.options.onRowPinningChange == null ? void 0 : e.options.onRowPinningChange(t), e.resetRowPinning = (t) => e.setRowPinning(t ? CM() : e.initialState?.rowPinning ?? CM()), e.getIsSomeRowsPinned = (t) => {
			let n = e.getState().rowPinning;
			return t ? !!n[t]?.length : !!(n.top?.length || n.bottom?.length);
		}, e._getPinnedRows = (t, n, r) => (e.options.keepPinnedRows ?? !0 ? (n ?? []).map((t) => {
			let n = e.getRow(t, !0);
			return n.getIsAllParentsExpanded() ? n : null;
		}) : (n ?? []).map((e) => t.find((t) => t.id === e))).filter(Boolean).map((e) => ({
			...e,
			position: r
		})), e.getTopRows = Q(() => [e.getRowModel().rows, e.getState().rowPinning.top], (t, n) => e._getPinnedRows(t, n, "top"), $(e.options, "debugRows", "getTopRows")), e.getBottomRows = Q(() => [e.getRowModel().rows, e.getState().rowPinning.bottom], (t, n) => e._getPinnedRows(t, n, "bottom"), $(e.options, "debugRows", "getBottomRows")), e.getCenterRows = Q(() => [
			e.getRowModel().rows,
			e.getState().rowPinning.top,
			e.getState().rowPinning.bottom
		], (e, t, n) => {
			let r = /* @__PURE__ */ new Set([...t ?? [], ...n ?? []]);
			return e.filter((e) => !r.has(e.id));
		}, $(e.options, "debugRows", "getCenterRows"));
	}
}, TM = {
	getInitialState: (e) => ({
		rowSelection: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onRowSelectionChange: uj("rowSelection", e),
		enableRowSelection: !0,
		enableMultiRowSelection: !0,
		enableSubRowSelection: !0
	}),
	createTable: (e) => {
		e.setRowSelection = (t) => e.options.onRowSelectionChange == null ? void 0 : e.options.onRowSelectionChange(t), e.resetRowSelection = (t) => e.setRowSelection(t ? {} : e.initialState.rowSelection ?? {}), e.toggleAllRowsSelected = (t) => {
			e.setRowSelection((n) => {
				t = t === void 0 ? !e.getIsAllRowsSelected() : t;
				let r = { ...n }, i = e.getPreGroupedRowModel().flatRows;
				return t ? i.forEach((e) => {
					e.getCanSelect() && (r[e.id] = !0);
				}) : i.forEach((e) => {
					delete r[e.id];
				}), r;
			});
		}, e.toggleAllPageRowsSelected = (t) => e.setRowSelection((n) => {
			let r = t === void 0 ? !e.getIsAllPageRowsSelected() : t, i = { ...n };
			return e.getRowModel().rows.forEach((t) => {
				EM(i, t.id, r, !0, e);
			}), i;
		}), e.getPreSelectedRowModel = () => e.getCoreRowModel(), e.getSelectedRowModel = Q(() => [e.getState().rowSelection, e.getCoreRowModel()], (t, n) => Object.keys(t).length ? eN(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, $(e.options, "debugTable", "getSelectedRowModel")), e.getFilteredSelectedRowModel = Q(() => [e.getState().rowSelection, e.getFilteredRowModel()], (t, n) => Object.keys(t).length ? eN(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, $(e.options, "debugTable", "getFilteredSelectedRowModel")), e.getGroupedSelectedRowModel = Q(() => [e.getState().rowSelection, e.getSortedRowModel()], (t, n) => Object.keys(t).length ? eN(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, $(e.options, "debugTable", "getGroupedSelectedRowModel")), e.getIsAllRowsSelected = () => {
			let t = e.getFilteredRowModel().flatRows, { rowSelection: n } = e.getState(), r = !!(t.length && Object.keys(n).length);
			return r && t.some((e) => e.getCanSelect() && !n[e.id]) && (r = !1), r;
		}, e.getIsAllPageRowsSelected = () => {
			let t = e.getPaginationRowModel().flatRows.filter((e) => e.getCanSelect()), { rowSelection: n } = e.getState(), r = !!t.length;
			return r && t.some((e) => !n[e.id]) && (r = !1), r;
		}, e.getIsSomeRowsSelected = () => {
			let t = Object.keys(e.getState().rowSelection ?? {}).length;
			return t > 0 && t < e.getFilteredRowModel().flatRows.length;
		}, e.getIsSomePageRowsSelected = () => {
			let t = e.getPaginationRowModel().flatRows;
			return !e.getIsAllPageRowsSelected() && t.filter((e) => e.getCanSelect()).some((e) => e.getIsSelected() || e.getIsSomeSelected());
		}, e.getToggleAllRowsSelectedHandler = () => (t) => {
			e.toggleAllRowsSelected(t.target.checked);
		}, e.getToggleAllPageRowsSelectedHandler = () => (t) => {
			e.toggleAllPageRowsSelected(t.target.checked);
		};
	},
	createRow: (e, t) => {
		e.toggleSelected = (n, r) => {
			let i = e.getIsSelected();
			t.setRowSelection((a) => {
				if (n = n === void 0 ? !i : n, e.getCanSelect() && i === n) return a;
				let o = { ...a };
				return EM(o, e.id, n, r?.selectChildren ?? !0, t), o;
			});
		}, e.getIsSelected = () => {
			let { rowSelection: n } = t.getState();
			return tN(e, n);
		}, e.getIsSomeSelected = () => {
			let { rowSelection: n } = t.getState();
			return nN(e, n) === "some";
		}, e.getIsAllSubRowsSelected = () => {
			let { rowSelection: n } = t.getState();
			return nN(e, n) === "all";
		}, e.getCanSelect = () => typeof t.options.enableRowSelection == "function" ? t.options.enableRowSelection(e) : t.options.enableRowSelection ?? !0, e.getCanSelectSubRows = () => typeof t.options.enableSubRowSelection == "function" ? t.options.enableSubRowSelection(e) : t.options.enableSubRowSelection ?? !0, e.getCanMultiSelect = () => typeof t.options.enableMultiRowSelection == "function" ? t.options.enableMultiRowSelection(e) : t.options.enableMultiRowSelection ?? !0, e.getToggleSelectedHandler = () => {
			let t = e.getCanSelect();
			return (n) => {
				t && e.toggleSelected(n.target?.checked);
			};
		};
	}
}, EM = (e, t, n, r, i) => {
	var a;
	let o = i.getRow(t, !0);
	n ? (o.getCanMultiSelect() || Object.keys(e).forEach((t) => delete e[t]), o.getCanSelect() && (e[t] = !0)) : delete e[t], r && (a = o.subRows) != null && a.length && o.getCanSelectSubRows() && o.subRows.forEach((t) => EM(e, t.id, n, r, i));
};
function eN(e, t) {
	let n = e.getState().rowSelection, r = [], i = {}, a = function(e, t) {
		return e.map((e) => {
			var t;
			let o = tN(e, n);
			if (o && (r.push(e), i[e.id] = e), (t = e.subRows) != null && t.length && (e = {
				...e,
				subRows: a(e.subRows)
			}), o) return e;
		}).filter(Boolean);
	};
	return {
		rows: a(t.rows),
		flatRows: r,
		rowsById: i
	};
}
function tN(e, t) {
	return t[e.id] ?? !1;
}
function nN(e, t, n) {
	var r;
	if (!((r = e.subRows) != null && r.length)) return !1;
	let i = !0, a = !1;
	return e.subRows.forEach((e) => {
		if ((!a || i) && (e.getCanSelect() && (tN(e, t) ? a = !0 : i = !1), e.subRows && e.subRows.length)) {
			let n = nN(e, t);
			n === "all" ? a = !0 : (n === "some" && (a = !0), i = !1);
		}
	}), i ? "all" : a ? "some" : !1;
}
var rN = /([0-9]+)/gm;
function iN(e, t) {
	return e === t ? 0 : e > t ? 1 : -1;
}
function aN(e) {
	return typeof e == "number" ? isNaN(e) || e === 1e400 || e === -1e400 ? "" : String(e) : typeof e == "string" ? e : "";
}
function oN(e, t) {
	let n = e.split(rN).filter(Boolean), r = t.split(rN).filter(Boolean);
	for (; n.length && r.length;) {
		let e = n.shift(), t = r.shift(), i = parseInt(e, 10), a = parseInt(t, 10), o = [i, a].sort();
		if (isNaN(o[0])) {
			if (e > t) return 1;
			if (t > e) return -1;
		} else {
			if (isNaN(o[1])) return isNaN(i) ? -1 : 1;
			if (i > a) return 1;
			if (a > i) return -1;
		}
	}
	return n.length - r.length;
}
var sN = {
	alphanumeric: (e, t, n) => oN(aN(e.getValue(n)).toLowerCase(), aN(t.getValue(n)).toLowerCase()),
	alphanumericCaseSensitive: (e, t, n) => oN(aN(e.getValue(n)), aN(t.getValue(n))),
	text: (e, t, n) => iN(aN(e.getValue(n)).toLowerCase(), aN(t.getValue(n)).toLowerCase()),
	textCaseSensitive: (e, t, n) => iN(aN(e.getValue(n)), aN(t.getValue(n))),
	datetime: (e, t, n) => {
		let r = e.getValue(n), i = t.getValue(n);
		return r > i ? 1 : r < i ? -1 : 0;
	},
	basic: (e, t, n) => iN(e.getValue(n), t.getValue(n))
}, cN = [
	mj,
	mM,
	oM,
	cM,
	_j,
	nM,
	gM,
	_M,
	{
		getInitialState: (e) => ({
			sorting: [],
			...e
		}),
		getDefaultColumnDef: () => ({
			sortingFn: "auto",
			sortUndefined: 1
		}),
		getDefaultOptions: (e) => ({
			onSortingChange: uj("sorting", e),
			isMultiSortEvent: (e) => e.shiftKey
		}),
		createColumn: (e, t) => {
			e.getAutoSortingFn = () => {
				let n = t.getFilteredRowModel().flatRows.slice(10), r = !1;
				for (let t of n) {
					let n = t?.getValue(e.id);
					if (Object.prototype.toString.call(n) === "[object Date]") return sN.datetime;
					if (typeof n == "string" && (r = !0, n.split(rN).length > 1)) return sN.alphanumeric;
				}
				return r ? sN.text : sN.basic;
			}, e.getAutoSortDir = () => typeof t.getFilteredRowModel().flatRows[0]?.getValue(e.id) == "string" ? "asc" : "desc", e.getSortingFn = () => {
				if (!e) throw Error();
				return dj(e.columnDef.sortingFn) ? e.columnDef.sortingFn : e.columnDef.sortingFn === "auto" ? e.getAutoSortingFn() : t.options.sortingFns?.[e.columnDef.sortingFn] ?? sN[e.columnDef.sortingFn];
			}, e.toggleSorting = (n, r) => {
				let i = e.getNextSortingOrder(), a = n != null;
				t.setSorting((o) => {
					let s = o?.find((t) => t.id === e.id), c = o?.findIndex((t) => t.id === e.id), l = [], u, d = a ? n : i === "desc";
					return (u = o != null && o.length && e.getCanMultiSort() && r ? s ? "toggle" : "add" : o != null && o.length && c !== o.length - 1 ? "replace" : s ? "toggle" : "replace") == "toggle" && (a || i || (u = "remove")), u === "add" ? (l = [...o, {
						id: e.id,
						desc: d
					}]).splice(0, l.length - (t.options.maxMultiSortColCount ?? 2 ** 53 - 1)) : l = u === "toggle" ? o.map((t) => t.id === e.id ? {
						...t,
						desc: d
					} : t) : u === "remove" ? o.filter((t) => t.id !== e.id) : [{
						id: e.id,
						desc: d
					}], l;
				});
			}, e.getFirstSortDir = () => e.columnDef.sortDescFirst ?? t.options.sortDescFirst ?? e.getAutoSortDir() === "desc" ? "desc" : "asc", e.getNextSortingOrder = (n) => {
				let r = e.getFirstSortDir(), i = e.getIsSorted();
				return i ? i !== r && (t.options.enableSortingRemoval ?? !0) && (!n || (t.options.enableMultiRemove ?? !0)) ? !1 : i === "desc" ? "asc" : "desc" : r;
			}, e.getCanSort = () => (e.columnDef.enableSorting ?? !0) && (t.options.enableSorting ?? !0) && !!e.accessorFn, e.getCanMultiSort = () => e.columnDef.enableMultiSort ?? t.options.enableMultiSort ?? !!e.accessorFn, e.getIsSorted = () => {
				let n = t.getState().sorting?.find((t) => t.id === e.id);
				return n ? n.desc ? "desc" : "asc" : !1;
			}, e.getSortIndex = () => t.getState().sorting?.findIndex((t) => t.id === e.id) ?? -1, e.clearSorting = () => {
				t.setSorting((t) => t != null && t.length ? t.filter((t) => t.id !== e.id) : []);
			}, e.getToggleSortingHandler = () => {
				let n = e.getCanSort();
				return (r) => {
					n && (r.persist == null || r.persist(), e.toggleSorting == null || e.toggleSorting(void 0, e.getCanMultiSort() ? t.options.isMultiSortEvent == null ? void 0 : t.options.isMultiSortEvent(r) : !1));
				};
			};
		},
		createTable: (e) => {
			e.setSorting = (t) => e.options.onSortingChange == null ? void 0 : e.options.onSortingChange(t), e.resetSorting = (t) => {
				e.setSorting(t ? [] : e.initialState?.sorting ?? []);
			}, e.getPreSortedRowModel = () => e.getGroupedRowModel(), e.getSortedRowModel = () => (!e._getSortedRowModel && e.options.getSortedRowModel && (e._getSortedRowModel = e.options.getSortedRowModel(e)), e.options.manualSorting || !e._getSortedRowModel ? e.getPreSortedRowModel() : e._getSortedRowModel());
		}
	},
	aM,
	vM,
	SM,
	wM,
	TM,
	dM
];
// node_modules/.pnpm/@tanstack+react-table@8.21.3_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/@tanstack/react-table/build/lib/index.mjs
function lN(e, t) {
	return e ? function(e) {
		return typeof e == "function" && (() => {
			let t = Object.getPrototypeOf(e);
			return t.prototype && t.prototype.isReactComponent;
		})();
	}(e) || typeof e == "function" || typeof e == "object" && typeof e.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(e.$$typeof.description) ? /*#__PURE__*/ _.createElement(e, t) : e : null;
}
var uN = {
	active: "success",
	completed: "success",
	success: "success",
	healthy: "success",
	paid: "success",
	pending: "warning",
	processing: "info",
	running: "info",
	warning: "warning",
	failed: "destructive",
	error: "destructive",
	cancelled: "destructive",
	inactive: "muted",
	draft: "muted"
};
function dN(e, t) {
	if (e == null || e === "") return /* @__PURE__ */ C.jsx("span", {
		className: "text-muted-foreground/60",
		children: "—"
	});
	if (t.format === "badge") {
		let n = String(e);
		return /* @__PURE__ */ C.jsx(lA, {
			variant: uN[n.toLowerCase()] || t.badgeVariant || "secondary",
			children: n
		});
	}
	if (t.format === "boolean") return e === !0 || e === "true" || e === 1 || e === "yes" ? /* @__PURE__ */ C.jsxs("span", {
		className: "inline-flex items-center gap-1 text-[color-mix(in_oklab,var(--success)_80%,var(--foreground))]",
		children: [/* @__PURE__ */ C.jsx(e9, { className: "size-3.5" }), " Yes"]
	}) : /* @__PURE__ */ C.jsxs("span", {
		className: "inline-flex items-center gap-1 text-muted-foreground",
		children: [/* @__PURE__ */ C.jsx(pw, { className: "size-3.5" }), " No"]
	});
	if (t.format === "progress") {
		let t = Math.max(0, Math.min(100, Number(e) || 0));
		return /* @__PURE__ */ C.jsxs("span", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ C.jsx("span", {
				className: "h-1.5 w-16 overflow-hidden rounded-full bg-muted",
				children: /* @__PURE__ */ C.jsx("span", {
					className: "block h-full rounded-full bg-primary",
					style: { width: `${t}%` }
				})
			}), /* @__PURE__ */ C.jsxs("span", {
				className: "text-xs tabular-nums text-muted-foreground",
				children: [Math.round(t), "%"]
			})]
		});
	}
	if (t.format === "date") return /* @__PURE__ */ C.jsx("span", {
		className: "tabular-nums",
		children: eA(String(e)) || String(e)
	});
	if (t.format === "mono" || t.format === "code") return /* @__PURE__ */ C.jsx("code", {
		className: "rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]",
		children: String(e)
	});
	if (t.format === "number" || t.format === "auto" && typeof e == "number") {
		let t = Number(e);
		if (Number.isFinite(t)) return /* @__PURE__ */ C.jsx("span", {
			className: "tabular-nums",
			children: t.toLocaleString(void 0, { maximumFractionDigits: 2 })
		});
	}
	return /* @__PURE__ */ C.jsx("span", { children: String(e) });
}
function fN(e) {
	return e === null ? "null" : Array.isArray(e) ? "array" : typeof e == "object" ? "object" : typeof e == "string" ? "string" : typeof e == "number" ? "number" : typeof e == "boolean" ? "boolean" : "other";
}
var pN = {
	string: "text-[color-mix(in_oklab,var(--success)_72%,var(--foreground))]",
	number: "text-[color-mix(in_oklab,var(--info)_78%,var(--foreground))]",
	boolean: "text-[color-mix(in_oklab,var(--warning)_75%,var(--foreground))]",
	null: "text-muted-foreground italic",
	other: "text-foreground"
};
function mN({ value: e }) {
	let t = fN(e);
	return t === "string" ? /* @__PURE__ */ C.jsxs("span", {
		className: pN.string,
		children: [
			"\"",
			String(e),
			"\""
		]
	}) : t === "null" ? /* @__PURE__ */ C.jsx("span", {
		className: pN.null,
		children: "null"
	}) : t === "boolean" || t === "number" ? /* @__PURE__ */ C.jsx("span", {
		className: pN[t],
		children: String(e)
	}) : /* @__PURE__ */ C.jsx("span", {
		className: "text-muted-foreground",
		children: String(e)
	});
}
function hN({ name: e, value: t, depth: n, defaultOpenDepth: r, isLast: i }) {
	let a = fN(t), o = a === "object" || a === "array", [s, c] = _.useState(n < r), l = o ? a === "array" ? t.map((e, t) => [String(t), e]) : Object.entries(t) : [];
	if (!o) return /* @__PURE__ */ C.jsxs("div", {
		className: "flex gap-1.5 leading-6",
		children: [
			e === null ? null : /* @__PURE__ */ C.jsxs("span", {
				className: "text-muted-foreground",
				children: [e, ":"]
			}),
			/* @__PURE__ */ C.jsx(mN, { value: t }),
			i ? null : /* @__PURE__ */ C.jsx("span", {
				className: "text-muted-foreground",
				children: ","
			})
		]
	});
	let u = a === "array" ? "[" : "{", d = a === "array" ? "]" : "}", f = l.length, p = a === "array" ? `[${f} item${f === 1 ? "" : "s"}]` : `{${f} key${f === 1 ? "" : "s"}}`;
	return /* @__PURE__ */ C.jsxs("div", {
		className: "leading-6",
		children: [/* @__PURE__ */ C.jsxs("div", {
			className: "flex items-center gap-1",
			children: [
				/* @__PURE__ */ C.jsx("button", {
					type: "button",
					"aria-expanded": s,
					"aria-label": s ? `Collapse ${e ?? "root"}` : `Expand ${e ?? "root"}`,
					onClick: () => c((e) => !e),
					className: "stx-focus-ring inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground",
					children: /* @__PURE__ */ C.jsx(o9, { className: Z("size-3 transition-transform", s && "rotate-90") })
				}),
				e === null ? null : /* @__PURE__ */ C.jsxs("span", {
					className: "text-muted-foreground",
					children: [e, ":"]
				}),
				/* @__PURE__ */ C.jsx("span", {
					className: "text-muted-foreground",
					children: u
				}),
				s ? null : /* @__PURE__ */ C.jsxs(C.Fragment, { children: [/* @__PURE__ */ C.jsx("button", {
					type: "button",
					onClick: () => c(!0),
					className: "rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground hover:text-foreground",
					children: p
				}), /* @__PURE__ */ C.jsxs("span", {
					className: "text-muted-foreground",
					children: [d, i ? "" : ","]
				})] })
			]
		}), s ? /* @__PURE__ */ C.jsxs(C.Fragment, { children: [/* @__PURE__ */ C.jsx("div", {
			className: "ml-3 border-l border-border/70 pl-3",
			children: l.map(([e, t], i) => /* @__PURE__ */ C.jsx(hN, {
				name: a === "array" ? String(i) : /^[A-Za-z_$][\w$]*$/.test(e) ? e : JSON.stringify(e),
				value: t,
				depth: n + 1,
				defaultOpenDepth: r,
				isLast: i === l.length - 1
			}, e))
		}), /* @__PURE__ */ C.jsxs("div", {
			className: "flex gap-1.5 leading-6",
			children: [/* @__PURE__ */ C.jsx("span", {
				className: "text-muted-foreground",
				children: d
			}), i ? null : /* @__PURE__ */ C.jsx("span", {
				className: "text-muted-foreground",
				children: ","
			})]
		})] }) : null]
	});
}
function gN(e) {
	return /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(e);
}
function _N(e) {
	try {
		return JSON.parse(e);
	} catch {
		return e;
	}
}
function vN() {
	let e = {};
	if (typeof document > "u" || typeof document.cookie != "string") return e;
	for (let t of document.cookie.split(";")) {
		let n = t.indexOf("=");
		if (n === -1) continue;
		let r = t.slice(0, n).trim();
		if (!r || r in e) continue;
		let i = t.slice(n + 1).trim();
		try {
			i = decodeURIComponent(i);
		} catch {}
		e[r] = _N(i);
	}
	return e;
}
function yN(e, t, n) {
	if (!gN(e)) return null;
	let r = n && typeof n == "object" ? n : {}, i = [`${e}=${encodeURIComponent(typeof t == "string" ? t : JSON.stringify(t))}`], a = typeof r.path == "string" && r.path ? r.path : "/";
	i.push(`Path=${a}`);
	let o = r.maxAge ?? r.max_age;
	typeof o == "number" && Number.isFinite(o) && i.push(`Max-Age=${Math.floor(o)}`);
	let s = function(e) {
		if (typeof e != "string" || !e.trim()) return null;
		let t = new Date(e);
		return Number.isNaN(t.getTime()) ? null : t.toUTCString();
	}(r.expires);
	s && i.push(`Expires=${s}`), typeof r.domain == "string" && r.domain && i.push(`Domain=${r.domain}`), r.secure === !0 && i.push("Secure");
	let c = r.sameSite ?? r.same_site;
	if (c === !0) i.push("SameSite=Strict");
	else if (typeof c == "string") {
		let e = c.toLowerCase();
		(e === "strict" || e === "lax" || e === "none") && i.push(`SameSite=${e[0].toUpperCase()}${e.slice(1)}`);
	}
	return i.join("; ");
}
function bN(e, t) {
	let n = Object.keys(e).sort(), r = Object.keys(t).sort();
	if (n.length !== r.length) return !1;
	for (let i = 0; i < n.length; i += 1) if (n[i] !== r[i] || JSON.stringify(e[n[i]]) !== JSON.stringify(t[r[i]])) return !1;
	return !0;
}
// src/components/overlays.tsx
function xN({ body: e, items: t }) {
	let n = e == null ? "" : String(e), r = Array.isArray(t) ? t.map(String) : [];
	return !n && r.length === 0 ? null : /* @__PURE__ */ C.jsxs("div", {
		className: "grid gap-3 text-sm leading-relaxed text-muted-foreground",
		children: [n ? /* @__PURE__ */ C.jsx("p", {
			className: "whitespace-pre-wrap",
			children: n
		}) : null, r.length > 0 ? /* @__PURE__ */ C.jsx("ul", {
			className: "grid list-disc gap-1.5 pl-5 marker:text-muted-foreground",
			children: r.map((e, t) => /* @__PURE__ */ C.jsx("li", { children: e }, t))
		}) : null]
	});
}
function SN() {
	let { props: e, kind: t } = E(), n = D(), r = b(), [i, a] = _.useState(!1), o = t === "alert_dialog" || !!e.alert, s = {
		sm: "24rem",
		md: "32rem",
		lg: "44rem",
		xl: "56rem"
	}[e.size || "md"] ?? "32rem", c = /* @__PURE__ */ C.jsx(xN, {
		body: e.body,
		items: e.items
	}), l = /* @__PURE__ */ C.jsxs("div", {
		className: "mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
		children: [e.show_cancel === !1 ? null : /* @__PURE__ */ C.jsx("button", {
			type: "button",
			"data-stx-dialog-cancel": !0,
			className: oA({ variant: "outline" }),
			onClick: () => {
				a(!1), n("cancel", !0);
			},
			children: e.cancel_label || "Cancel"
		}), /* @__PURE__ */ C.jsx("button", {
			type: "button",
			"data-stx-dialog-confirm": !0,
			className: oA({ variant: e.confirm_variant || "default" }),
			onClick: () => {
				a(!1), n("confirm", !0);
			},
			children: e.confirm_label || "Continue"
		})]
	}), u = /* @__PURE__ */ C.jsxs("button", {
		type: "button",
		"data-stx-dialog-trigger": !0,
		disabled: !!e.disabled,
		className: oA({
			variant: e.trigger_variant || (o ? "outline" : "default"),
			size: e.trigger_size || "default"
		}),
		children: [e.trigger_icon ? /* @__PURE__ */ C.jsx(bE, { name: e.trigger_icon }) : null, e.trigger_label || "Open"]
	}), d = o ? cp : _f, f = o ? lp : vf, p = e.title ? String(e.title) : String(e.trigger_label || "Dialog"), m = /* @__PURE__ */ C.jsxs("div", {
		className: "stx-dialog-content",
		"data-stx-dialog-content": !0,
		style: { "--stx-dialog-width": s },
		children: [
			/* @__PURE__ */ C.jsxs("div", {
				className: "grid gap-1.5 pr-8",
				children: [/* @__PURE__ */ C.jsx(d, {
					asChild: !0,
					children: /* @__PURE__ */ C.jsx("h2", {
						className: Z("stx-heading text-lg font-semibold leading-tight tracking-tight", !e.title && "sr-only"),
						children: p
					})
				}), e.description ? /* @__PURE__ */ C.jsx(f, {
					asChild: !0,
					children: /* @__PURE__ */ C.jsx("p", {
						className: "text-sm text-muted-foreground",
						children: e.description
					})
				}) : null]
			}),
			/* @__PURE__ */ C.jsx("div", {
				className: "mt-4",
				children: c
			}),
			l,
			/* @__PURE__ */ C.jsx("button", {
				type: "button",
				"aria-label": "Close dialog",
				className: "stx-focus-ring absolute right-4 top-4 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
				onClick: () => {
					a(!1), n("cancel", !0);
				},
				children: /* @__PURE__ */ C.jsx(_E, { className: "size-4" })
			})
		]
	});
	return o ? /* @__PURE__ */ C.jsxs(np, {
		open: i,
		onOpenChange: a,
		children: [/* @__PURE__ */ C.jsx(rp, {
			asChild: !0,
			children: u
		}), /* @__PURE__ */ C.jsxs(ip, {
			container: r ?? void 0,
			children: [/* @__PURE__ */ C.jsx(H, { className: "stx-overlay stx-animate-in" }), /* @__PURE__ */ C.jsx(sp, {
				className: "relative",
				...e.description ? {} : { "aria-describedby": void 0 },
				onEscapeKeyDown: (e) => e.preventDefault(),
				children: m
			})]
		})]
	}) : /* @__PURE__ */ C.jsxs(ef, {
		open: i,
		onOpenChange: a,
		children: [/* @__PURE__ */ C.jsx(nf, {
			asChild: !0,
			children: u
		}), /* @__PURE__ */ C.jsxs(sf, {
			container: r ?? void 0,
			children: [/* @__PURE__ */ C.jsx(lf, { className: "stx-overlay stx-animate-in" }), /* @__PURE__ */ C.jsx(pf, {
				className: "relative",
				...e.description ? {} : { "aria-describedby": void 0 },
				onCloseAutoFocus: (e) => e.preventDefault(),
				children: m
			})]
		})]
	});
}
var CN = {
	right: "stx-sheet-right stx-animate-slide-right",
	left: "stx-sheet-left stx-animate-slide-left",
	top: "stx-sheet-top stx-animate-slide-top",
	bottom: "stx-sheet-bottom stx-animate-slide-bottom"
};
function wN({ children: e }) {
	return /* @__PURE__ */ C.jsx(vx, {
		delayDuration: 200,
		children: e
	});
}
// src/app.tsx
function TN({ kind: e }) {
	return /* @__PURE__ */ C.jsxs("div", {
		role: "alert",
		className: "rounded-[var(--radius)] border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive",
		children: ["Unknown streamlit-stx component kind: ", /* @__PURE__ */ C.jsx("code", {
			className: "font-mono",
			children: e
		})]
	});
}
var EN = class extends _.Component {
	state = { error: null };
	static getDerivedStateFromError(e) {
		return { error: e };
	}
	componentDidCatch(e, t) {
		console.error("streamlit-stx component error", e, t.componentStack);
	}
	render() {
		return this.state.error ? /* @__PURE__ */ C.jsxs("div", {
			role: "alert",
			"data-stx-error": !0,
			className: "rounded-[var(--radius)] border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive",
			children: [/* @__PURE__ */ C.jsx("div", {
				className: "font-semibold",
				children: "This component failed to render."
			}), /* @__PURE__ */ C.jsx("div", {
				className: "mt-1 font-mono text-xs opacity-80",
				children: this.state.error.message
			})]
		}) : this.props.children;
	}
}, eP = {
	button: function() {
		let { props: e, setTrigger: t } = E(), n = e.variant || "default", r = e.size || "default", [i, a] = _.useState(!1), o = !!e.loading || i, s = !!e.disabled || o, c = !!e.daisy, l = () => {
			s || (!e.confirm || typeof window > "u" || window.confirm(String(e.confirm))) && (a(!0), t("clicked", !0), window.setTimeout(() => a(!1), 1200));
		}, u = /* @__PURE__ */ C.jsxs(C.Fragment, { children: [
			o ? c ? /* @__PURE__ */ C.jsx("span", { className: "loading loading-spinner loading-xs" }) : /* @__PURE__ */ C.jsx(sA, { className: "size-4" }) : e.icon ? /* @__PURE__ */ C.jsx(bE, { name: e.icon }) : null,
			e.label,
			e.icon_right ? /* @__PURE__ */ C.jsx(bE, { name: e.icon_right }) : null
		] });
		return /* @__PURE__ */ C.jsx("div", {
			className: Z("stx-flex", e.full_width ? "w-full" : "inline-flex"),
			children: /* @__PURE__ */ C.jsx("button", {
				type: "button",
				"data-stx-button": !0,
				"aria-busy": o || void 0,
				title: e.tooltip || void 0,
				disabled: s,
				onClick: l,
				className: Z(oA({
					variant: n,
					size: r
				}), c && "btn", c && ({
					default: "btn-primary",
					secondary: "btn-secondary",
					destructive: "btn-error",
					outline: "btn-outline",
					ghost: "btn-ghost",
					link: "btn-link",
					success: "btn-success"
				}[n] || "btn-primary"), c && (r === "sm" ? "btn-sm" : r === "lg" ? "btn-lg" : r === "icon" || r === "icon-sm" ? "btn-square" : ""), e.full_width && "w-full", e.className),
				children: u
			})
		});
	},
	link_button: function() {
		let { props: e } = E(), t = e.variant || "default", n = e.size || "default", r = e.target || (e.external === !1 ? void 0 : "_blank"), i = !!e.daisy;
		return /* @__PURE__ */ C.jsx("div", {
			className: Z(e.full_width ? "flex w-full" : "inline-flex"),
			children: /* @__PURE__ */ C.jsxs("a", {
				href: e.href || "#",
				target: r,
				rel: r === "_blank" ? "noopener noreferrer" : void 0,
				className: Z(oA({
					variant: t,
					size: n
				}), i && "btn", i && "btn-primary", e.full_width && "w-full", e.className),
				"data-stx-link-button": !0,
				children: [
					e.icon ? /* @__PURE__ */ C.jsx(bE, { name: e.icon }) : null,
					e.label,
					e.icon_right ? /* @__PURE__ */ C.jsx(bE, { name: e.icon_right }) : null
				]
			})
		});
	},
	input: function() {
		let { props: e } = E(), t = _.useId(), [n, r] = k("value", String(e.value ?? "")), [i, a] = _.useState(n), [o, s] = _.useState(!1), [c, l] = _.useState(!1);
		_.useEffect(() => {
			c || a(n);
		}, [n, c]);
		let u = _.useCallback(() => {
			i !== n && r(i);
		}, [
			i,
			n,
			r
		]), d = e.type === "password" && o ? "text" : e.type || "text", f = e.prefix_icon || e.icon, p = !!(e.prefix || f), m = !!(e.suffix || e.clearable || e.type === "password");
		return /* @__PURE__ */ C.jsx(hA, {
			label: e.label,
			helper: e.helper,
			error: e.error,
			htmlFor: t,
			required: e.required,
			className: e.className,
			children: /* @__PURE__ */ C.jsxs("div", {
				className: "relative flex items-center",
				children: [
					p ? /* @__PURE__ */ C.jsxs("span", {
						className: "pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center gap-1.5 pl-3 text-xs text-muted-foreground",
						children: [f ? /* @__PURE__ */ C.jsx(bE, {
							name: f,
							className: "size-4"
						}) : null, e.prefix ? /* @__PURE__ */ C.jsx("span", { children: e.prefix }) : null]
					}) : null,
					/* @__PURE__ */ C.jsx("input", {
						id: t,
						"data-stx-input": !0,
						type: d,
						value: i,
						placeholder: e.placeholder || "",
						disabled: !!e.disabled,
						readOnly: !!e.readonly,
						required: !!e.required,
						autoComplete: e.autocomplete || "off",
						"aria-invalid": e.error ? !0 : void 0,
						onChange: (t) => {
							a(t.target.value), e.live && r(t.target.value);
						},
						onFocus: () => l(!0),
						onBlur: () => {
							l(!1), u();
						},
						onKeyDown: (e) => function(e, t) {
							e.key === "Enter" && !e.shiftKey && (e.preventDefault(), t()), e.key === "Escape" && t();
						}(e, u),
						className: Z("input input-bordered h-9 w-full rounded-[var(--radius-field)] bg-background text-sm text-foreground shadow-none transition-shadow placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40", p && (e.prefix ? "pl-[4.6rem]" : "pl-9"), m && "pr-9", e.error && "input-error")
					}),
					/* @__PURE__ */ C.jsxs("div", {
						className: "absolute inset-y-0 right-0 flex items-center gap-0.5 pr-1.5",
						children: [
							e.clearable && i ? /* @__PURE__ */ C.jsx("button", {
								type: "button",
								"aria-label": "Clear input",
								className: "stx-focus-ring rounded p-1 text-muted-foreground hover:text-foreground",
								onClick: () => {
									a(""), r("");
								},
								children: /* @__PURE__ */ C.jsx(_E, { className: "size-3.5" })
							}) : null,
							e.type === "password" ? /* @__PURE__ */ C.jsx("button", {
								type: "button",
								"aria-label": o ? "Hide password" : "Show password",
								className: "stx-focus-ring rounded p-1 text-muted-foreground hover:text-foreground",
								onClick: () => s((e) => !e),
								children: o ? /* @__PURE__ */ C.jsx(yS, { className: "size-4" }) : /* @__PURE__ */ C.jsx(xS, { className: "size-4" })
							}) : null,
							e.suffix ? /* @__PURE__ */ C.jsx("span", {
								className: "px-1.5 text-xs text-muted-foreground",
								children: e.suffix
							}) : null
						]
					})
				]
			})
		});
	},
	textarea: function() {
		let { props: e } = E(), t = _.useId(), [n, r] = k("value", String(e.value ?? "")), [i, a] = _.useState(n), [o, s] = _.useState(!1);
		_.useEffect(() => {
			o || a(n);
		}, [n, o]);
		let c = _.useCallback(() => {
			i !== n && r(i);
		}, [
			i,
			n,
			r
		]);
		return /* @__PURE__ */ C.jsx(hA, {
			label: e.label,
			helper: e.helper,
			error: e.error,
			htmlFor: t,
			required: e.required,
			className: e.className,
			action: e.max_length ? /* @__PURE__ */ C.jsxs("span", {
				className: "text-[11px] tabular-nums text-muted-foreground",
				children: [
					i.length,
					"/",
					e.max_length
				]
			}) : void 0,
			children: /* @__PURE__ */ C.jsx("textarea", {
				id: t,
				"data-stx-textarea": !0,
				value: i,
				rows: e.rows || 3,
				placeholder: e.placeholder || "",
				disabled: !!e.disabled,
				readOnly: !!e.readonly,
				maxLength: e.max_length || void 0,
				"aria-invalid": e.error ? !0 : void 0,
				onChange: (t) => {
					a(t.target.value), e.live && r(t.target.value);
				},
				onFocus: () => s(!0),
				onBlur: () => {
					s(!1), c();
				},
				onKeyDown: (e) => {
					e.key === "Enter" && (e.metaKey || e.ctrlKey) && (e.preventDefault(), c());
				},
				className: Z("textarea textarea-bordered w-full rounded-[var(--radius-field)] bg-background text-sm leading-relaxed text-foreground shadow-none placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40", e.error && "textarea-error")
			})
		});
	},
	number_input: function() {
		let { props: e } = E(), t = _.useId(), n = e.value === void 0 || e.value === null ? "" : String(e.value), [r, i] = k("value", e.value === void 0 ? null : Number(e.value)), [a, o] = _.useState(n), s = e.min === void 0 || e.min === null ? void 0 : Number(e.min), c = e.max === void 0 || e.max === null ? void 0 : Number(e.max), l = Number(e.step ?? 1);
		_.useEffect(() => {
			o(r == null ? "" : String(r));
		}, [r]);
		let u = (e) => {
			let t = e;
			return s !== void 0 && (t = Math.max(s, t)), c !== void 0 && (t = Math.min(c, t)), t;
		}, d = (t) => {
			if (t === "" || t === null) {
				if (e.required) {
					o(String(r ?? ""));
					return;
				}
				o(""), i(null);
				return;
			}
			let n = Number(t);
			if (Number.isNaN(n)) {
				o(String(r ?? ""));
				return;
			}
			let a = u(n);
			o(String(a)), i(a);
		};
		return /* @__PURE__ */ C.jsx(hA, {
			label: e.label,
			helper: e.helper,
			error: e.error,
			htmlFor: t,
			className: e.className,
			children: /* @__PURE__ */ C.jsxs("div", {
				className: "join w-full",
				children: [
					/* @__PURE__ */ C.jsx("button", {
						type: "button",
						"aria-label": "Decrease value",
						disabled: !!e.disabled || s !== void 0 && Number(r) <= s,
						className: "btn btn-outline join-item h-9 min-h-0 px-3",
						onClick: () => d((Number(r) || 0) - l),
						children: "−"
					}),
					/* @__PURE__ */ C.jsx("input", {
						id: t,
						"data-stx-number-input": !0,
						type: "number",
						inputMode: "decimal",
						value: a,
						min: s,
						max: c,
						step: l,
						disabled: !!e.disabled,
						placeholder: e.placeholder || "",
						onChange: (e) => o(e.target.value),
						onBlur: () => d(a),
						onKeyDown: (e) => {
							e.key === "Enter" && (e.preventDefault(), d(a));
						},
						className: Z("input input-bordered join-item h-9 w-full rounded-none bg-background text-center text-sm tabular-nums text-foreground shadow-none focus:outline-none focus:ring-2 focus:ring-ring/40", e.error && "input-error")
					}),
					/* @__PURE__ */ C.jsx("button", {
						type: "button",
						"aria-label": "Increase value",
						disabled: !!e.disabled || c !== void 0 && Number(r) >= c,
						className: "btn btn-outline join-item h-9 min-h-0 px-3",
						onClick: () => d((Number(r) || 0) + l),
						children: "+"
					})
				]
			})
		});
	},
	checkbox: function() {
		let { props: e } = E(), t = _.useId(), [n, r] = k("checked", !!(e.value ?? e.checked ?? !1));
		return /* @__PURE__ */ C.jsxs("div", {
			className: Z("flex flex-col gap-1", e.className),
			children: [/* @__PURE__ */ C.jsxs("div", {
				className: "flex items-start gap-2.5",
				children: [/* @__PURE__ */ C.jsx("input", {
					id: t,
					"data-stx-checkbox": !0,
					type: "checkbox",
					className: Z("checkbox checkbox-primary checkbox-sm mt-0.5 shrink-0", e.error && "checkbox-error"),
					checked: n,
					disabled: !!e.disabled,
					onChange: (e) => r(e.target.checked)
				}), /* @__PURE__ */ C.jsxs("div", {
					className: "grid gap-0.5 leading-none",
					children: [/* @__PURE__ */ C.jsx("label", {
						htmlFor: t,
						className: "cursor-pointer text-sm font-medium leading-snug",
						children: e.label
					}), e.description ? /* @__PURE__ */ C.jsx("p", {
						className: "text-xs leading-snug text-muted-foreground",
						children: e.description
					}) : null]
				})]
			}), e.error ? /* @__PURE__ */ C.jsx("p", {
				className: "text-xs font-medium text-destructive",
				children: e.error
			}) : null]
		});
	},
	switch: function() {
		let { props: e } = E(), t = _.useId(), [n, r] = k("checked", !!(e.value ?? e.checked ?? !1));
		return /* @__PURE__ */ C.jsx("div", {
			className: Z("flex flex-col gap-1", e.className),
			children: /* @__PURE__ */ C.jsxs("div", {
				className: "flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ C.jsxs("div", {
					className: "grid gap-0.5",
					children: [/* @__PURE__ */ C.jsx("label", {
						htmlFor: t,
						className: "cursor-pointer text-sm font-medium leading-snug",
						children: e.label
					}), e.description ? /* @__PURE__ */ C.jsx("p", {
						className: "text-xs leading-snug text-muted-foreground",
						children: e.description
					}) : null]
				}), /* @__PURE__ */ C.jsx("input", {
					id: t,
					"data-stx-switch": !0,
					type: "checkbox",
					role: "switch",
					className: "toggle toggle-primary toggle-sm shrink-0",
					checked: n,
					disabled: !!e.disabled,
					onChange: (e) => r(e.target.checked)
				})]
			})
		});
	},
	checkbox_group: function() {
		let { props: e } = E(), t = TA(), n = _.useMemo(() => nA(e.options), [e.options]), [r, i] = k("value", Array.isArray(e.value) ? e.value.map(String) : []), a = (e, t) => {
			let a = new Set(r);
			t ? a.add(e) : a.delete(e), i(n.map((e) => e.value).filter((e) => a.has(e)));
		};
		return /* @__PURE__ */ C.jsxs("fieldset", {
			className: Z("flex flex-col gap-2", e.className),
			disabled: !!e.disabled,
			children: [
				e.label ? /* @__PURE__ */ C.jsx("legend", {
					className: "mb-1 text-[13px] font-medium",
					children: e.label
				}) : null,
				/* @__PURE__ */ C.jsx("div", {
					className: Z("grid gap-2.5", e.orientation === "horizontal" ? "grid-cols-2" : "grid-cols-1"),
					children: n.map((n, i) => {
						let o = `${t}-${i}`, s = r.includes(n.value);
						return /* @__PURE__ */ C.jsxs("div", {
							className: "flex items-start gap-2.5",
							children: [/* @__PURE__ */ C.jsx("input", {
								id: o,
								type: "checkbox",
								className: "checkbox checkbox-primary checkbox-sm mt-0.5",
								checked: s,
								disabled: n.disabled || !!e.disabled,
								onChange: (e) => a(n.value, e.target.checked)
							}), /* @__PURE__ */ C.jsxs("div", {
								className: "grid gap-0.5 leading-none",
								children: [/* @__PURE__ */ C.jsx("label", {
									htmlFor: o,
									className: "cursor-pointer text-sm leading-snug",
									children: n.label
								}), n.description ? /* @__PURE__ */ C.jsx("span", {
									className: "text-xs leading-snug text-muted-foreground",
									children: n.description
								}) : null]
							})]
						}, n.value);
					})
				}),
				e.error ? /* @__PURE__ */ C.jsx("p", {
					className: "text-xs font-medium text-destructive",
					children: e.error
				}) : null
			]
		});
	},
	radio_group: function() {
		let { props: e } = E(), t = _.useMemo(() => nA(e.options), [e.options]), [n, r] = k("value", String(e.value ?? "")), i = TA();
		return /* @__PURE__ */ C.jsxs("fieldset", {
			className: Z("flex flex-col gap-2", e.className),
			children: [
				e.label ? /* @__PURE__ */ C.jsx("legend", {
					className: "mb-1 text-[13px] font-medium",
					children: e.label
				}) : null,
				/* @__PURE__ */ C.jsx(r4, {
					value: n || void 0,
					onValueChange: (e) => r(e),
					disabled: !!e.disabled,
					className: Z("grid gap-2.5", e.orientation === "horizontal" ? "auto-cols-fr grid-flow-col" : "grid-cols-1"),
					"aria-label": e.label || "Options",
					children: t.map((e, t) => {
						let n = `${i}-${t}`;
						return /* @__PURE__ */ C.jsxs("div", {
							className: "flex items-start gap-2.5",
							children: [/* @__PURE__ */ C.jsx(c4, {
								id: n,
								value: e.value,
								disabled: e.disabled,
								className: "stx-focus-ring mt-0.5 flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-background transition-colors data-[state=checked]:border-primary disabled:cursor-not-allowed disabled:opacity-50",
								children: /* @__PURE__ */ C.jsx(u4, { className: "block size-2 rounded-full bg-primary" })
							}), /* @__PURE__ */ C.jsxs("div", {
								className: "grid gap-0.5 leading-none",
								children: [/* @__PURE__ */ C.jsx("label", {
									htmlFor: n,
									className: "cursor-pointer text-sm leading-snug",
									children: e.label
								}), e.description ? /* @__PURE__ */ C.jsx("span", {
									className: "text-xs leading-snug text-muted-foreground",
									children: e.description
								}) : null]
							})]
						}, e.value);
					})
				}),
				e.error ? /* @__PURE__ */ C.jsx("p", {
					className: "text-xs font-medium text-destructive",
					children: e.error
				}) : null
			]
		});
	},
	select: function() {
		let { props: e } = E(), t = _.useId(), n = _.useMemo(() => nA(e.options), [e.options]), [r, i] = k("value", String(e.value ?? ""));
		return /* @__PURE__ */ C.jsx(hA, {
			label: e.label,
			helper: e.helper,
			error: e.error,
			htmlFor: t,
			required: e.required,
			className: e.className,
			children: /* @__PURE__ */ C.jsx(EA, {
				id: t,
				value: r,
				onChange: i,
				options: n,
				placeholder: e.placeholder || "Select…",
				disabled: !!e.disabled,
				invalid: !!e.error,
				ariaLabel: typeof e.label == "string" ? e.label : void 0
			})
		});
	},
	combobox: function() {
		let { props: e } = E(), t = _.useId(), n = b(), r = _.useMemo(() => nA(e.options), [e.options]), [i, a] = k("value", String(e.value ?? "")), [o, s] = _.useState(!1), [c, l] = _.useState(""), [u, d] = _.useState(0), f = _.useRef(null), p = r.find((e) => e.value === i), m = _.useMemo(() => {
			let e = c.trim().toLowerCase();
			return e ? r.filter((t) => t.label.toLowerCase().includes(e) || t.value.toLowerCase().includes(e)) : r;
		}, [r, c]), h = (e, t) => {
			if (m.length === 0) return 0;
			let n = e;
			for (; n >= 0 && n < m.length;) {
				if (!m[n].disabled) return n;
				n += t;
			}
			return -1;
		};
		_.useEffect(() => {
			let e = h(0, 1);
			d(e >= 0 ? e : 0);
		}, [
			c,
			o,
			m
		]), _.useEffect(() => {
			o || l("");
		}, [o]);
		let g = (e) => {
			a(e), s(!1);
		};
		return /* @__PURE__ */ C.jsx(hA, {
			label: e.label,
			helper: e.helper,
			error: e.error,
			htmlFor: t,
			className: e.className,
			children: /* @__PURE__ */ C.jsxs(vy, {
				open: o,
				onOpenChange: s,
				children: [/* @__PURE__ */ C.jsx(by, {
					asChild: !0,
					children: /* @__PURE__ */ C.jsxs("button", {
						id: t,
						type: "button",
						role: "combobox",
						"aria-expanded": o,
						"aria-haspopup": "listbox",
						"data-stx-combobox-trigger": !0,
						disabled: !!e.disabled,
						className: Z("stx-focus-ring flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm text-foreground shadow-sm transition-colors hover:bg-accent/40 disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:ring-2 data-[state=open]:ring-ring/40", e.error && "border-destructive"),
						children: [/* @__PURE__ */ C.jsx("span", {
							className: Z("truncate", !p && "text-muted-foreground"),
							children: p ? p.label : e.placeholder || "Select…"
						}), /* @__PURE__ */ C.jsx(n9, { className: "size-4 shrink-0 opacity-60" })]
					})
				}), /* @__PURE__ */ C.jsx(wy, {
					container: n ?? void 0,
					children: /* @__PURE__ */ C.jsxs(Ey, {
						align: "start",
						sideOffset: 4,
						"aria-label": typeof e.label == "string" && e.label ? `${e.label} options` : "Choose an option",
						className: "z-[2147483002] w-[var(--radix-popover-trigger-width)] min-w-[220px] overflow-hidden rounded-[var(--radius)] border border-border bg-popover p-0 text-popover-foreground shadow-lg stx-animate-in",
						onOpenAutoFocus: (e) => {
							e.preventDefault(), (e.currentTarget?.querySelector?.("input"))?.focus();
						},
						children: [/* @__PURE__ */ C.jsxs("div", {
							className: "flex items-center gap-2 border-b border-border px-3",
							children: [/* @__PURE__ */ C.jsx(cT, { className: "size-4 shrink-0 text-muted-foreground" }), /* @__PURE__ */ C.jsx("input", {
								"data-stx-combobox-input": !0,
								value: c,
								onChange: (e) => l(e.target.value),
								onKeyDown: (e) => {
									if (e.key === "ArrowDown") e.preventDefault(), d((e) => {
										let t = h(e + 1, 1);
										return t >= 0 ? t : e;
									});
									else if (e.key === "ArrowUp") e.preventDefault(), d((e) => {
										let t = h(e - 1, -1);
										return t >= 0 ? t : e;
									});
									else if (e.key === "Enter") {
										e.preventDefault();
										let t = m[u];
										t && !t.disabled && g(t.value);
									} else e.key === "Escape" && s(!1);
								},
								placeholder: e.search_placeholder || "Search…",
								className: "h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground",
								"aria-label": "Search options",
								"aria-controls": `${t}-listbox`,
								"aria-activedescendant": m[u] ? `${t}-opt-${u}` : void 0
							})]
						}), /* @__PURE__ */ C.jsx("div", {
							id: `${t}-listbox`,
							ref: f,
							role: "listbox",
							className: "stx-scroll max-h-64 overflow-y-auto p-1",
							children: m.length === 0 ? /* @__PURE__ */ C.jsx("div", {
								className: "px-3 py-6 text-center text-xs text-muted-foreground",
								children: e.empty_text || "No results found."
							}) : m.map((e, n) => /* @__PURE__ */ C.jsxs("button", {
								id: `${t}-opt-${n}`,
								type: "button",
								role: "option",
								"aria-selected": e.value === i,
								disabled: e.disabled,
								onMouseEnter: () => d(n),
								onClick: () => g(e.value),
								className: Z("flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-sm disabled:pointer-events-none disabled:opacity-50", n === u && "bg-accent text-accent-foreground"),
								children: [/* @__PURE__ */ C.jsxs("span", {
									className: "flex flex-col",
									children: [/* @__PURE__ */ C.jsx("span", { children: e.label }), e.description ? /* @__PURE__ */ C.jsx("span", {
										className: "text-[11px] text-muted-foreground",
										children: e.description
									}) : null]
								}), e.value === i ? /* @__PURE__ */ C.jsx(e9, { className: "size-3.5 shrink-0" }) : null]
							}, e.value))
						})]
					})
				})]
			})
		});
	},
	slider: function() {
		let { props: e } = E(), t = Array.isArray(e.value), n = Number(e.min ?? 0), r = Number(e.max ?? 100), i = Number(e.step ?? 1), [a, o] = k("value", t ? [e.value[0] ?? n, e.value[1] ?? r] : Number(e.value ?? n)), s = Array.isArray(a) ? a : [a], [c, l] = _.useState(s), u = typeof e.label == "string" && e.label ? e.label : "Slider";
		return _.useEffect(() => {
			l(s);
		}, [JSON.stringify(s)]), /* @__PURE__ */ C.jsx(hA, {
			label: e.label,
			helper: e.helper,
			error: e.error,
			className: e.className,
			action: e.show_value === !1 ? void 0 : /* @__PURE__ */ C.jsx("span", {
				className: "text-xs tabular-nums text-muted-foreground",
				children: t ? `${c[0]} – ${c[1]}` : `${c[0]}${e.unit || ""}`
			}),
			children: /* @__PURE__ */ C.jsxs(nb, {
				className: "relative flex h-6 w-full touch-none select-none items-center",
				min: n,
				max: r,
				step: i,
				value: c,
				disabled: !!e.disabled,
				onValueChange: (e) => l(e),
				onValueCommit: (e) => o(t ? e : e[0]),
				"aria-label": u,
				children: [/* @__PURE__ */ C.jsx(cb, {
					className: "relative h-1.5 grow overflow-hidden rounded-full bg-muted",
					children: /* @__PURE__ */ C.jsx(ub, { className: "absolute h-full bg-primary" })
				}), c.map((e, n) => /* @__PURE__ */ C.jsx(_b, {
					"aria-label": t ? n === 0 ? `${u} minimum` : n === c.length - 1 ? `${u} maximum` : `${u} value ${n + 1}` : u,
					className: "stx-focus-ring block size-4 cursor-grab rounded-full border-2 border-primary bg-background shadow transition-transform hover:scale-110 active:cursor-grabbing active:scale-110"
				}, n))]
			})
		});
	},
	toggle_group: function() {
		let { props: e } = E(), t = _.useMemo(() => nA(e.options), [e.options]), n = e.type === "multiple", [r, i] = k("value", n ? Array.isArray(e.value) ? e.value.map(String) : [] : String(e.value ?? ""));
		return /* @__PURE__ */ C.jsx(hA, {
			label: e.label,
			helper: e.helper,
			error: e.error,
			className: e.className,
			children: /* @__PURE__ */ C.jsx(T8, {
				type: n ? "multiple" : "single",
				value: r,
				onValueChange: (e) => {
					i(n ? Array.isArray(e) ? e : [] : e || "");
				},
				disabled: !!e.disabled,
				className: "inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-[var(--radius-field)] border border-border bg-muted p-1",
				children: t.map((e) => /* @__PURE__ */ C.jsxs(sx, {
					value: e.value,
					disabled: e.disabled,
					className: "stx-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-[calc(var(--radius)-4px)] px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:text-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm",
					children: [e.icon ? /* @__PURE__ */ C.jsx(bE, {
						name: e.icon,
						className: "size-3.5"
					}) : null, e.label]
				}, e.value))
			})
		});
	},
	date_picker: function() {
		let { props: e } = E(), t = _.useId(), n = b(), [r, i] = k("value", String(e.value ?? "")), a = Ek(r), o = Ek(e.min), s = Ek(e.max), [c, l] = _.useState(!1), [u, d] = _.useState(a || /* @__PURE__ */ new Date());
		return _.useEffect(() => {
			c && d(a || /* @__PURE__ */ new Date());
		}, [c]), /* @__PURE__ */ C.jsx(hA, {
			label: e.label,
			helper: e.helper,
			error: e.error,
			htmlFor: t,
			className: e.className,
			children: /* @__PURE__ */ C.jsxs(vy, {
				open: c,
				onOpenChange: l,
				children: [/* @__PURE__ */ C.jsxs("div", {
					className: "relative flex items-center",
					children: [/* @__PURE__ */ C.jsx(by, {
						asChild: !0,
						children: /* @__PURE__ */ C.jsxs("button", {
							id: t,
							type: "button",
							"data-stx-datepicker-trigger": !0,
							disabled: !!e.disabled,
							className: Z("stx-focus-ring flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-left text-sm shadow-sm transition-colors hover:bg-accent/40 disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:ring-2 data-[state=open]:ring-ring/40", !a && "text-muted-foreground", a && e.clearable !== !1 && "pr-9", e.error && "border-destructive"),
							children: [/* @__PURE__ */ C.jsxs("span", {
								className: "flex items-center gap-2 truncate",
								children: [/* @__PURE__ */ C.jsx(bE, {
									name: "calendar",
									className: "size-4 text-muted-foreground"
								}), a ? eA(r) : e.placeholder || "Pick a date"]
							}), a && e.clearable !== !1 ? null : /* @__PURE__ */ C.jsx(n9, { className: "size-4 shrink-0 opacity-60" })]
						})
					}), a && e.clearable !== !1 ? /* @__PURE__ */ C.jsx("button", {
						type: "button",
						"aria-label": "Clear date",
						onClick: () => i(""),
						className: "stx-focus-ring absolute right-1.5 inline-flex size-6 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
						children: /* @__PURE__ */ C.jsx(_E, { className: "size-3.5" })
					}) : null]
				}), /* @__PURE__ */ C.jsx(wy, {
					container: n ?? void 0,
					children: /* @__PURE__ */ C.jsxs(Ey, {
						align: "start",
						sideOffset: 4,
						"aria-label": typeof e.label == "string" && e.label ? `${e.label} calendar` : "Choose a date",
						className: "z-[2147483002] w-auto rounded-[var(--radius)] border border-border bg-popover p-3 text-popover-foreground shadow-lg stx-animate-in",
						children: [/* @__PURE__ */ C.jsx(nj, {
							month: u,
							onMonthChange: d,
							selected: a,
							minDate: o,
							maxDate: s,
							onSelect: (e) => {
								i(Tk(e)), l(!1);
							}
						}), /* @__PURE__ */ C.jsxs("div", {
							className: "mt-2 flex items-center justify-between border-t border-border pt-2",
							children: [/* @__PURE__ */ C.jsx("button", {
								type: "button",
								className: "text-xs font-medium text-muted-foreground hover:text-foreground",
								onClick: () => {
									i(""), l(!1);
								},
								children: "Clear"
							}), /* @__PURE__ */ C.jsx("button", {
								type: "button",
								className: "text-xs font-medium text-primary hover:underline",
								onClick: () => {
									let e = /* @__PURE__ */ new Date();
									d(e), i(Tk(e)), l(!1);
								},
								children: "Today"
							})]
						})]
					})
				})]
			})
		});
	},
	tabs: 
	// src/components/disclosure.tsx
	function() {
		let { props: e } = E(), t = _.useMemo(() => nA(e.items ?? e.options), [e.items, e.options]), [n, r] = k("value", String(e.value ?? t[0]?.value ?? "")), i = _.useRef(null), a = e.variant || "line", o = (e) => {
			r(e);
		};
		return /* @__PURE__ */ C.jsx("div", {
			className: Z("w-full", e.className),
			children: /* @__PURE__ */ C.jsx("div", {
				ref: i,
				role: "tablist",
				"aria-label": e.label || "Tabs",
				"aria-orientation": e.orientation === "vertical" ? "vertical" : "horizontal",
				onKeyDown: (e) => {
					let t = Array.from(i.current?.querySelectorAll("[role=\"tab\"]:not(:disabled)") ?? []);
					if (t.length === 0) return;
					let r = t.findIndex((e) => e.dataset.value === n), a = -1;
					e.key === "ArrowRight" || e.key === "ArrowDown" ? a = (r + 1 + t.length) % t.length : e.key === "ArrowLeft" || e.key === "ArrowUp" ? a = (r - 1 + t.length) % t.length : e.key === "Home" ? a = 0 : e.key === "End" && (a = t.length - 1), a >= 0 && (e.preventDefault(), t[a].focus(), o(t[a].dataset.value || ""));
				},
				className: Z("stx-scroll flex max-w-full overflow-x-auto", a === "line" && "gap-1 border-b border-border", a === "pills" && "inline-flex w-fit max-w-full items-center gap-1 rounded-[var(--radius-field)] border border-border bg-muted p-1", a === "vertical" && "flex-col items-stretch gap-1 border-l border-border"),
				children: t.map((e) => {
					let t = e.value === n;
					return /* @__PURE__ */ C.jsx("button", {
						type: "button",
						role: "tab",
						"data-value": e.value,
						"data-stx-tab": e.value,
						"aria-selected": t,
						tabIndex: t ? 0 : -1,
						disabled: e.disabled,
						onClick: () => o(e.value),
						className: Z("stx-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50", a === "line" && Z("-mb-px border-b-2 px-3 py-2", t ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"), a === "pills" && Z("rounded-[calc(var(--radius)-4px)] px-3 py-1.5 text-xs", t ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"), a === "vertical" && Z("-ml-px border-l-2 px-3 py-2 text-left", t ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:border-border hover:text-foreground")),
						children: /* @__PURE__ */ C.jsxs("span", {
							className: "inline-flex min-w-0 flex-col items-start",
							children: [/* @__PURE__ */ C.jsxs("span", {
								className: "inline-flex items-center gap-1.5",
								children: [e.icon ? /* @__PURE__ */ C.jsx(bE, {
									name: e.icon,
									className: "size-4"
								}) : null, e.label]
							}), e.description ? /* @__PURE__ */ C.jsx("span", {
								className: "text-[11px] font-normal leading-4 text-muted-foreground",
								children: e.description
							}) : null]
						})
					}, e.value);
				})
			})
		});
	},
	stepper: function() {
		let { props: e } = E(), t = _.useMemo(() => nA(e.items ?? e.steps), [e.items, e.steps]), [n, r] = k("value", String(e.value ?? t[0]?.value ?? "")), i = e.orientation === "vertical" ? "vertical" : "horizontal", a = e.clickable !== !1, o = e.linear === !0, s = t.findIndex((e) => e.value === n), c = (e) => {
			a && e !== n && r(e);
		};
		return t.length === 0 ? /* @__PURE__ */ C.jsx("div", {
			className: Z("w-full", e.className),
			"data-stx-stepper": !0,
			"data-empty": "true"
		}) : /* @__PURE__ */ C.jsx("nav", {
			"aria-label": e.label || "Progress",
			"data-stx-stepper": !0,
			"data-orientation": i,
			className: Z("w-full", e.className),
			children: /* @__PURE__ */ C.jsx("ol", {
				className: Z(i === "vertical" ? "flex flex-col gap-3" : "flex w-full items-start gap-2"),
				children: t.map((e, n) => {
					let r = s === -1 ? "upcoming" : n < s ? "complete" : n === s ? "current" : "upcoming", l = o && s !== -1 && n > s + 1, u = !!e.disabled || !a || l;
					return /* @__PURE__ */ C.jsxs("li", {
						"data-stx-step": e.value,
						"data-state": r,
						className: Z("relative min-w-0", i === "vertical" ? "flex w-full items-start gap-3 pb-3 last:pb-0" : n === t.length - 1 ? "flex-none" : "flex flex-1 items-start gap-2"),
						children: [
							i === "vertical" && n < t.length - 1 ? /* @__PURE__ */ C.jsx("span", {
								"aria-hidden": "true",
								className: "absolute left-[11px] top-7 h-[calc(100%-1.75rem)] w-px bg-border"
							}) : null,
							/* @__PURE__ */ C.jsxs("button", {
								type: "button",
								"data-stx-step-button": e.value,
								"aria-current": r === "current" ? "step" : void 0,
								disabled: u,
								onClick: () => c(e.value),
								className: Z("stx-focus-ring group flex min-w-0 items-start gap-2.5 rounded-[var(--radius-field)] text-left", u ? "cursor-default" : "cursor-pointer", i === "vertical" && "w-full"),
								children: [/* @__PURE__ */ C.jsx("span", {
									"data-stx-step-marker": !0,
									className: Z("relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors", r === "complete" && "border-primary bg-primary text-primary-foreground", r === "current" && "border-primary bg-background text-primary ring-2 ring-primary/20", r === "upcoming" && "border-border bg-muted text-muted-foreground", u && "opacity-60"),
									children: r === "complete" ? /* @__PURE__ */ C.jsx(bE, {
										name: "check",
										className: "size-3.5"
									}) : /* @__PURE__ */ C.jsx("span", { children: n + 1 })
								}), /* @__PURE__ */ C.jsxs("span", {
									className: "min-w-0 pt-0.5",
									children: [/* @__PURE__ */ C.jsx("span", {
										className: Z("block text-sm font-medium leading-5", r === "upcoming" ? "text-muted-foreground" : "text-foreground", u && "opacity-60"),
										children: e.label
									}), e.description ? /* @__PURE__ */ C.jsx("span", {
										className: Z("mt-0.5 block text-xs leading-4 text-muted-foreground", u && "opacity-60"),
										children: e.description
									}) : null]
								})]
							}),
							i === "horizontal" && n < t.length - 1 ? /* @__PURE__ */ C.jsx("span", {
								"aria-hidden": "true",
								className: Z("mt-3 h-px min-w-3 flex-1 transition-colors", r === "complete" ? "bg-primary" : "bg-border")
							}) : null
						]
					}, e.value);
				})
			})
		});
	},
	bouncing_image: 
	// src/components/extras.tsx
	function() {
		let { props: e } = E(), t = String(e.src ?? e.image_source ?? e.image ?? ""), n = e.animate !== !1, r = Math.max(100, Number(e.animation_time ?? 1500) || 1500), i = Math.max(1, Number(e.height ?? 200) || 200), a = Math.max(1, Number(e.width ?? 600) || 600), o = String(e.alt ?? "");
		return t ? /* @__PURE__ */ C.jsx("div", {
			"data-stx-bouncing-image": !0,
			"data-animate": n ? "true" : "false",
			className: Z("flex w-full items-center justify-center overflow-hidden", e.className),
			children: /* @__PURE__ */ C.jsx("img", {
				src: t,
				alt: o,
				width: Math.round(a),
				height: Math.round(i),
				draggable: !1,
				style: {
					width: `${a}px`,
					height: `${i}px`,
					animationDuration: n ? `${r}ms` : void 0
				},
				className: Z("max-w-full object-contain", n ? "stx-bouncing-image" : "stx-bouncing-image-static")
			})
		}) : /* @__PURE__ */ C.jsx("div", {
			className: Z("w-full", e.className),
			"data-stx-bouncing-image": !0,
			"data-empty": "true"
		});
	},
	cookie_manager: function() {
		let { props: e } = E(), [, t] = k("cookies", {}), n = _.useMemo(() => JSON.stringify({
			method: e.method ?? "getAll",
			cookie: e.cookie ?? null,
			value: e.value ?? null,
			options: e.options ?? null
		}), [
			e.method,
			e.cookie,
			e.value,
			e.options
		]), r = _.useRef(null);
		return _.useEffect(() => {
			if (typeof document > "u" || typeof document.cookie != "string") return;
			let i = String(e.method ?? "getAll");
			try {
				if (i !== "getAll" && r.current !== n) {
					if (r.current = n, i === "set") {
						let t = yN(String(e.cookie ?? ""), e.value, e.options);
						t && (document.cookie = t);
					} else if (i === "delete") {
						let t = String(e.cookie ?? "");
						if (gN(t)) {
							let n = e.options && typeof e.options == "object" ? e.options : {}, r = yN(t, "", {
								...n,
								path: typeof n.path == "string" && n.path ? n.path : "/",
								expires: "Thu, 01 Jan 1970 00:00:00 GMT",
								maxAge: 0
							});
							r && (document.cookie = r);
						}
					}
				}
				let a = vN();
				t((e) => bN(e, a) ? e : a);
			} catch {}
		}), /* @__PURE__ */ C.jsx("div", {
			"data-stx-cookie-manager": !0,
			hidden: !0,
			"aria-hidden": "true"
		});
	},
	accordion: function() {
		let { props: e } = E(), t = _.useMemo(() => {
			var t = e.items;
			return Array.isArray(t) ? t.map((e, t) => {
				if (typeof e == "string") return {
					value: `item-${t + 1}`,
					title: e,
					content: ""
				};
				let n = e ?? {}, r = String(n.title ?? n.label ?? n.value ?? `Item ${t + 1}`);
				return {
					value: String(n.value ?? `item-${t + 1}`),
					title: r,
					content: n.content === void 0 || n.content === null ? "" : String(n.content),
					icon: n.icon ? String(n.icon) : void 0
				};
			}) : [];
		}, [e.items]), n = !!e.multiple, [r, i] = k("value", n ? Array.isArray(e.value) ? e.value.map(String) : [] : String(e.value ?? ""));
		return /* @__PURE__ */ C.jsx("div", {
			className: Z("w-full", e.className),
			children: /* @__PURE__ */ C.jsx(ga, {
				type: n ? "multiple" : "single",
				collapsible: e.collapsible !== !1,
				value: r,
				onValueChange: (e) => i(e),
				disabled: !!e.disabled,
				className: Z("w-full", e.variant === "separated" ? "flex flex-col gap-2" : "divide-y divide-border rounded-[var(--radius)] border border-border bg-card", e.variant !== "separated" && e.border === !1 && "border-transparent"),
				children: t.map((t) => /* @__PURE__ */ C.jsxs(no, {
					value: t.value,
					"data-stx-accordion-item": t.value,
					className: Z(e.variant === "separated" && "overflow-hidden rounded-[var(--radius)] border border-border bg-card", e.variant === "separated" && e.border === !1 && "border-transparent"),
					children: [/* @__PURE__ */ C.jsx(io, {
						className: "flex",
						children: /* @__PURE__ */ C.jsxs(oo, {
							"data-stx-accordion-trigger": t.value,
							className: "stx-focus-ring group flex flex-1 cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-accent/50 [&[data-state=open]>svg.chevron]:rotate-180",
							children: [/* @__PURE__ */ C.jsxs("span", {
								className: "flex items-center gap-2",
								children: [t.icon ? /* @__PURE__ */ C.jsx(bE, {
									name: t.icon,
									className: "size-4 text-muted-foreground"
								}) : null, t.title]
							}), /* @__PURE__ */ C.jsx(n9, { className: "chevron size-4 shrink-0 text-muted-foreground transition-transform duration-200" })]
						})
					}), /* @__PURE__ */ C.jsx(co, {
						"data-stx-accordion-content": t.value,
						className: "overflow-hidden text-sm text-muted-foreground data-[state=closed]:animate-[stx-fade-out_150ms_ease-in] data-[state=open]:animate-[stx-fade-in_180ms_ease-out]",
						children: /* @__PURE__ */ C.jsx("div", {
							className: "whitespace-pre-wrap px-4 pb-4 leading-relaxed",
							children: t.content
						})
					})]
				}, t.value))
			})
		});
	},
	dialog: SN,
	alert_dialog: SN,
	sheet: function() {
		let { props: e } = E(), t = b(), [n, r] = _.useState(!1), i = String(e.side || "right"), a = e.width || "26rem", o = i === "left" || i === "right" ? "--stx-sheet-width" : "--stx-sheet-height";
		return /* @__PURE__ */ C.jsxs(ef, {
			open: n,
			onOpenChange: r,
			children: [/* @__PURE__ */ C.jsx(nf, {
				asChild: !0,
				children: /* @__PURE__ */ C.jsxs("button", {
					type: "button",
					"data-stx-sheet-trigger": !0,
					disabled: !!e.disabled,
					className: oA({
						variant: e.trigger_variant || "default",
						size: e.trigger_size || "default"
					}),
					children: [e.trigger_icon ? /* @__PURE__ */ C.jsx(bE, { name: e.trigger_icon }) : null, e.trigger_label || "Open panel"]
				})
			}), /* @__PURE__ */ C.jsxs(sf, {
				container: t ?? void 0,
				children: [/* @__PURE__ */ C.jsx(lf, { className: "stx-overlay stx-animate-in" }), /* @__PURE__ */ C.jsxs(pf, {
					"data-stx-sheet-content": !0,
					className: Z("stx-sheet-content", CN[i] || CN.right),
					style: { [o]: String(a) },
					children: [
						/* @__PURE__ */ C.jsxs("div", {
							className: "flex items-start justify-between gap-4 border-b border-border px-5 py-4",
							children: [/* @__PURE__ */ C.jsxs("div", {
								className: "grid gap-1",
								children: [/* @__PURE__ */ C.jsx(_f, {
									asChild: !0,
									children: /* @__PURE__ */ C.jsx("h2", {
										className: "stx-heading text-base font-semibold leading-tight",
										children: e.title || String(e.trigger_label || "Panel")
									})
								}), e.description ? /* @__PURE__ */ C.jsx(vf, {
									asChild: !0,
									children: /* @__PURE__ */ C.jsx("p", {
										className: "text-xs text-muted-foreground",
										children: e.description
									})
								}) : null]
							}), /* @__PURE__ */ C.jsx("button", {
								type: "button",
								"aria-label": "Close panel",
								className: "stx-focus-ring inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
								onClick: () => r(!1),
								children: /* @__PURE__ */ C.jsx(_E, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ C.jsxs("div", {
							className: "stx-scroll flex-1 overflow-y-auto p-5",
							children: [e.body ? /* @__PURE__ */ C.jsx("p", {
								className: "whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground",
								children: String(e.body)
							}) : null, Array.isArray(e.items) && e.items.length > 0 ? /* @__PURE__ */ C.jsx("div", {
								className: "stx-scroll overflow-x-auto",
								children: /* @__PURE__ */ C.jsx("table", {
									className: "w-full text-sm",
									children: /* @__PURE__ */ C.jsx("tbody", { children: e.items.map((e, t) => /* @__PURE__ */ C.jsxs("tr", {
										className: "border-b border-border last:border-0",
										children: [/* @__PURE__ */ C.jsx("td", {
											className: "py-2 pr-3 text-muted-foreground",
											children: String(e.label ?? "")
										}), /* @__PURE__ */ C.jsx("td", {
											className: "py-2 text-right font-medium tabular-nums",
											children: String(e.value ?? "")
										})]
									}, t)) })
								})
							}) : null]
						}),
						/* @__PURE__ */ C.jsxs("div", {
							className: "border-t border-border px-5 py-3 text-[11px] text-muted-foreground",
							children: [
								"Press ",
								/* @__PURE__ */ C.jsx("kbd", {
									className: "kbd kbd-xs",
									children: "Esc"
								}),
								" to close"
							]
						})
					]
				})]
			})]
		});
	},
	popover: function() {
		let { props: e } = E(), t = b();
		return /* @__PURE__ */ C.jsxs(vy, { children: [/* @__PURE__ */ C.jsx(by, {
			asChild: !0,
			children: /* @__PURE__ */ C.jsxs("button", {
				type: "button",
				"data-stx-popover-trigger": !0,
				className: oA({
					variant: e.variant || "outline",
					size: e.size || "default"
				}),
				children: [
					e.icon ? /* @__PURE__ */ C.jsx(bE, { name: e.icon }) : null,
					e.label || "Open popover",
					/* @__PURE__ */ C.jsx(n9, { className: "size-3.5 opacity-60" })
				]
			})
		}), /* @__PURE__ */ C.jsx(wy, {
			container: t ?? void 0,
			children: /* @__PURE__ */ C.jsxs(Ey, {
				align: e.align || "start",
				side: e.side || "bottom",
				sideOffset: 6,
				"aria-label": e.title ? String(e.title) : String(e.label || "More information"),
				className: "stx-animate-in z-[2147483002] w-72 max-w-[calc(100vw-2rem)] rounded-[var(--radius)] border border-border bg-popover p-4 text-popover-foreground shadow-lg outline-none",
				children: [
					e.title ? /* @__PURE__ */ C.jsx("div", {
						className: "mb-1 text-sm font-semibold",
						children: String(e.title)
					}) : null,
					e.content ? /* @__PURE__ */ C.jsx("p", {
						className: "whitespace-pre-wrap text-[13px] leading-relaxed text-muted-foreground",
						children: String(e.content)
					}) : null,
					e.body ? /* @__PURE__ */ C.jsx("div", {
						className: "text-[13px] leading-relaxed",
						children: String(e.body)
					}) : null
				]
			})
		})] });
	},
	tooltip: function() {
		let { props: e } = E(), t = b(), n = e.label ? String(e.label) : null;
		return /* @__PURE__ */ C.jsxs(Sx, {
			delayDuration: Number(e.delay ?? 200),
			children: [/* @__PURE__ */ C.jsx(wx, {
				asChild: !0,
				children: /* @__PURE__ */ C.jsxs("button", {
					type: "button",
					"data-stx-tooltip-trigger": !0,
					"aria-label": e.icon && !n ? String(e.content || "More info") : void 0,
					className: Z("stx-focus-ring inline-flex cursor-help items-center gap-1 rounded-sm text-sm text-foreground decoration-dotted underline-offset-4 hover:underline", e.icon && !n && "size-6 justify-center rounded-full text-muted-foreground hover:bg-accent hover:no-underline"),
					children: [n, e.icon ? /* @__PURE__ */ C.jsx(bE, {
						name: e.icon,
						className: "size-4"
					}) : null]
				})
			}), /* @__PURE__ */ C.jsx(t5, {
				container: t ?? void 0,
				children: /* @__PURE__ */ C.jsxs(r5, {
					side: e.side || "top",
					sideOffset: 6,
					className: "stx-animate-in z-[2147483003] max-w-xs rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs leading-snug text-popover-foreground shadow-md",
					children: [String(e.content || ""), /* @__PURE__ */ C.jsx(s5, {
						className: "fill-popover",
						width: 10,
						height: 5
					})]
				})
			})]
		});
	},
	dropdown_menu: function() {
		var e;
		let { props: t } = E(), n = D(), r = b(), i = (e = t.items, Array.isArray(e) ? e.map((e) => {
			if (typeof e == "string") return {
				label: e,
				value: e
			};
			let t = e ?? {};
			if (t.separator) return { separator: !0 };
			let n = String(t.label ?? t.value ?? "");
			return {
				label: n,
				value: String(t.value ?? n),
				icon: t.icon ? String(t.icon) : void 0,
				shortcut: t.shortcut ? String(t.shortcut) : void 0,
				destructive: !!t.destructive,
				disabled: !!t.disabled,
				checked: t.checked === void 0 ? void 0 : !!t.checked
			};
		}) : []);
		return /* @__PURE__ */ C.jsxs(ty, { children: [/* @__PURE__ */ C.jsx(ry, {
			asChild: !0,
			children: /* @__PURE__ */ C.jsxs("button", {
				type: "button",
				"data-stx-dropdown-trigger": !0,
				disabled: !!t.disabled,
				className: oA({
					variant: t.variant || "outline",
					size: t.size || "default"
				}),
				children: [
					t.icon ? /* @__PURE__ */ C.jsx(bE, { name: t.icon }) : null,
					t.label || "Options",
					/* @__PURE__ */ C.jsx(n9, { className: "size-3.5 opacity-60" })
				]
			})
		}), /* @__PURE__ */ C.jsx(iy, {
			container: r ?? void 0,
			children: /* @__PURE__ */ C.jsx(oy, {
				align: t.align || "start",
				sideOffset: 6,
				className: "stx-animate-in z-[2147483002] min-w-[11rem] overflow-hidden rounded-[var(--radius)] border border-border bg-popover p-1 text-popover-foreground shadow-lg",
				children: i.map((e, t) => e.separator ? /* @__PURE__ */ C.jsx(cy, { className: "my-1 h-px bg-border" }, `sep-${t}`) : /* @__PURE__ */ C.jsxs(sy, {
					"data-stx-dropdown-item": e.value,
					disabled: e.disabled,
					onSelect: () => n("select", e.value),
					className: Z("relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground", e.destructive && "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"),
					children: [
						e.icon ? /* @__PURE__ */ C.jsx(bE, {
							name: e.icon,
							className: "size-4"
						}) : null,
						/* @__PURE__ */ C.jsx("span", {
							className: "flex-1",
							children: e.label
						}),
						e.shortcut ? /* @__PURE__ */ C.jsx("span", {
							className: "text-[11px] tracking-wide text-muted-foreground",
							children: e.shortcut
						}) : null,
						e.checked ? /* @__PURE__ */ C.jsx(e9, { className: "size-3.5" }) : null
					]
				}, `${e.value}-${t}`))
			})
		})] });
	},
	command_palette: function() {
		let { props: e } = E(), t = D(), n = _.useId().replace(/[^a-zA-Z0-9_-]/g, ""), r = `${n}-list`, i = (e) => `${n}-item-${e}`, a = b(), [o, s] = _.useState(!1), [c, l] = _.useState(""), [u, d] = _.useState(0), f = _.useRef(null), p = _.useMemo(() => {
			var t = e.groups;
			return Array.isArray(t) ? t.map((e) => {
				let t = e ?? {}, n = (Array.isArray(t.items) ? t.items : []).map((e, t) => {
					if (typeof e == "string") return {
						label: e,
						value: e
					};
					let n = e ?? {}, r = String(n.label ?? n.value ?? `Item ${t + 1}`);
					return {
						label: r,
						value: String(n.value ?? r),
						description: n.description ? String(n.description) : void 0,
						icon: n.icon ? String(n.icon) : void 0,
						keywords: n.keywords ? String(n.keywords) : void 0,
						shortcut: n.shortcut ? String(n.shortcut) : void 0
					};
				});
				return {
					heading: t.heading ? String(t.heading) : void 0,
					items: n
				};
			}).filter((e) => e.items.length > 0) : [];
		}, [e.groups]), m = _.useMemo(() => p.map((e) => ({
			...e,
			items: e.items.filter((e) => function(e, t) {
				let n = t.trim().toLowerCase();
				if (!n) return !0;
				let r = `${e.label} ${e.description ?? ""} ${e.keywords ?? ""} ${e.value}`.toLowerCase();
				return n.split(/\s+/).every((e) => r.includes(e));
			}(e, c))
		})).filter((e) => e.items.length > 0), [p, c]), h = _.useMemo(() => m.flatMap((e) => e.items), [m]);
		_.useEffect(() => {
			d(0);
		}, [c, o]), _.useEffect(() => {
			function t(t) {
				let n = CA() ? t.metaKey : t.ctrlKey, r = t.key.toLowerCase();
				n && (r === "k" || e.shortcut_key && r === String(e.shortcut_key).toLowerCase()) && (t.preventDefault(), s((e) => !e));
			}
			return window.addEventListener("keydown", t), () => window.removeEventListener("keydown", t);
		}, [e.shortcut_key]), _.useEffect(() => {
			o || l("");
		}, [o]), _.useEffect(() => {
			(f.current?.querySelector(`[data-command-index="${u}"]`))?.scrollIntoView({ block: "nearest" });
		}, [u, o]);
		let g = (e) => {
			s(!1), t("select", e.value);
		}, v = (e) => {
			if (e.key === "ArrowDown") e.preventDefault(), d((e) => h.length === 0 ? 0 : (e + 1) % h.length);
			else if (e.key === "ArrowUp") e.preventDefault(), d((e) => h.length === 0 ? 0 : (e - 1 + h.length) % h.length);
			else if (e.key === "Enter") {
				e.preventDefault();
				let t = h[u];
				t && g(t);
			}
		}, y = -1;
		return /* @__PURE__ */ C.jsxs("div", {
			className: "w-full",
			children: [/* @__PURE__ */ C.jsxs("button", {
				type: "button",
				"data-stx-command-trigger": !0,
				onClick: () => s(!0),
				className: "group flex h-9 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm text-muted-foreground shadow-sm transition-colors hover:bg-accent/40 hover:text-foreground",
				children: [
					/* @__PURE__ */ C.jsx(cT, { className: "size-4 shrink-0 opacity-70" }),
					/* @__PURE__ */ C.jsx("span", {
						className: "flex-1 truncate text-left",
						children: e.trigger_label || "Search…"
					}),
					/* @__PURE__ */ C.jsx("kbd", {
						className: "kbd kbd-xs hidden sm:inline-flex",
						children: CA() ? "⌘ K" : "Ctrl K"
					})
				]
			}), /* @__PURE__ */ C.jsx(ef, {
				open: o,
				onOpenChange: s,
				children: /* @__PURE__ */ C.jsxs(sf, {
					container: a ?? void 0,
					children: [/* @__PURE__ */ C.jsx(lf, { className: "stx-overlay stx-animate-in" }), /* @__PURE__ */ C.jsxs(pf, {
						"data-stx-command-palette": !0,
						"aria-label": e.trigger_label || "Command palette",
						className: "stx-command-content stx-animate-in",
						children: [
							/* @__PURE__ */ C.jsx(_f, {
								className: "sr-only",
								children: e.trigger_label || "Command palette"
							}),
							/* @__PURE__ */ C.jsxs("div", {
								className: "flex items-center gap-2 border-b border-border px-4",
								children: [
									/* @__PURE__ */ C.jsx(cT, { className: "size-4 shrink-0 text-muted-foreground" }),
									/* @__PURE__ */ C.jsx("input", {
										"data-stx-command-input": !0,
										autoFocus: !0,
										value: c,
										onChange: (e) => l(e.target.value),
										onKeyDown: v,
										placeholder: e.placeholder || "Type a command or search…",
										"aria-label": "Search commands",
										role: "combobox",
										"aria-expanded": "true",
										"aria-controls": r,
										"aria-activedescendant": h[u] ? i(u) : void 0,
										className: "h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
									}),
									/* @__PURE__ */ C.jsx("kbd", {
										className: "kbd kbd-xs",
										children: "Esc"
									})
								]
							}),
							/* @__PURE__ */ C.jsx("div", {
								id: r,
								ref: f,
								role: "listbox",
								className: "stx-scroll max-h-[min(22rem,60vh)] overflow-y-auto p-2",
								children: h.length === 0 ? /* @__PURE__ */ C.jsx("div", {
									className: "px-3 py-10 text-center text-sm text-muted-foreground",
									children: e.empty_text || "No results found."
								}) : m.map((e, t) => /* @__PURE__ */ C.jsxs("div", {
									className: "mb-1 last:mb-0",
									children: [e.heading ? /* @__PURE__ */ C.jsx("div", {
										className: "px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
										children: e.heading
									}) : null, e.items.map((e) => {
										y += 1;
										let t = y, n = t === u;
										return /* @__PURE__ */ C.jsxs("button", {
											id: i(t),
											"data-command-index": t,
											"data-stx-command-item": e.value,
											type: "button",
											role: "option",
											"aria-selected": n,
											onMouseEnter: () => d(t),
											onClick: () => g(e),
											className: Z("flex w-full cursor-pointer items-center gap-3 rounded-[calc(var(--radius)-2px)] px-2.5 py-2 text-left text-sm transition-colors", n ? "bg-accent text-accent-foreground" : "text-foreground hover:bg-accent/60"),
											children: [
												e.icon ? /* @__PURE__ */ C.jsx("span", {
													className: "flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground",
													children: /* @__PURE__ */ C.jsx(bE, {
														name: e.icon,
														className: "size-3.5"
													})
												}) : /* @__PURE__ */ C.jsx("span", {
													className: "flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground",
													children: /* @__PURE__ */ C.jsx(cT, { className: "size-3.5" })
												}),
												/* @__PURE__ */ C.jsxs("span", {
													className: "grid min-w-0 flex-1 gap-0.5",
													children: [/* @__PURE__ */ C.jsx("span", {
														className: "truncate font-medium",
														children: e.label
													}), e.description ? /* @__PURE__ */ C.jsx("span", {
														className: "truncate text-xs text-muted-foreground",
														children: e.description
													}) : null]
												}),
												e.shortcut ? /* @__PURE__ */ C.jsx("span", {
													className: "text-[11px] text-muted-foreground",
													children: e.shortcut
												}) : null,
												n ? /* @__PURE__ */ C.jsx(rS, { className: "size-3.5 shrink-0 text-muted-foreground" }) : null
											]
										}, e.value);
									})]
								}, `${e.heading ?? "group"}-${t}`))
							}),
							/* @__PURE__ */ C.jsxs("div", {
								className: "flex items-center justify-between border-t border-border px-4 py-2 text-[11px] text-muted-foreground",
								children: [/* @__PURE__ */ C.jsxs("span", {
									className: "flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ C.jsx("kbd", {
											className: "kbd kbd-xs",
											children: "↑"
										}),
										/* @__PURE__ */ C.jsx("kbd", {
											className: "kbd kbd-xs",
											children: "↓"
										}),
										"to navigate"
									]
								}), /* @__PURE__ */ C.jsxs("span", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ C.jsx("kbd", {
										className: "kbd kbd-xs",
										children: "↵"
									}), "to select"]
								})]
							})
						]
					})]
				})
			})]
		});
	},
	card: 
	// src/components/display.tsx
	function() {
		let { props: e } = E(), t = String(e.variant || "default");
		return /* @__PURE__ */ C.jsxs(uA, {
			"data-stx-card": !0,
			className: Z("w-full overflow-hidden", t === "elevated" && "shadow-[0_10px_30px_-12px_rgb(0_0_0/0.25)]", t === "outline" && "shadow-none", t === "ghost" && "border-transparent bg-transparent shadow-none", t === "accent" && "border-primary/30 bg-primary/[0.04]", e.border === !1 && "border-transparent shadow-none", e.className),
			children: [
				e.title || e.subtitle || e.icon || e.badge ? /* @__PURE__ */ C.jsxs(dA, {
					className: "flex-row items-start justify-between gap-3 space-y-0",
					children: [/* @__PURE__ */ C.jsxs("div", {
						className: "flex min-w-0 items-start gap-3",
						children: [e.icon ? /* @__PURE__ */ C.jsx("span", {
							className: "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[calc(var(--radius)-2px)] border border-border bg-muted text-muted-foreground",
							children: /* @__PURE__ */ C.jsx(bE, {
								name: e.icon,
								className: "size-4"
							})
						}) : null, /* @__PURE__ */ C.jsxs("div", {
							className: "grid min-w-0 gap-1",
							children: [e.title ? /* @__PURE__ */ C.jsx(fA, {
								className: "truncate",
								children: String(e.title)
							}) : null, e.subtitle ? /* @__PURE__ */ C.jsx("p", {
								className: "text-xs leading-relaxed text-muted-foreground",
								children: String(e.subtitle)
							}) : null]
						})]
					}), e.badge ? /* @__PURE__ */ C.jsx(lA, {
						variant: e.badge_variant || "secondary",
						children: String(e.badge)
					}) : null]
				}) : null,
				e.body ? /* @__PURE__ */ C.jsx(pA, {
					className: Z(!(e.title || e.subtitle || e.icon) && "pt-5"),
					children: /* @__PURE__ */ C.jsx("p", {
						className: "whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground",
						children: String(e.body)
					})
				}) : null,
				e.items && Array.isArray(e.items) && e.items.length > 0 ? /* @__PURE__ */ C.jsx(pA, {
					className: Z(!(e.title || e.subtitle || e.icon) && "pt-5"),
					children: /* @__PURE__ */ C.jsx("ul", {
						className: "grid gap-2",
						children: e.items.map((e, t) => {
							let n = typeof e == "string" ? { label: e } : e;
							return /* @__PURE__ */ C.jsxs("li", {
								className: "flex items-start justify-between gap-3 text-sm",
								children: [/* @__PURE__ */ C.jsxs("span", {
									className: "flex items-center gap-2 text-muted-foreground",
									children: [/* @__PURE__ */ C.jsx("span", { className: "size-1.5 shrink-0 rounded-full bg-primary/70" }), String(n.label ?? "")]
								}), /* @__PURE__ */ C.jsx("span", {
									className: "font-medium tabular-nums text-foreground",
									children: n.value === void 0 ? "" : String(n.value)
								})]
							}, t);
						})
					})
				}) : null,
				e.footer ? /* @__PURE__ */ C.jsx("div", {
					className: "border-t border-border px-5 py-3 text-xs text-muted-foreground",
					children: String(e.footer)
				}) : null
			]
		});
	},
	metric_card: function() {
		let { props: e } = E(), t = e.delta, n = t != null && t !== "", r = typeof t == "number" ? t : Number(t), i = n && Number.isFinite(r), a = "flat";
		if (i) {
			let t = e.trend && e.trend !== "auto" ? String(e.trend) : r > 0 ? "up" : r < 0 ? "down" : "flat";
			a = t === "up" ? "up" : t === "down" ? "down" : "flat";
		} else e.trend && e.trend in _A && (a = e.trend);
		let o = n ? `${i && r > 0 ? "+" : ""}${String(t)}${e.delta_suffix ? String(e.delta_suffix) : ""}` : "";
		return /* @__PURE__ */ C.jsxs(uA, {
			"data-stx-metric-card": !0,
			className: Z("relative w-full overflow-hidden p-5", e.border === !1 && "border-transparent bg-transparent shadow-none", e.className),
			children: [/* @__PURE__ */ C.jsxs("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ C.jsxs("div", {
					className: "grid gap-1.5",
					children: [/* @__PURE__ */ C.jsxs("div", {
						className: "flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground",
						children: [e.icon ? /* @__PURE__ */ C.jsx(bE, {
							name: e.icon,
							className: "size-3.5"
						}) : null, String(e.label ?? "")]
					}), /* @__PURE__ */ C.jsxs("div", {
						className: "stx-heading flex items-baseline gap-1.5 text-[28px] font-semibold leading-none tracking-tight tabular-nums",
						children: [String(e.value ?? "—"), e.unit ? /* @__PURE__ */ C.jsx("span", {
							className: "text-sm font-medium text-muted-foreground",
							children: String(e.unit)
						}) : null]
					})]
				}), Array.isArray(e.sparkline) && e.sparkline.length > 1 ? /* @__PURE__ */ C.jsx(gA, { points: e.sparkline.map(Number).filter(Number.isFinite) }) : e.icon ? /* @__PURE__ */ C.jsx("span", {
					className: "flex size-9 shrink-0 items-center justify-center rounded-[calc(var(--radius)-2px)] bg-muted text-muted-foreground",
					children: /* @__PURE__ */ C.jsx(bE, {
						name: e.icon,
						className: "size-4"
					})
				}) : null]
			}), /* @__PURE__ */ C.jsxs("div", {
				className: "mt-4 flex flex-wrap items-center gap-2",
				children: [n ? /* @__PURE__ */ C.jsxs("span", {
					"data-stx-metric-delta": !0,
					className: Z("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums", _A[a]),
					children: [
						a === "up" ? /* @__PURE__ */ C.jsx(bE, {
							name: "trending-up",
							className: "size-3"
						}) : null,
						a === "down" ? /* @__PURE__ */ C.jsx(bE, {
							name: "trending-down",
							className: "size-3"
						}) : null,
						o
					]
				}) : null, e.description ? /* @__PURE__ */ C.jsx("span", {
					className: "text-xs text-muted-foreground",
					children: String(e.description)
				}) : null]
			})]
		});
	},
	badge: function() {
		let { props: e } = E();
		return /* @__PURE__ */ C.jsx("span", {
			className: "inline-flex",
			children: /* @__PURE__ */ C.jsxs(lA, {
				"data-stx-badge": !0,
				variant: e.variant || "default",
				icon: e.dot ? void 0 : e.icon,
				className: Z("h-5 gap-1.5", e.className),
				children: [e.dot ? /* @__PURE__ */ C.jsx("span", { className: "size-1.5 rounded-full bg-current" }) : null, String(e.label ?? "")]
			})
		});
	},
	alert: function() {
		let { props: e } = E(), t = vA[String(e.variant || "info")] ?? vA.info, n = e.icon ? String(e.icon) : t.iconName;
		return /* @__PURE__ */ C.jsxs("div", {
			role: e.variant === "destructive" || e.variant === "warning" ? "alert" : "status",
			"data-stx-alert": !0,
			className: Z("flex w-full items-start gap-3 rounded-[var(--radius)] border px-4 py-3 text-sm", t.box, e.border === !1 && "border-transparent", e.className),
			children: [e.show_icon === !1 ? null : /* @__PURE__ */ C.jsx(bE, {
				name: n,
				className: Z("mt-0.5 size-4 shrink-0", t.icon)
			}), /* @__PURE__ */ C.jsxs("div", {
				className: "grid min-w-0 gap-1",
				children: [e.title ? /* @__PURE__ */ C.jsx("div", {
					className: "stx-heading font-semibold leading-snug tracking-tight",
					children: String(e.title)
				}) : null, e.description ? /* @__PURE__ */ C.jsx("div", {
					className: "text-[13px] leading-relaxed text-muted-foreground",
					children: String(e.description)
				}) : null]
			})]
		});
	},
	avatar: function() {
		let { props: e } = E(), t = String(e.name ?? ""), n = yA[String(e.size || "md")] ?? yA.md, [r, i] = _.useState(!1);
		return /* @__PURE__ */ C.jsxs("span", {
			className: Z("inline-flex items-center gap-2.5", e.className),
			children: [/* @__PURE__ */ C.jsxs("span", {
				className: Z("relative inline-flex shrink-0", n),
				children: [/* @__PURE__ */ C.jsx("span", {
					"data-stx-avatar": !0,
					className: Z("flex size-full select-none items-center justify-center overflow-hidden rounded-full border border-border bg-muted font-semibold text-muted-foreground", n),
					children: e.src && !r ? /* @__PURE__ */ C.jsx("img", {
						src: String(e.src),
						alt: t,
						className: "size-full object-cover",
						onError: () => i(!0)
					}) : function(e) {
						let t = e.trim().split(/\s+/).filter(Boolean);
						return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
					}(t)
				}), e.status ? /* @__PURE__ */ C.jsx("span", {
					"aria-label": `Status: ${String(e.status)}`,
					className: Z("absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-background", e.status === "online" || e.status === "success" ? "bg-success" : e.status === "busy" || e.status === "destructive" ? "bg-destructive" : e.status === "away" || e.status === "warning" ? "bg-warning" : "bg-muted-foreground")
				}) : null]
			}), e.show_name !== !1 && t ? /* @__PURE__ */ C.jsxs("span", {
				className: "grid min-w-0 leading-tight",
				children: [/* @__PURE__ */ C.jsx("span", {
					className: "truncate text-sm font-medium",
					children: t
				}), e.subtitle ? /* @__PURE__ */ C.jsx("span", {
					className: "truncate text-xs text-muted-foreground",
					children: String(e.subtitle)
				}) : null]
			}) : null]
		});
	},
	separator: function() {
		let { props: e } = E();
		return /* @__PURE__ */ C.jsx("div", {
			className: Z("w-full", e.orientation === "vertical" ? "inline-flex w-auto py-1" : "py-1", e.className),
			children: /* @__PURE__ */ C.jsx(mA, {
				orientation: e.orientation || "horizontal",
				label: e.label ? String(e.label) : void 0
			})
		});
	},
	skeleton: function() {
		let { props: e } = E(), t = Math.max(1, Math.min(20, Number(e.count || 1)));
		return /* @__PURE__ */ C.jsx("div", {
			className: Z("grid w-full gap-2", e.className),
			"aria-hidden": "true",
			"data-stx-skeleton": !0,
			children: Array.from({ length: t }).map((n, r) => /* @__PURE__ */ C.jsx("div", {
				className: Z("stx-shimmer relative overflow-hidden bg-muted", e.circle ? "rounded-full" : "rounded-md"),
				style: {
					width: typeof e.width == "number" ? `${e.width}px` : String(e.width || "100%"),
					height: typeof e.height == "number" ? `${e.height}px` : String(e.height || "1rem"),
					maxWidth: r === t - 1 && t > 1 ? "72%" : void 0
				}
			}, r))
		});
	},
	progress: function() {
		let { props: e } = E(), t = !!e.indeterminate, n = Number(e.max_value ?? 100) || 100, r = Number(e.value ?? 0), i = Math.max(0, Math.min(100, r / n * 100));
		return /* @__PURE__ */ C.jsxs("div", {
			className: Z("grid w-full gap-1.5", e.className),
			"data-stx-progress": !0,
			children: [e.label || e.show_value !== !1 ? /* @__PURE__ */ C.jsxs("div", {
				className: "flex items-center justify-between gap-2 text-xs",
				children: [/* @__PURE__ */ C.jsx("span", {
					className: "font-medium text-foreground",
					children: e.label ? String(e.label) : ""
				}), e.show_value !== !1 && !t ? /* @__PURE__ */ C.jsxs("span", {
					className: "tabular-nums text-muted-foreground",
					children: [Math.round(i), "%"]
				}) : null]
			}) : null, /* @__PURE__ */ C.jsx("div", {
				role: "progressbar",
				"aria-valuemin": 0,
				"aria-valuemax": n,
				"aria-valuenow": t ? void 0 : r,
				"aria-label": e.label ? String(e.label) : "Progress",
				className: "relative h-2 w-full overflow-hidden rounded-full bg-muted",
				children: /* @__PURE__ */ C.jsx("div", {
					className: Z("h-full rounded-full bg-primary transition-[width] duration-300 ease-out", t && "stx-progress-indeterminate w-1/3"),
					style: t ? void 0 : { width: `${i}%` }
				})
			})]
		});
	},
	kbd: function() {
		let { props: e } = E(), t = (Array.isArray(e.keys) ? e.keys.map(String) : String(e.keys ?? "").split(/\s+/)).map((e) => e.trim()).filter(Boolean);
		return /* @__PURE__ */ C.jsx("span", {
			className: Z("inline-flex flex-wrap items-center gap-1", e.className),
			"data-stx-kbd": !0,
			children: t.map((e, t) => /* @__PURE__ */ C.jsx("span", {
				className: "inline-flex items-center gap-0.5",
				children: e.split("+").map((e, t) => /* @__PURE__ */ C.jsx("kbd", {
					className: "kbd kbd-sm",
					children: e === "mod" ? "⌘" : e === "ctrl" ? "Ctrl" : e === "shift" ? "⇧" : e === "alt" ? "⌥" : e
				}, t))
			}, t))
		});
	},
	empty_state: function() {
		let { props: e } = E(), t = D();
		return /* @__PURE__ */ C.jsxs("div", {
			"data-stx-empty-state": !0,
			className: Z("flex w-full flex-col items-center justify-center gap-3 rounded-[var(--radius)] border border-dashed border-border bg-card/40 px-6 py-12 text-center", e.border === !1 && "border-transparent", e.className),
			children: [
				e.icon ? /* @__PURE__ */ C.jsx("span", {
					className: "flex size-11 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm",
					children: /* @__PURE__ */ C.jsx(bE, {
						name: e.icon,
						className: "size-5"
					})
				}) : null,
				/* @__PURE__ */ C.jsxs("div", {
					className: "grid max-w-sm gap-1",
					children: [/* @__PURE__ */ C.jsx("div", {
						className: "stx-heading text-base font-semibold tracking-tight",
						children: String(e.title ?? "")
					}), e.description ? /* @__PURE__ */ C.jsx("p", {
						className: "text-sm leading-relaxed text-muted-foreground",
						children: String(e.description)
					}) : null]
				}),
				e.action_label ? /* @__PURE__ */ C.jsxs("button", {
					type: "button",
					"data-stx-empty-action": !0,
					onClick: () => t("action", !0),
					className: "mt-1 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-field)] bg-primary px-3 text-xs font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90",
					children: [e.action_icon ? /* @__PURE__ */ C.jsx(bE, {
						name: e.action_icon,
						className: "size-3.5"
					}) : null, String(e.action_label)]
				}) : null
			]
		});
	},
	bento_grid: function() {
		let { props: e } = E(), t = {
			1: "grid-cols-1",
			2: "sm:grid-cols-2",
			3: "sm:grid-cols-2 lg:grid-cols-3",
			4: "sm:grid-cols-2 lg:grid-cols-4"
		}[Math.max(1, Math.min(4, Number(e.columns || 3)))], n = Array.isArray(e.items) ? e.items : [];
		return /* @__PURE__ */ C.jsx("div", {
			"data-stx-bento-grid": !0,
			className: Z("grid w-full gap-4", t, e.className),
			children: n.map((t, n) => {
				let r = Number(t.span || 1);
				return /* @__PURE__ */ C.jsx("div", {
					className: bA[r >= 4 ? 4 : r >= 3 ? 3 : r >= 2 ? 2 : 1],
					children: /* @__PURE__ */ C.jsx(SA, {
						item: t,
						border: e.border !== !1
					})
				}, n);
			})
		});
	},
	bento_card: function() {
		let { props: e } = E();
		return /* @__PURE__ */ C.jsx(SA, { item: e });
	},
	data_grid: function() {
		let { props: e } = E(), t = D(), n = _.useMemo(() => {
			var t = e.columns;
			return Array.isArray(t) ? t.map((e, t) => {
				if (typeof e == "string") return {
					key: e,
					label: e,
					sortable: !0,
					align: "left",
					format: "auto"
				};
				let n = e ?? {}, r = String(n.key ?? n.accessor ?? n.id ?? `col-${t}`), i = n.align === "right" || n.align === "center" ? n.align : "left";
				return {
					key: r,
					label: String(n.label ?? n.header ?? r),
					sortable: n.sortable !== !1,
					align: i,
					format: String(n.format ?? "auto"),
					width: n.width === void 0 ? void 0 : typeof n.width == "number" ? `${n.width}px` : String(n.width),
					badgeVariant: n.badge_variant ? String(n.badge_variant) : void 0
				};
			}) : [];
		}, [e.columns]), r = _.useMemo(() => Array.isArray(e.rows) ? e.rows : [], [e.rows]), i = Number(e.page_size), a = Number.isFinite(i) && i >= 1 ? Math.floor(i) : 10, o = e.paginated !== !1, s = !!e.filterable && !e.server_side, c = !!e.selectable, l = !!e.server_side, u = e.density === "compact" ? "py-1.5" : "py-2.5", [d, f] = _.useState([]), [p, m] = _.useState(""), [h, g] = _.useState({}), v = Number(e.page), y = Number.isFinite(v) && v >= 1 ? Math.floor(v) : 1, [b, x] = k("page", y), [S, w] = _.useState({
			pageIndex: 0,
			pageSize: a
		});
		_.useEffect(() => {
			w((e) => e.pageSize === a ? e : {
				...e,
				pageSize: a,
				pageIndex: 0
			});
		}, [a]);
		let T = Number(e.total_rows ?? r.length), O = l && Number.isFinite(T) ? Math.max(0, Math.floor(T)) : r.length, ee = Math.max(1, Math.ceil(O / a)), A = Number(b), j = l ? {
			pageIndex: Math.min(Math.max(0, (Number.isFinite(A) && A >= 1 ? Math.floor(A) : y) - 1), ee - 1),
			pageSize: a
		} : S, M = function(e) {
			let t = {
				state: {},
				onStateChange: () => {},
				renderFallbackValue: null,
				...e
			}, [n] = _.useState(() => ({ current: function(e) {
				let t = [...cN, ...e._features ?? []], n = { _features: t }, r = n._features.reduce((e, t) => Object.assign(e, t.getDefaultOptions == null ? void 0 : t.getDefaultOptions(n)), {}), i = { ...e.initialState ?? {} };
				n._features.forEach((e) => {
					i = (e.getInitialState == null ? void 0 : e.getInitialState(i)) ?? i;
				});
				let a = [], o = !1, s = {
					_features: t,
					options: {
						...r,
						...e
					},
					initialState: i,
					_queue: (e) => {
						a.push(e), o || (o = !0, Promise.resolve().then(() => {
							for (; a.length;) a.shift()();
							o = !1;
						}).catch((e) => setTimeout(() => {
							throw e;
						})));
					},
					reset: () => {
						n.setState(n.initialState);
					},
					setOptions: (e) => {
						let t = lj(e, n.options);
						n.options = ((e) => n.options.mergeOptions ? n.options.mergeOptions(r, e) : {
							...r,
							...e
						})(t);
					},
					getState: () => n.options.state,
					setState: (e) => {
						n.options.onStateChange == null || n.options.onStateChange(e);
					},
					_getRowId: (e, t, r) => (n.options.getRowId == null ? void 0 : n.options.getRowId(e, t, r)) ?? `${r ? [r.id, t].join(".") : t}`,
					getCoreRowModel: () => (n._getCoreRowModel ||= n.options.getCoreRowModel(n), n._getCoreRowModel()),
					getRowModel: () => n.getPaginationRowModel(),
					getRow: (e, t) => {
						let r = (t ? n.getPrePaginationRowModel() : n.getRowModel()).rowsById[e];
						if (!r && !(r = n.getCoreRowModel().rowsById[e])) throw Error();
						return r;
					},
					_getDefaultColumnDef: Q(() => [n.options.defaultColumn], (e) => (e ??= {}, {
						header: (e) => {
							let t = e.header.column.columnDef;
							return t.accessorKey ? t.accessorKey : t.accessorFn ? t.id : null;
						},
						cell: (e) => {
							var t;
							return ((t = e.renderValue()) == null || t.toString == null ? void 0 : t.toString()) ?? null;
						},
						...n._features.reduce((e, t) => Object.assign(e, t.getDefaultColumnDef == null ? void 0 : t.getDefaultColumnDef()), {}),
						...e
					}), $(e, "debugColumns", "_getDefaultColumnDef")),
					_getColumnDefs: () => n.options.columns,
					getAllColumns: Q(() => [n._getColumnDefs()], (e) => {
						let t = function(e, r, i) {
							return i === void 0 && (i = 0), e.map((e) => {
								let a = function(e, t, n, r) {
									let i = {
										...e._getDefaultColumnDef(),
										...t
									}, a = i.accessorKey, o = i.id ?? (a ? typeof String.prototype.replaceAll == "function" ? a.replaceAll(".", "_") : a.replace(/\./g, "_") : void 0) ?? (typeof i.header == "string" ? i.header : void 0), s;
									if (i.accessorFn ? s = i.accessorFn : a && (s = a.includes(".") ? (e) => {
										let t = e;
										for (let e of a.split(".")) t = t?.[e];
										return t;
									} : (e) => e[i.accessorKey]), !o) throw Error();
									let c = {
										id: `${String(o)}`,
										accessorFn: s,
										parent: r,
										depth: n,
										columnDef: i,
										columns: [],
										getFlatColumns: Q(() => [!0], () => [c, ...c.columns?.flatMap((e) => e.getFlatColumns())], $(e.options, "debugColumns", "column.getFlatColumns")),
										getLeafColumns: Q(() => [e._getOrderColumnsFn()], (e) => {
											var t;
											return (t = c.columns) != null && t.length ? e(c.columns.flatMap((e) => e.getLeafColumns())) : [c];
										}, $(e.options, "debugColumns", "column.getLeafColumns"))
									};
									for (let t of e._features) t.createColumn == null || t.createColumn(c, e);
									return c;
								}(n, e, i, r);
								return a.columns = e.columns ? t(e.columns, a, i + 1) : [], a;
							});
						};
						return t(e);
					}, $(e, "debugColumns", "getAllColumns")),
					getAllFlatColumns: Q(() => [n.getAllColumns()], (e) => e.flatMap((e) => e.getFlatColumns()), $(e, "debugColumns", "getAllFlatColumns")),
					_getAllFlatColumnsById: Q(() => [n.getAllFlatColumns()], (e) => e.reduce((e, t) => (e[t.id] = t, e), {}), $(e, "debugColumns", "getAllFlatColumnsById")),
					getAllLeafColumns: Q(() => [n.getAllColumns(), n._getOrderColumnsFn()], (e, t) => t(e.flatMap((e) => e.getLeafColumns())), $(e, "debugColumns", "getAllLeafColumns")),
					getColumn: (e) => n._getAllFlatColumnsById()[e]
				};
				Object.assign(n, s);
				for (let e = 0; e < n._features.length; e++) {
					let t = n._features[e];
					t == null || t.createTable == null || t.createTable(n);
				}
				return n;
			}(t) })), [r, i] = _.useState(() => n.current.initialState);
			return n.current.setOptions((t) => ({
				...t,
				...e,
				state: {
					...r,
					...e.state
				},
				onStateChange: (t) => {
					i(t), e.onStateChange == null || e.onStateChange(t);
				}
			})), n.current;
		}({
			data: r,
			columns: _.useMemo(() => {
				let e = [];
				c && e.push({
					id: "__select",
					enableSorting: !1,
					enableGlobalFilter: !1,
					header: ({ table: e }) => /* @__PURE__ */ C.jsx("input", {
						type: "checkbox",
						"aria-label": "Select all rows on this page",
						className: "checkbox checkbox-primary checkbox-xs",
						checked: e.getIsAllPageRowsSelected(),
						ref: (t) => {
							t && (t.indeterminate = e.getIsSomePageRowsSelected() && !e.getIsAllPageRowsSelected());
						},
						onChange: (t) => e.toggleAllPageRowsSelected(t.target.checked)
					}),
					cell: ({ row: e }) => /* @__PURE__ */ C.jsx("input", {
						type: "checkbox",
						"aria-label": `Select row ${e.index + 1}`,
						className: "checkbox checkbox-primary checkbox-xs",
						checked: e.getIsSelected(),
						onChange: (t) => e.toggleSelected(t.target.checked)
					})
				});
				for (let t of n) e.push({
					id: t.key,
					accessorFn: (e) => e[t.key],
					enableSorting: t.sortable && !l,
					enableGlobalFilter: !0,
					header: t.label,
					cell: (e) => dN(e.getValue(), t)
				});
				return e;
			}, [
				n,
				c,
				l
			]),
			state: {
				sorting: d,
				globalFilter: p,
				rowSelection: h,
				pagination: j
			},
			onSortingChange: f,
			onGlobalFilterChange: m,
			onRowSelectionChange: g,
			onPaginationChange: (e) => {
				let t = typeof e == "function" ? e(j) : e;
				l ? x(t.pageIndex + 1) : w(t);
			},
			getRowId: (e) => String(r.indexOf(e)),
			globalFilterFn: (e, t, r) => {
				let i = String(r).trim().toLowerCase();
				return !i || n.some((t) => String(e.original[t.key] ?? "").toLowerCase().includes(i));
			},
			getCoreRowModel: (e) => Q(() => [e.options.data], (t) => {
				let n = {
					rows: [],
					flatRows: [],
					rowsById: {}
				}, r = function(t, i, a) {
					i === void 0 && (i = 0);
					let o = [];
					for (let c = 0; c < t.length; c++) {
						let l = gj(e, e._getRowId(t[c], c, a), t[c], c, i, void 0, a?.id);
						if (n.flatRows.push(l), n.rowsById[l.id] = l, o.push(l), e.options.getSubRows) {
							var s;
							l.originalSubRows = e.options.getSubRows(t[c], c), (s = l.originalSubRows) != null && s.length && (l.subRows = r(l.originalSubRows, i + 1, l));
						}
					}
					return o;
				};
				return n.rows = r(t), n;
			}, $(e.options, "debugTable", "getRowModel", () => e._autoResetPageIndex())),
			getSortedRowModel: (e) => Q(() => [e.getState().sorting, e.getPreSortedRowModel()], (t, n) => {
				if (!n.rows.length || !(t != null && t.length)) return n;
				let r = e.getState().sorting, i = [], a = r.filter((t) => e.getColumn(t.id)?.getCanSort()), o = {};
				a.forEach((t) => {
					let n = e.getColumn(t.id);
					n && (o[t.id] = {
						sortUndefined: n.columnDef.sortUndefined,
						invertSorting: n.columnDef.invertSorting,
						sortingFn: n.getSortingFn()
					});
				});
				let s = (e) => {
					let t = e.map((e) => ({ ...e }));
					return t.sort((e, t) => {
						for (let n = 0; n < a.length; n += 1) {
							let r = a[n], i = o[r.id], s = i.sortUndefined, c = r?.desc ?? !1, l = 0;
							if (s) {
								let n = e.getValue(r.id), i = t.getValue(r.id), a = n === void 0, o = i === void 0;
								if (a || o) {
									if (s === "first") return a ? -1 : 1;
									if (s === "last") return a ? 1 : -1;
									l = a && o ? 0 : a ? s : -s;
								}
							}
							if (l === 0 && (l = i.sortingFn(e, t, r.id)), l !== 0) return c && (l *= -1), i.invertSorting && (l *= -1), l;
						}
						return e.index - t.index;
					}), t.forEach((e) => {
						var t;
						i.push(e), (t = e.subRows) != null && t.length && (e.subRows = s(e.subRows));
					}), t;
				};
				return {
					rows: s(n.rows),
					flatRows: i,
					rowsById: n.rowsById
				};
			}, $(e.options, "debugTable", "getSortedRowModel", () => e._autoResetPageIndex())),
			getFilteredRowModel: (e) => Q(() => [
				e.getPreFilteredRowModel(),
				e.getState().columnFilters,
				e.getState().globalFilter
			], (t, n, r) => {
				if (!t.rows.length || !(n != null && n.length) && !r) {
					for (let e = 0; e < t.flatRows.length; e++) t.flatRows[e].columnFilters = {}, t.flatRows[e].columnFiltersMeta = {};
					return t;
				}
				let i = [], a = [];
				(n ?? []).forEach((t) => {
					let n = e.getColumn(t.id);
					if (!n) return;
					let r = n.getFilterFn();
					r && i.push({
						id: t.id,
						filterFn: r,
						resolvedValue: (r.resolveFilterValue == null ? void 0 : r.resolveFilterValue(t.value)) ?? t.value
					});
				});
				let o = (n ?? []).map((e) => e.id), s = e.getGlobalFilterFn(), c = e.getAllLeafColumns().filter((e) => e.getCanGlobalFilter()), l, u;
				r && s && c.length && (o.push("__global__"), c.forEach((e) => {
					a.push({
						id: e.id,
						filterFn: s,
						resolvedValue: (s.resolveFilterValue == null ? void 0 : s.resolveFilterValue(r)) ?? r
					});
				}));
				for (let e = 0; e < t.flatRows.length; e++) {
					let n = t.flatRows[e];
					if (n.columnFilters = {}, i.length) for (let e = 0; e < i.length; e++) {
						l = i[e];
						let t = l.id;
						n.columnFilters[t] = l.filterFn(n, t, l.resolvedValue, (e) => {
							n.columnFiltersMeta[t] = e;
						});
					}
					if (a.length) {
						for (let e = 0; e < a.length; e++) {
							u = a[e];
							let t = u.id;
							if (u.filterFn(n, t, u.resolvedValue, (e) => {
								n.columnFiltersMeta[t] = e;
							})) {
								n.columnFilters.__global__ = !0;
								break;
							}
						}
						n.columnFilters.__global__ !== !0 && (n.columnFilters.__global__ = !1);
					}
				}
				return function(e, t, n) {
					return n.options.filterFromLeafRows ? function(e, t, n) {
						let r = [], i = {}, a = n.options.maxLeafRowFilterDepth ?? 100, o = function(e, s) {
							s === void 0 && (s = 0);
							let c = [];
							for (let u = 0; u < e.length; u++) {
								var l;
								let d = e[u], f = gj(n, d.id, d.original, d.index, d.depth, void 0, d.parentId);
								f.columnFilters = d.columnFilters, (l = d.subRows) != null && l.length && s < a ? (f.subRows = o(d.subRows, s + 1), d = f, (t(d) && !f.subRows.length || t(d) || f.subRows.length) && (c.push(d), i[d.id] = d, r.push(d))) : (d = f, t(d) && (c.push(d), i[d.id] = d, r.push(d)));
							}
							return c;
						};
						return {
							rows: o(e),
							flatRows: r,
							rowsById: i
						};
					}(e, t, n) : function(e, t, n) {
						let r = [], i = {}, a = n.options.maxLeafRowFilterDepth ?? 100, o = function(e, s) {
							s === void 0 && (s = 0);
							let c = [];
							for (let u = 0; u < e.length; u++) {
								let d = e[u];
								if (t(d)) {
									var l;
									if ((l = d.subRows) != null && l.length && s < a) {
										let e = gj(n, d.id, d.original, d.index, d.depth, void 0, d.parentId);
										e.subRows = o(d.subRows, s + 1), d = e;
									}
									c.push(d), r.push(d), i[d.id] = d;
								}
							}
							return c;
						};
						return {
							rows: o(e),
							flatRows: r,
							rowsById: i
						};
					}(e, t, n);
				}(t.rows, (e) => {
					for (let t = 0; t < o.length; t++) if (e.columnFilters[o[t]] === !1) return !1;
					return !0;
				}, e);
			}, $(e.options, "debugTable", "getFilteredRowModel", () => e._autoResetPageIndex())),
			getPaginationRowModel: (e) => Q(() => [
				e.getState().pagination,
				e.getPrePaginationRowModel(),
				e.options.paginateExpandedRows ? void 0 : e.getState().expanded
			], (t, n) => {
				if (!n.rows.length) return n;
				let { pageSize: r, pageIndex: i } = t, { rows: a, flatRows: o, rowsById: s } = n, c = r * i, l = c + r;
				a = a.slice(c, l);
				let u;
				u = e.options.paginateExpandedRows ? {
					rows: a,
					flatRows: o,
					rowsById: s
				} : function(e) {
					let t = [], n = (e) => {
						var r;
						t.push(e), (r = e.subRows) != null && r.length && e.getIsExpanded() && e.subRows.forEach(n);
					};
					return e.rows.forEach(n), {
						rows: t,
						flatRows: e.flatRows,
						rowsById: e.rowsById
					};
				}({
					rows: a,
					flatRows: o,
					rowsById: s
				}), u.flatRows = [];
				let d = (e) => {
					u.flatRows.push(e), e.subRows.length && e.subRows.forEach(d);
				};
				return u.rows.forEach(d), u;
			}, $(e.options, "debugTable", "getPaginationRowModel")),
			manualPagination: l,
			pageCount: l ? ee : void 0,
			autoResetPageIndex: !l
		}), te = M.getRowModel().rows, ne = l ? O : M.getFilteredRowModel().rows.length, N = ne === 0 ? 0 : j.pageIndex * a + 1, re = Math.min(ne, (j.pageIndex + 1) * a), ie = Object.entries(h).filter(([, e]) => e).map(([e]) => Number(e.replace(/^row-/, ""))).filter((e) => Number.isInteger(e));
		return /* @__PURE__ */ C.jsxs("div", {
			"data-stx-datagrid": !0,
			className: Z("w-full overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]", e.border === !1 && "border-transparent shadow-none", e.className),
			children: [
				e.title || s || c ? /* @__PURE__ */ C.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3",
					children: [/* @__PURE__ */ C.jsxs("div", {
						className: "grid gap-0.5",
						children: [e.title ? /* @__PURE__ */ C.jsx("div", {
							className: "stx-heading text-sm font-semibold tracking-tight",
							children: String(e.title)
						}) : null, e.description ? /* @__PURE__ */ C.jsx("div", {
							className: "text-xs text-muted-foreground",
							children: String(e.description)
						}) : null]
					}), /* @__PURE__ */ C.jsxs("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [c && ie.length > 0 ? /* @__PURE__ */ C.jsxs("button", {
							type: "button",
							"data-stx-datagrid-selection-apply": !0,
							className: "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-field)] bg-primary px-3 text-xs font-medium text-primary-foreground shadow-sm hover:bg-primary/90",
							onClick: () => {
								let e = ie.map((e) => r[e]).filter(Boolean);
								t("selection_change", e);
							},
							children: [
								String(e.selection_label || "Apply selection"),
								" (",
								ie.length,
								")"
							]
						}) : null, s ? /* @__PURE__ */ C.jsxs("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ C.jsx(cT, { className: "pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" }),
								/* @__PURE__ */ C.jsx("input", {
									"data-stx-datagrid-filter": !0,
									value: p,
									onChange: (e) => m(e.target.value),
									placeholder: String(e.filter_placeholder || "Filter rows…"),
									"aria-label": "Filter table rows",
									className: "h-8 w-56 rounded-[var(--radius-field)] border border-input bg-background pl-8 pr-7 text-xs shadow-sm outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40"
								}),
								p ? /* @__PURE__ */ C.jsx("button", {
									type: "button",
									"aria-label": "Clear filter",
									onClick: () => m(""),
									className: "absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground",
									children: /* @__PURE__ */ C.jsx(_E, { className: "size-3.5" })
								}) : null
							]
						}) : null]
					})]
				}) : null,
				/* @__PURE__ */ C.jsx("div", {
					className: "stx-scroll overflow-x-auto",
					children: /* @__PURE__ */ C.jsxs("table", {
						className: "w-full border-collapse text-sm",
						"aria-label": String(e.title || e.aria_label || "Data table"),
						children: [/* @__PURE__ */ C.jsx("thead", { children: M.getHeaderGroups().map((e) => /* @__PURE__ */ C.jsx("tr", {
							className: "border-b border-border bg-muted/40",
							children: e.headers.map((e) => {
								let t = e.column.id === "__select" ? null : n.find((t) => t.key === e.column.id), r = e.column.getIsSorted();
								return /* @__PURE__ */ C.jsx("th", {
									scope: "col",
									"aria-sort": r === "asc" ? "ascending" : r === "desc" ? "descending" : e.column.getCanSort() ? "none" : void 0,
									style: t?.width ? { width: t.width } : void 0,
									className: Z("whitespace-nowrap px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground", t?.align === "right" ? "text-right" : t?.align === "center" ? "text-center" : "text-left", e.column.id === "__select" && "w-9 pr-0"),
									children: e.column.getCanSort() ? /* @__PURE__ */ C.jsxs("button", {
										type: "button",
										onClick: e.column.getToggleSortingHandler(),
										className: Z("stx-focus-ring inline-flex cursor-pointer items-center gap-1 rounded-sm uppercase tracking-wider transition-colors hover:text-foreground", t?.align === "right" && "flex-row-reverse"),
										children: [lN(e.column.columnDef.header, e.getContext()), r === "asc" ? /* @__PURE__ */ C.jsx(d7, { className: "size-3" }) : r === "desc" ? /* @__PURE__ */ C.jsx(a7, { className: "size-3" }) : /* @__PURE__ */ C.jsx(u9, { className: "size-3 opacity-50" })]
									}) : lN(e.column.columnDef.header, e.getContext())
								}, e.id);
							})
						}, e.id)) }), /* @__PURE__ */ C.jsx("tbody", { children: te.length === 0 ? /* @__PURE__ */ C.jsx("tr", { children: /* @__PURE__ */ C.jsx("td", {
							colSpan: Math.max(1, M.getAllColumns().length),
							className: "px-4 py-12 text-center text-sm text-muted-foreground",
							children: String(e.empty_text || "No rows to display.")
						}) }) : te.map((i) => /* @__PURE__ */ C.jsx("tr", {
							"data-stx-datagrid-row": i.index,
							"data-state": i.getIsSelected() ? "selected" : void 0,
							className: Z("border-b border-border/70 transition-colors last:border-0 hover:bg-accent/40 data-[state=selected]:bg-primary/[0.06]", e.row_click && "cursor-pointer"),
							onClick: (n) => {
								e.row_click && (n.target.closest("button,input,a,select,textarea") || t("row_click", {
									index: i.index,
									row: r[i.index]
								}));
							},
							children: i.getVisibleCells().map((e) => {
								let t = e.column.id === "__select" ? null : n.find((t) => t.key === e.column.id);
								return /* @__PURE__ */ C.jsx("td", {
									className: Z("whitespace-nowrap px-4 text-[13px]", u, t?.align === "right" ? "text-right" : t?.align === "center" ? "text-center" : "text-left", e.column.id === "__select" && "w-9 pr-0"),
									children: lN(e.column.columnDef.cell, e.getContext())
								}, e.id);
							})
						}, i.id)) })]
					})
				}),
				o || c ? /* @__PURE__ */ C.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-xs text-muted-foreground",
					children: [/* @__PURE__ */ C.jsxs("div", {
						"data-stx-datagrid-summary": !0,
						children: [ne === 0 ? "0 rows" : `Showing ${N}–${re} of ${ne.toLocaleString()}${l && O !== r.length ? ` (${O.toLocaleString()} total)` : ""} row${ne === 1 ? "" : "s"}`, c && ie.length > 0 ? ` · ${ie.length} selected` : ""]
					}), o ? /* @__PURE__ */ C.jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ C.jsxs("span", {
							className: "tabular-nums",
							children: [
								"Page ",
								j.pageIndex + 1,
								" of ",
								Math.max(1, M.getPageCount())
							]
						}), /* @__PURE__ */ C.jsxs("div", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ C.jsx("button", {
								type: "button",
								"data-stx-datagrid-prev": !0,
								"aria-label": "Previous page",
								disabled: !M.getCanPreviousPage(),
								onClick: () => M.previousPage(),
								className: "stx-focus-ring inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-input bg-background transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40",
								children: /* @__PURE__ */ C.jsx(i9, { className: "size-3.5" })
							}), /* @__PURE__ */ C.jsx("button", {
								type: "button",
								"data-stx-datagrid-next": !0,
								"aria-label": "Next page",
								disabled: !M.getCanNextPage(),
								onClick: () => M.nextPage(),
								className: "stx-focus-ring inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-input bg-background transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40",
								children: /* @__PURE__ */ C.jsx(o9, { className: "size-3.5" })
							})]
						})]
					}) : null]
				}) : null
			]
		});
	},
	json_viewer: function() {
		let { props: e } = E(), [t, n] = _.useState(!1), r = _.useMemo(() => {
			try {
				return JSON.stringify(e.data ?? null, null, 2);
			} catch {
				return String(e.data);
			}
		}, [e.data]), i = Math.max(0, Number(e.expanded_depth ?? 2));
		return /* @__PURE__ */ C.jsxs("div", {
			"data-stx-json-viewer": !0,
			className: Z("w-full overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground", e.border === !1 && "border-transparent shadow-none", e.className),
			children: [e.title || e.copyable !== !1 ? /* @__PURE__ */ C.jsxs("div", {
				className: "flex items-center justify-between gap-2 border-b border-border px-4 py-2.5",
				children: [/* @__PURE__ */ C.jsx("span", {
					className: "stx-heading text-xs font-semibold uppercase tracking-wider text-muted-foreground",
					children: String(e.title || e.root_label || "JSON")
				}), e.copyable === !1 ? null : /* @__PURE__ */ C.jsxs("button", {
					type: "button",
					"data-stx-json-copy": !0,
					onClick: () => {
						(function(e) {
							return typeof navigator < "u" && navigator.clipboard?.writeText ? navigator.clipboard.writeText(e).then(() => !0).catch(() => tA(e)) : Promise.resolve(tA(e));
						})(r).then((e) => {
							e && (n(!0), window.setTimeout(() => n(!1), 1600));
						});
					},
					className: "stx-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
					children: [t ? /* @__PURE__ */ C.jsx(e9, { className: "size-3.5" }) : /* @__PURE__ */ C.jsx(tS, { className: "size-3.5" }), t ? "Copied" : "Copy"]
				})]
			}) : null, /* @__PURE__ */ C.jsx("div", {
				className: "stx-scroll overflow-auto p-4 font-mono text-xs leading-relaxed",
				style: { maxHeight: typeof e.max_height == "number" ? `${e.max_height}px` : String(e.max_height || "24rem") },
				children: /* @__PURE__ */ C.jsx(hN, {
					name: (e.root_label, null),
					value: e.data ?? null,
					depth: 0,
					defaultOpenDepth: i,
					isLast: !0
				})
			})]
		});
	},
	prompt_chips: function() {
		var e;
		let { props: t } = E(), n = D(), r = (e = t.chips ?? t.items, Array.isArray(e) ? e.map((e, t) => {
			if (typeof e == "string") return {
				label: e,
				value: e
			};
			let n = e ?? {}, r = String(n.label ?? n.value ?? `Prompt ${t + 1}`);
			return {
				label: r,
				value: String(n.value ?? r),
				icon: n.icon ? String(n.icon) : void 0,
				description: n.description ? String(n.description) : void 0
			};
		}) : []), [i, a] = _.useState(null);
		return /* @__PURE__ */ C.jsxs("div", {
			"data-stx-prompt-chips": !0,
			className: Z("flex flex-col gap-2", t.className),
			children: [t.label ? /* @__PURE__ */ C.jsxs("div", {
				className: "flex items-center gap-1.5 text-xs font-medium text-muted-foreground",
				children: [/* @__PURE__ */ C.jsx(vT, { className: "size-3.5" }), String(t.label)]
			}) : null, /* @__PURE__ */ C.jsx("div", {
				className: "flex flex-wrap gap-2",
				children: r.map((e, t) => /* @__PURE__ */ C.jsxs("button", {
					type: "button",
					"data-stx-prompt-chip": e.value,
					title: e.description,
					onClick: () => {
						a(e.value), n("select", e.value);
					},
					className: Z("stx-focus-ring group inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium shadow-[0_1px_1px_rgb(0_0_0/0.03)] transition-all hover:-translate-y-px hover:border-primary/40 hover:bg-primary/[0.06] active:translate-y-0", i === e.value ? "border-primary/50 bg-primary/[0.08] text-foreground" : "border-border bg-card text-foreground"),
					children: [e.icon ? /* @__PURE__ */ C.jsx(bE, {
						name: e.icon,
						className: "size-3.5 shrink-0 text-primary"
					}) : /* @__PURE__ */ C.jsx(vT, { className: "size-3.5 shrink-0 text-primary/80" }), e.label]
				}, `${e.value}-${t}`))
			})]
		});
	},
	thinking_block: function() {
		let { props: e } = E(), [t, n] = _.useState(e.default_open === void 0 || !!e.default_open), r = String(e.status || "done"), i = r === "thinking", a = r === "error", o = e.elapsed_seconds, s = String(e.content ?? "");
		return /* @__PURE__ */ C.jsxs("div", {
			"data-stx-thinking-block": !0,
			"data-status": r,
			className: Z("w-full overflow-hidden rounded-[var(--radius)] border bg-card/60", e.border === !1 ? "border-transparent" : a ? "border-destructive/40" : "border-border", e.className),
			children: [/* @__PURE__ */ C.jsxs("button", {
				type: "button",
				"aria-expanded": t,
				onClick: () => n((e) => !e),
				className: "stx-focus-ring flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-xs transition-colors hover:bg-accent/40",
				children: [/* @__PURE__ */ C.jsxs("span", {
					className: "flex min-w-0 items-center gap-2",
					children: [
						i ? /* @__PURE__ */ C.jsx(wC, { className: "size-3.5 shrink-0 animate-spin text-primary" }) : /* @__PURE__ */ C.jsx(y7, { className: Z("size-3.5 shrink-0", a ? "text-destructive" : "text-primary") }),
						/* @__PURE__ */ C.jsx("span", {
							className: "font-medium text-foreground",
							children: String(e.title || "Thinking")
						}),
						i ? /* @__PURE__ */ C.jsxs("span", {
							className: "inline-flex items-center gap-1 text-muted-foreground",
							"aria-label": "Thinking in progress",
							children: [
								/* @__PURE__ */ C.jsx("span", { className: "stx-thinking-dot size-1 rounded-full bg-muted-foreground" }),
								/* @__PURE__ */ C.jsx("span", { className: "stx-thinking-dot stx-thinking-dot-2 size-1 rounded-full bg-muted-foreground" }),
								/* @__PURE__ */ C.jsx("span", { className: "stx-thinking-dot stx-thinking-dot-3 size-1 rounded-full bg-muted-foreground" })
							]
						}) : null,
						o != null && !i ? /* @__PURE__ */ C.jsxs("span", {
							className: "inline-flex items-center gap-1 text-muted-foreground",
							children: [
								/* @__PURE__ */ C.jsx(b9, { className: "size-3" }),
								String(o),
								"s"
							]
						}) : null
					]
				}), /* @__PURE__ */ C.jsxs("span", {
					className: "flex shrink-0 items-center gap-2 text-[11px] font-medium text-muted-foreground",
					children: [t ? "Hide" : "Show", /* @__PURE__ */ C.jsx(n9, { className: Z("size-3.5 transition-transform duration-200", t && "rotate-180") })]
				})]
			}), t ? /* @__PURE__ */ C.jsx("div", {
				className: "border-t border-border/70 px-4 py-3",
				children: /* @__PURE__ */ C.jsx("p", {
					className: "stx-scroll max-h-72 overflow-y-auto whitespace-pre-wrap border-l-2 border-border pl-3 text-[13px] leading-relaxed text-muted-foreground",
					children: s
				})
			}) : null]
		});
	},
	theme_picker: function() {
		let { props: e, events: t } = E(), n = D(), r = b(), { theme: i, preference: a, setTheme: o } = at(), [s, c] = _.useState(!1), [l, u] = _.useState(""), [d, f] = _.useState("all"), p = A[i] ?? ee[0], m = a === "system", h = l.trim() === "" && d === "all", g = _.useMemo(() => {
			let e = l.trim().toLowerCase();
			return (
			// src/components/composite.tsx
			function(e) {
				let t = [
					{
						label: "Featured",
						items: []
					},
					{
						label: "DaisyUI",
						items: []
					},
					{
						label: "Curated",
						items: []
					}
				];
				for (let n of e) n.name === "light" || n.name === "dark" ? t[0].items.push(n) : n.source === "daisyui" ? t[1].items.push(n) : t[2].items.push(n);
				return t.filter((e) => e.items.length > 0);
			})(ee.filter((t) => d === "daisyui" && t.source !== "daisyui" || d === "curated" && t.source !== "curated" ? !1 : !e || `${t.name} ${t.label} ${t.category}`.toLowerCase().includes(e)));
		}, [l, d]), v = _.useMemo(() => g.reduce((e, t) => e + t.items.length, 0), [g]), y = (e) => {
			o(e), c(!1), t.includes("change") && n("change", e);
		};
		return /* @__PURE__ */ C.jsx("div", {
			className: Z("inline-flex max-w-full", e.className),
			children: /* @__PURE__ */ C.jsxs(vy, {
				open: s,
				onOpenChange: c,
				children: [/* @__PURE__ */ C.jsx(by, {
					asChild: !0,
					children: /* @__PURE__ */ C.jsxs("button", {
						type: "button",
						"data-stx-theme-picker-trigger": !0,
						"aria-label": `Theme: ${m ? `System (${p.label})` : p.label}. Change theme`,
						className: "stx-focus-ring inline-flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent/50 data-[state=open]:ring-2 data-[state=open]:ring-ring/40",
						children: [
							/* @__PURE__ */ C.jsx(yw, { className: "size-4 text-primary" }),
							/* @__PURE__ */ C.jsx("span", {
								className: Z("truncate", e.compact && "hidden sm:inline"),
								children: m ? "System" : p.label
							}),
							/* @__PURE__ */ C.jsx("span", {
								className: "hidden size-2 rounded-full sm:inline-block",
								style: { background: p.preview.primary }
							}),
							/* @__PURE__ */ C.jsx(n9, { className: "size-3.5 opacity-60" })
						]
					})
				}), /* @__PURE__ */ C.jsx(wy, {
					container: r ?? void 0,
					children: /* @__PURE__ */ C.jsxs(Ey, {
						align: "start",
						sideOffset: 6,
						"aria-label": "Choose a theme",
						"data-stx-theme-picker": !0,
						className: "stx-animate-in z-[2147483002] w-[min(26rem,calc(100vw-2rem))] overflow-hidden rounded-[var(--radius)] border border-border bg-popover text-popover-foreground shadow-xl outline-none",
						children: [
							/* @__PURE__ */ C.jsxs("div", {
								className: "flex items-center gap-2 border-b border-border px-3 py-2.5",
								children: [
									/* @__PURE__ */ C.jsx(cT, { className: "size-4 shrink-0 text-muted-foreground" }),
									/* @__PURE__ */ C.jsx("input", {
										"data-stx-theme-search": !0,
										autoFocus: !0,
										value: l,
										onChange: (e) => u(e.target.value),
										placeholder: `Search ${ee.length} themes…`,
										"aria-label": "Search themes",
										className: "w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
									}),
									/* @__PURE__ */ C.jsx("span", {
										className: "shrink-0 text-[11px] tabular-nums text-muted-foreground",
										children: v
									})
								]
							}),
							/* @__PURE__ */ C.jsx("div", {
								className: "flex items-center gap-1 border-b border-border px-3 py-2",
								role: "tablist",
								"aria-label": "Theme source",
								children: [
									["all", "All"],
									["daisyui", "DaisyUI"],
									["curated", "Curated"]
								].map(([e, t]) => /* @__PURE__ */ C.jsx("button", {
									type: "button",
									role: "tab",
									"aria-selected": d === e,
									"data-stx-theme-source": e,
									onClick: () => f(e),
									className: Z("cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors", d === e ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"),
									children: t
								}, e))
							}),
							/* @__PURE__ */ C.jsxs("div", {
								className: "stx-scroll max-h-[min(26rem,60vh)] overflow-y-auto p-2",
								children: [h ? /* @__PURE__ */ C.jsxs("div", {
									className: "mb-2",
									children: [/* @__PURE__ */ C.jsx("div", {
										className: "px-1 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
										children: "Appearance"
									}), /* @__PURE__ */ C.jsxs("button", {
										type: "button",
										"data-stx-theme-option": "system",
										"aria-pressed": m,
										title: "Follow your operating system's light or dark appearance.",
										onClick: () => y("system"),
										className: Z("stx-focus-ring flex w-full cursor-pointer items-center gap-3 rounded-[calc(var(--radius)-2px)] border p-2 text-left transition-colors", m ? "border-primary bg-primary/[0.06] ring-1 ring-primary/30" : "border-border bg-card hover:border-primary/50"),
										children: [
											/* @__PURE__ */ C.jsx("span", {
												className: "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border text-foreground",
												style: {
													borderColor: "var(--border)",
													background: "linear-gradient(135deg, #f8fafc 0 50%, #1e293b 50% 100%)"
												},
												children: /* @__PURE__ */ C.jsx(hw, { className: "size-4" })
											}),
											/* @__PURE__ */ C.jsxs("span", {
												className: "min-w-0 flex-1",
												children: [/* @__PURE__ */ C.jsx("span", {
													className: "block text-xs font-medium",
													children: "System"
												}), /* @__PURE__ */ C.jsxs("span", {
													className: "block truncate text-[11px] text-muted-foreground",
													children: [
														"Follows your OS appearance live (currently ",
														p.label.toLowerCase(),
														")"
													]
												})]
											}),
											m ? /* @__PURE__ */ C.jsx(e9, { className: "size-4 shrink-0 text-primary" }) : null
										]
									})]
								}) : null, g.length === 0 ? /* @__PURE__ */ C.jsxs("div", {
									className: "px-3 py-8 text-center text-sm text-muted-foreground",
									children: [
										"No themes match “",
										l,
										"”."
									]
								}) : g.map((e) => /* @__PURE__ */ C.jsxs("div", {
									className: "mb-2 last:mb-0",
									children: [/* @__PURE__ */ C.jsx("div", {
										className: "px-1 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
										children: e.label
									}), /* @__PURE__ */ C.jsx("div", {
										className: "grid grid-cols-2 gap-2 sm:grid-cols-3",
										children: e.items.map((e) => /* @__PURE__ */ C.jsx(rj, {
											theme: e,
											active: !m && e.name === i,
											onPick: y
										}, e.name))
									})]
								}, e.label))]
							}),
							/* @__PURE__ */ C.jsxs("div", {
								className: "flex items-center justify-between border-t border-border px-3 py-2 text-[11px] text-muted-foreground",
								children: [/* @__PURE__ */ C.jsx("span", { children: "Switching themes is client-side — no rerun." }), /* @__PURE__ */ C.jsx("span", {
									className: "font-mono",
									children: m ? `system · ${p.name}` : p.name
								})]
							})
						]
					})
				})]
			})
		});
	},
	theme_toggle: function() {
		let { props: e, events: t, kind: n } = E(), r = D(), { theme: i, preference: a, setTheme: o } = at(), s = A[i] ?? ee[0], c = n !== "theme_toggle_disabled", l = s.mode === "dark", u = String(e.storage_key || "stx-theme");
		return /* @__PURE__ */ C.jsxs("button", {
			type: "button",
			"data-stx-theme-toggle": !0,
			"aria-label": l ? "Switch to light theme" : "Switch to dark theme",
			"aria-pressed": l,
			title: e.label ? String(e.label) : l ? "Switch to light" : "Switch to dark",
			onClick: () => {
				if (c) {
					if (a === "system") {
						let e = l ? "light" : "dark";
						o(e), t.includes("change") && r("change", e);
					} else try {
						let e = `${u}:last-light`, n = `${u}:last-dark`, i = l ? "light" : "dark";
						if (l) {
							s.name !== "dark" && window.localStorage.setItem(n, s.name);
							let t = window.localStorage.getItem(e);
							i = t && A[t] && A[t].mode === "light" ? t : "light";
						} else {
							s.name !== "light" && window.localStorage.setItem(e, s.name);
							let t = window.localStorage.getItem(n);
							i = t && A[t] && A[t].mode === "dark" ? t : "dark";
						}
						o(i), t.includes("change") && r("change", i);
					} catch {}
				}
			},
			className: Z("stx-focus-ring inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent/50", e.label ? "w-auto" : "w-9 px-0", e.className),
			children: [l ? /* @__PURE__ */ C.jsx(ST, { className: "size-4" }) : /* @__PURE__ */ C.jsx(_w, { className: "size-4" }), e.label ? /* @__PURE__ */ C.jsx("span", { children: String(e.label) }) : null]
		});
	},
	toaster: function() {
		let { props: e } = E(), t = _.useMemo(() => (Array.isArray(e.toasts) ? e.toasts : e.toast ? [e.toast] : []).map((e, t) => ({
			id: String(e.id ?? `toast-${t}`),
			title: e.title ? String(e.title) : void 0,
			description: String(e.description ?? ""),
			variant: String(e.variant ?? "default"),
			duration: Number(e.duration ?? 4)
		})), [e.toasts, e.toast]), [n, r] = _.useState({}), i = _.useRef([]);
		_.useEffect(() => {
			let e = new Set(t.map((e) => e.id));
			r((t) => {
				let n = Object.entries(t).filter(([t]) => e.has(t));
				return n.length === Object.keys(t).length ? t : Object.fromEntries(n);
			});
		}, [t]), _.useEffect(() => {
			i.current.forEach((e) => window.clearTimeout(e)), i.current = [];
			for (let e of t) {
				let t = aj(e), n = Math.max(.5, e.duration) * 1e3;
				i.current.push(window.setTimeout(() => r((n) => n[e.id] === t ? n : {
					...n,
					[e.id]: t
				}), n));
			}
			return () => {
				i.current.forEach((e) => window.clearTimeout(e)), i.current = [];
			};
		}, [t]);
		let a = t.filter((e) => n[e.id] !== aj(e));
		return a.length === 0 ? null : /* @__PURE__ */ C.jsx("div", {
			"data-stx-toaster": !0,
			"aria-live": "polite",
			"aria-label": "Notifications",
			className: "pointer-events-none fixed bottom-0 right-0 z-[2147483004] flex w-[min(24rem,100vw)] flex-col gap-2 p-4",
			children: a.map((e) => {
				let t = ij[e.variant] ?? ij.default, n = t.icon;
				return /* @__PURE__ */ C.jsxs("div", {
					role: "status",
					"data-stx-toast": e.variant,
					className: "pointer-events-auto stx-animate-toast relative flex items-start gap-3 overflow-hidden rounded-[var(--radius)] border border-border bg-popover p-4 pr-9 text-popover-foreground shadow-[0_16px_40px_-12px_rgb(0_0_0/0.35)]",
					children: [
						/* @__PURE__ */ C.jsx(n, { className: Z("mt-0.5 size-4 shrink-0", t.tone) }),
						/* @__PURE__ */ C.jsxs("div", {
							className: "grid min-w-0 gap-0.5",
							children: [e.title ? /* @__PURE__ */ C.jsx("div", {
								className: "text-sm font-semibold leading-snug",
								children: e.title
							}) : null, /* @__PURE__ */ C.jsx("div", {
								className: "text-[13px] leading-relaxed text-muted-foreground",
								children: e.description
							})]
						}),
						/* @__PURE__ */ C.jsx("button", {
							type: "button",
							"aria-label": "Dismiss notification",
							onClick: () => r((t) => ({
								...t,
								[e.id]: aj(e)
							})),
							className: "stx-focus-ring absolute right-2 top-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
							children: /* @__PURE__ */ C.jsx(_E, { className: "size-3.5" })
						})
					]
				}, e.id);
			})
		});
	},
	rerun_badge: function() {
		let { props: e } = E(), t = Number(e.count ?? 0);
		return /* @__PURE__ */ C.jsx("div", {
			className: "inline-flex w-fit",
			"data-stx-rerun-badge": t,
			title: "Counted on the Python side for this session",
			children: /* @__PURE__ */ C.jsxs("span", {
				className: "stx-animate-enter inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground shadow-sm",
				children: [
					/* @__PURE__ */ C.jsx(t7, { className: "size-3.5 text-primary" }),
					/* @__PURE__ */ C.jsx("span", { children: String(e.label || "Script runs") }),
					/* @__PURE__ */ C.jsx("span", {
						className: "rounded-full bg-primary/10 px-1.5 py-px text-[11px] font-semibold tabular-nums text-primary",
						children: t
					})
				]
			}, t)
		});
	},
	filter_bar: function() {
		let { props: e } = E(), t = _.useMemo(() => {
			var t = e.fields;
			return Array.isArray(t) ? t.map((e, t) => {
				let n = e ?? {}, r = String(n.name ?? `field_${t + 1}`), i = [
					"text",
					"select",
					"date",
					"toggle",
					"chips",
					"number"
				].includes(String(n.type)) ? String(n.type) : "text";
				return {
					name: r,
					label: String(n.label ?? r),
					type: i,
					placeholder: n.placeholder ? String(n.placeholder) : void 0,
					options: n.options ? nA(n.options) : void 0,
					defaultValue: n.default,
					includeAll: n.include_all !== !1,
					allLabel: n.all_label ? String(n.all_label) : "All",
					span: n.span ? Number(n.span) : 1
				};
			}) : [];
		}, [e.fields]), n = _.useMemo(() => oj(t), [t]), [r, i] = k("filters", _.useMemo(() => sj(t, e.value), [t, e.value])), a = _.useMemo(() => sj(t, r), [t, r]), [o, s] = _.useState(a), c = cj(a), l = _.useRef(c);
		_.useEffect(() => {
			l.current !== c && (l.current = c, s(a));
		}, [c, a]);
		let u = cj(o) !== c, d = cj(o) !== cj(n) || c !== cj(n), f = t.filter((e) => {
			let t = a[e.name], r = n[e.name];
			return Array.isArray(t) ? t.length > 0 : typeof t == "boolean" ? t !== !!r : String(t ?? "") !== "" && String(t) !== String(r ?? "");
		}).length, p = (e, t) => s((n) => ({
			...n,
			[e]: t
		})), m = () => {
			u && i(o);
		}, h = () => {
			s(n), c !== cj(n) && i(n);
		}, g = t.length === 1 ? "grid-cols-1" : t.length === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
		return /* @__PURE__ */ C.jsxs("div", {
			"data-stx-filterbar": !0,
			className: Z("w-full rounded-[var(--radius)] border border-border bg-card p-4 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]", e.border === !1 && "border-transparent shadow-none", e.className),
			children: [
				/* @__PURE__ */ C.jsxs("div", {
					className: "mb-3 flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ C.jsxs("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ C.jsx(gT, { className: "size-4 text-primary" }),
							/* @__PURE__ */ C.jsx("span", {
								className: "stx-heading text-sm font-semibold tracking-tight",
								children: String(e.title || "Filters")
							}),
							f > 0 ? /* @__PURE__ */ C.jsxs("span", {
								"data-stx-filterbar-active": !0,
								className: "rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-primary",
								children: [f, " active"]
							}) : null
						]
					}), /* @__PURE__ */ C.jsx("span", {
						className: "hidden text-[11px] text-muted-foreground sm:block",
						children: String(e.hint || "Draft locally, applied in one rerun.")
					})]
				}),
				/* @__PURE__ */ C.jsx("div", {
					className: Z("grid gap-3", g),
					children: t.map((e) => {
						let t = `stx-filter-${e.name}`, n = o[e.name];
						return /* @__PURE__ */ C.jsxs("div", {
							className: "flex min-w-0 flex-col gap-1.5",
							children: [e.type === "toggle" ? null : /* @__PURE__ */ C.jsx("label", {
								htmlFor: t,
								className: "text-xs font-medium text-muted-foreground",
								children: e.label
							}), e.type === "select" ? /* @__PURE__ */ C.jsx(EA, {
								id: t,
								value: String(n ?? ""),
								onChange: (t) => p(e.name, t),
								options: [...e.includeAll ? [{
									label: e.allLabel || "All",
									value: ""
								}] : [], ...e.options ?? []],
								placeholder: e.placeholder || e.allLabel || "All"
							}) : e.type === "date" ? /* @__PURE__ */ C.jsx("input", {
								id: t,
								"data-stx-filter-field": e.name,
								type: "date",
								value: String(n ?? ""),
								onChange: (t) => p(e.name, t.target.value),
								className: "input input-bordered h-9 w-full rounded-[var(--radius-field)] bg-background text-sm text-foreground shadow-none focus:outline-none focus:ring-2 focus:ring-ring/40"
							}) : e.type === "number" ? /* @__PURE__ */ C.jsx("input", {
								id: t,
								"data-stx-filter-field": e.name,
								type: "number",
								value: n == null ? "" : String(n),
								onChange: (t) => p(e.name, t.target.value === "" ? "" : Number(t.target.value)),
								placeholder: e.placeholder,
								className: "input input-bordered h-9 w-full rounded-[var(--radius-field)] bg-background text-sm tabular-nums text-foreground shadow-none focus:outline-none focus:ring-2 focus:ring-ring/40"
							}) : e.type === "toggle" ? /* @__PURE__ */ C.jsxs("label", {
								htmlFor: t,
								className: "flex h-9 cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-field)] border border-input bg-background px-3 text-sm shadow-sm",
								children: [/* @__PURE__ */ C.jsx("span", {
									className: "truncate",
									children: e.label
								}), /* @__PURE__ */ C.jsx("input", {
									id: t,
									"data-stx-filter-field": e.name,
									type: "checkbox",
									className: "toggle toggle-primary toggle-sm shrink-0",
									checked: !!n,
									onChange: (t) => p(e.name, t.target.checked)
								})]
							}) : e.type === "chips" ? /* @__PURE__ */ C.jsx("div", {
								id: t,
								"data-stx-filter-field": e.name,
								role: "group",
								"aria-label": e.label,
								className: "flex min-h-9 flex-wrap items-center gap-1.5 rounded-[var(--radius-field)] border border-input bg-background px-2 py-1.5 shadow-sm",
								children: (e.options ?? []).map((t) => {
									let r = Array.isArray(n) ? n : [], i = r.includes(t.value);
									return /* @__PURE__ */ C.jsx("button", {
										type: "button",
										"data-stx-filter-chip": t.value,
										"aria-pressed": i,
										onClick: () => p(e.name, i ? r.filter((e) => e !== t.value) : [...r, t.value]),
										className: Z("cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors", i ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:text-foreground"),
										children: t.label
									}, t.value);
								})
							}) : /* @__PURE__ */ C.jsx("input", {
								id: t,
								"data-stx-filter-field": e.name,
								type: "text",
								value: String(n ?? ""),
								onChange: (t) => p(e.name, t.target.value),
								onKeyDown: (e) => {
									e.key === "Enter" && (e.preventDefault(), m());
								},
								placeholder: e.placeholder,
								className: "input input-bordered h-9 w-full rounded-[var(--radius-field)] bg-background text-sm text-foreground shadow-none focus:outline-none focus:ring-2 focus:ring-ring/40"
							})]
						}, e.name);
					})
				}),
				/* @__PURE__ */ C.jsxs("div", {
					className: "mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3",
					children: [/* @__PURE__ */ C.jsx("span", {
						className: "text-[11px] text-muted-foreground",
						"data-stx-filterbar-status": !0,
						children: u ? "Unapplied changes" : "Up to date"
					}), /* @__PURE__ */ C.jsxs("div", {
						className: "flex items-center gap-2",
						children: [e.show_reset === !1 ? null : /* @__PURE__ */ C.jsxs("button", {
							type: "button",
							"data-stx-filter-reset": !0,
							disabled: !d,
							onClick: h,
							className: "stx-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-field)] border border-input bg-background px-3 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40",
							children: [/* @__PURE__ */ C.jsx(iT, { className: "size-3.5" }), String(e.reset_label || "Reset")]
						}), /* @__PURE__ */ C.jsxs("button", {
							type: "button",
							"data-stx-filter-apply": !0,
							disabled: !u,
							onClick: m,
							className: "stx-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-field)] bg-primary px-3.5 text-xs font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-40",
							children: [e.loading ? /* @__PURE__ */ C.jsx(sA, { className: "size-3.5" }) : null, String(e.apply_label || "Apply filters")]
						})]
					})]
				})
			]
		});
	}
};
function tP({ payload: e, frontendKey: t, setStateValue: n, setTriggerValue: r, onReady: i }) {
	let { theme: a } = at(), [o, s] = _.useState(null);
	_.useEffect(() => {
		(function() {
			if (typeof document > "u" || document.getElementById(x)) return;
			let e = document.createElement("style");
			e.id = x, e.textContent = "html body[data-scroll-locked]{position:static !important;}", document.head.appendChild(e);
		})(), i?.();
	}, []);
	let c = String(e.kind || ""), l = eP[c];
	return /* @__PURE__ */ C.jsx("div", {
		className: "stx-root",
		"data-stx-root": !0,
		"data-stx-kind": c,
		"data-stx-key": e.key || t,
		"data-stx-theme": a,
		children: /* @__PURE__ */ C.jsxs(y.Provider, {
			value: o,
			children: [/* @__PURE__ */ C.jsx(wN, { children: /* @__PURE__ */ C.jsx(T, {
				value: {
					kind: c,
					props: e.props ?? {},
					initialState: e.state ?? {},
					events: e.events ?? [],
					frontendKey: t,
					setState: (e, t) => n(e, t),
					setTrigger: (e, t) => r(e, t)
				},
				children: /* @__PURE__ */ C.jsx(EN, { children: l ? /* @__PURE__ */ C.jsx(l, {}) : /* @__PURE__ */ C.jsx(TN, { kind: c }) })
			}) }), /* @__PURE__ */ C.jsx("div", {
				ref: s,
				className: "stx-portal",
				"data-stx-portal": !0
			})]
		})
	});
}
function nP(e) {
	return /* @__PURE__ */ C.jsx(ot, {
		config: e.payload.theme,
		children: /* @__PURE__ */ C.jsx(tP, {
			payload: e.payload,
			frontendKey: e.frontendKey,
			setStateValue: e.setStateValue,
			setTriggerValue: e.setTriggerValue,
			onReady: e.onReady
		})
	});
}
// src/kit.tsx
var rP = /* @__PURE__ */ new WeakMap();
function iP(e) {
	return e.querySelector("[data-stx-boot]");
}
function aP(e) {
	try {
		return e.sheet !== null && e.sheet !== void 0;
	} catch {
		return !1;
	}
}
function oP(e, t, n) {
	t.root.render(/* @__PURE__ */ C.jsx(nP, {
		payload: function(e) {
			let t = e ?? {};
			return {
				kind: typeof t.kind == "string" ? t.kind : "",
				key: typeof t.key == "string" ? t.key : void 0,
				props: t.props && typeof t.props == "object" ? t.props : {},
				state: t.state && typeof t.state == "object" ? t.state : {},
				events: Array.isArray(t.events) ? t.events : [],
				theme: t.theme && typeof t.theme == "object" ? t.theme : {}
			};
		}(n.data),
		frontendKey: String(n.key || ""),
		setStateValue: (e, t) => n.setStateValue(e, t),
		setTriggerValue: (e, t) => n.setTriggerValue(e, t),
		onReady: () => function(e) {
			iP(e)?.remove();
		}(e)
	}));
}
var sP = (e) => {
	let { parentElement: t } = e, n = rP.get(t);
	if (n || (n = function(e, t) {
		let n = document.createElement("div");
		n.setAttribute("data-stx-mount", ""), e.appendChild(n);
		let r = `stx-${String(t || "component").replace(/[^a-zA-Z0-9_-]/g, "-")}-`;
		return {
			root: g.createRoot(n, { identifierPrefix: r }),
			mount: n,
			latestArgs: null,
			cssReady: !1,
			cssPending: !1,
			cssFailed: !1
		};
	}(t, e.key), rP.set(t, n)), n.latestArgs = e, !n.cssFailed) {
		if (n.cssReady) oP(t, n, e);
		else if (!n.cssPending) {
			n.cssPending = !0;
			let e = n;
			(function(e) {
				let t = function(e) {
					return Array.from(e.querySelectorAll("link[rel=\"stylesheet\"]"));
				}(e);
				return t.length === 0 ? Promise.resolve(!0) : Promise.all(t.map((e) => new Promise((t) => {
					if (aP(e)) {
						t(!0);
						return;
					}
					let n = !1, r = (e) => {
						n || (n = !0, t(e));
					};
					e.addEventListener("load", () => r(!0), { once: !0 }), e.addEventListener("error", () => r(!1), { once: !0 }), queueMicrotask(() => {
						aP(e) && r(!0);
					});
				}))).then((e) => e.every(Boolean));
			})(t).then((n) => {
				rP.get(t) === e && (e.cssPending = !1, n ? (e.cssReady = !0, e.latestArgs && oP(t, e, e.latestArgs)) : (e.cssFailed = !0, function(e, t) {
					let n = iP(e);
					if (!n) return;
					n.setAttribute("data-stx-boot-error", "true"), n.removeAttribute("role"), n.setAttribute("role", "alert");
					let r = n.querySelector("[data-stx-boot-label]");
					r && (r.textContent = t), n.querySelector("[data-stx-boot-spinner]")?.remove(), console.error(`streamlit-stx: ${t}`);
				}(t, "streamlit-stx styles failed to load.")));
			});
		}
	}
	return () => {
		let e = rP.get(t);
		e && window.setTimeout(() => {
			e.mount.isConnected || (rP.get(t) === e && rP.delete(t), e.root.unmount(), e.mount.remove());
		}, 0);
	};
};
export { sP as default };
