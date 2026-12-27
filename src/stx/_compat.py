"""Browser compatibility shims for ``stx.App``.

Streamlit 1.68/1.69's frontend bundle calls ES2025 Iterator Helper methods
(``map.keys().toArray()`` and ``.toSorted()`` on the result) without a
fallback. Safari before 18.4 (and older Chromium/Firefox builds) does not
implement those methods, so the Streamlit shell throws during startup and
renders a blank page. ``stx``'s own frontend only uses features available in
Safari 16+, so the gap is Streamlit's shell.

``BrowserCompatMiddleware`` injects a tiny feature-detected polyfill into
HTML responses. It only fills in missing prototype methods, so browsers that
already support Iterator Helpers are unaffected. It is added to ``stx.App``
by default (outside the page's own JavaScript) and can be disabled with
``stx.App(..., browser_compat=False)``.

This can only patch pages served by ``stx.App`` (``python app.py``,
``uvicorn module:app``, or a FastAPI mount). Plain ``streamlit run app.py``
serves Streamlit's static shell directly; on Safari < 18.4 use
``streamlit<=1.67`` for that mode.
"""

from __future__ import annotations

import re
from typing import Any

from starlette.datastructures import MutableHeaders

#: Marker attribute on the injected script tag (useful for tests and CSP hashes).
COMPAT_SCRIPT_ATTR = "data-stx-browser-compat"

#: Feature-detected Iterator Helpers polyfill (ES2025) for older Safari/browsers.
ITERATOR_HELPERS_POLYFILL = r"""
(function () {
  if (typeof globalThis === "undefined") return;
  var proto = Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()));
  function define(name, value) {
    if (!Object.prototype.hasOwnProperty.call(proto, name)) {
      Object.defineProperty(proto, name, { value: value, writable: true, configurable: true });
    }
  }
  function close(iter) {
    var ret = iter["return"];
    if (ret !== undefined) ret.call(iter);
  }
  function helper(next) {
    return { __proto__: proto, next: next };
  }
  function fn(value, name) {
    if (typeof value !== "function") throw new TypeError(name + " is not a function");
    return value;
  }
  define("toArray", function () {
    var out = [];
    for (var v of this) out.push(v);
    return out;
  });
  define("toSorted", function (compare) {
    var out = [];
    for (var v of this) out.push(v);
    return out.sort(compare);
  });
  define("map", function (mapper, thisArg) {
    fn(mapper, "mapper");
    var iter = this, i = 0;
    return helper(function () {
      var step = iter.next();
      if (step.done) return step;
      var index = i++;
      try {
        return { value: mapper.call(thisArg, step.value, index), done: false };
      } catch (error) {
        close(iter);
        throw error;
      }
    });
  });
  define("filter", function (predicate, thisArg) {
    fn(predicate, "predicate");
    var iter = this, i = 0;
    return helper(function () {
      for (;;) {
        var step = iter.next();
        if (step.done) return step;
        var index = i++;
        var keep;
        try {
          keep = predicate.call(thisArg, step.value, index);
        } catch (error) {
          close(iter);
          throw error;
        }
        if (keep) return step;
      }
    });
  });
  define("take", function (limit) {
    var remaining = Math.max(0, Math.floor(Number(limit) || 0));
    var iter = this;
    return helper(function () {
      if (remaining <= 0) {
        close(iter);
        return { value: undefined, done: true };
      }
      remaining--;
      return iter.next();
    });
  });
  define("drop", function (limit) {
    var remaining = Math.max(0, Math.floor(Number(limit) || 0));
    var iter = this;
    return helper(function () {
      while (remaining > 0) {
        remaining--;
        var step = iter.next();
        if (step.done) return step;
      }
      return iter.next();
    });
  });
  define("flatMap", function (mapper, thisArg) {
    fn(mapper, "mapper");
    var iter = this, i = 0, inner = null;
    return helper(function () {
      for (;;) {
        if (inner) {
          var innerStep = inner.next();
          if (!innerStep.done) return innerStep;
          inner = null;
        }
        var step = iter.next();
        if (step.done) return step;
        var mapped;
        var index = i++;
        try {
          mapped = mapper.call(thisArg, step.value, index);
        } catch (error) {
          close(iter);
          throw error;
        }
        if (typeof mapped === "string" || !mapped || typeof mapped[Symbol.iterator] !== "function") {
          throw new TypeError("flatMap mapper must return an iterable or iterator");
        }
        inner = mapped[Symbol.iterator]();
      }
    });
  });
  define("forEach", function (callback, thisArg) {
    fn(callback, "callback");
    var i = 0;
    for (var v of this) callback.call(thisArg, v, i++);
  });
  define("reduce", function (reducer, initial) {
    fn(reducer, "reducer");
    var i = 0, acc, have = arguments.length > 1;
    if (have) acc = initial;
    for (var v of this) {
      var index = i++;
      if (!have) {
        acc = v;
        have = true;
        continue;
      }
      acc = reducer(acc, v, index);
    }
    if (!have) throw new TypeError("Reduce of empty iterator with no initial value");
    return acc;
  });
  define("some", function (predicate, thisArg) {
    fn(predicate, "predicate");
    var i = 0;
    for (var v of this) if (predicate.call(thisArg, v, i++)) return true;
    return false;
  });
  define("every", function (predicate, thisArg) {
    fn(predicate, "predicate");
    var i = 0;
    for (var v of this) if (!predicate.call(thisArg, v, i++)) return false;
    return true;
  });
  define("find", function (predicate, thisArg) {
    fn(predicate, "predicate");
    var i = 0;
    for (var v of this) if (predicate.call(thisArg, v, i++)) return v;
    return undefined;
  });
  if (typeof globalThis.Iterator === "undefined") {
    var IteratorCtor = function Iterator() {
      if (new.target || this instanceof IteratorCtor) {
        throw new TypeError("Abstract class Iterator not directly constructable");
      }
      return {};
    };
    IteratorCtor.prototype = proto;
    try {
      globalThis.Iterator = IteratorCtor;
    } catch (error) {
      /* non-writable global in some sandboxed hosts */
    }
  }
})();
""".strip()


def compat_script_tag() -> str:
    """Return the inline ``<script>`` tag injected into HTML shells."""
    return f"<script {COMPAT_SCRIPT_ATTR}>{ITERATOR_HELPERS_POLYFILL}</script>"


_HEAD_RE = re.compile(rb"<head\b[^>]*>", re.IGNORECASE)


def inject_compat_script(html_body: bytes) -> bytes:
    """Insert the compatibility script right after the opening ``<head>`` tag."""
    match = _HEAD_RE.search(html_body)
    if match is None:
        return html_body
    tag = compat_script_tag().encode("utf-8")
    return html_body[: match.end()] + tag + html_body[match.end() :]


class BrowserCompatMiddleware:
    """Pure-ASGI middleware that injects the compatibility shim into HTML.

    Buffers only uncompressed ``text/html`` 200 GET responses (in practice the
    Streamlit shell) and leaves streaming responses, WebSockets, lifespans and
    non-HTML assets untouched. ``content-length`` is updated and a stale
    ``etag`` is removed after rewriting.
    """

    def __init__(self, app: Any) -> None:
        self.app = app

    async def __call__(self, scope: dict[str, Any], receive: Any, send: Any) -> None:
        if scope.get("type") != "http" or scope.get("method") not in {"GET", "HEAD"}:
            await self.app(scope, receive, send)
            return

        buffering = False
        start_message: dict[str, Any] | None = None
        body_chunks: list[bytes] = []

        async def send_with_compat(message: dict[str, Any]) -> None:
            nonlocal buffering, start_message, body_chunks
            message_type = message.get("type")
            if message_type == "http.response.start":
                headers = MutableHeaders(scope=message)
                content_type = headers.get("content-type", "").lower()
                if (
                    scope.get("method") == "GET"
                    and message.get("status") == 200
                    and "text/html" in content_type
                    and "content-encoding" not in headers
                ):
                    buffering = True
                    start_message = dict(message)
                    body_chunks = []
                    return
                await send(message)
                return
            if message_type == "http.response.body" and buffering:
                body_chunks.append(message.get("body", b""))
                if message.get("more_body", False):
                    return
                assert start_message is not None
                body = inject_compat_script(b"".join(body_chunks))
                new_start = dict(start_message)
                new_headers = MutableHeaders(scope=new_start)
                new_headers["content-length"] = str(len(body))
                if "etag" in new_headers:
                    del new_headers["etag"]
                buffering = False
                await send(new_start)
                await send({"type": "http.response.body", "body": body, "more_body": False})
                return
            await send(message)

        await self.app(scope, receive, send_with_compat)


__all__ = [
    "BrowserCompatMiddleware",
    "COMPAT_SCRIPT_ATTR",
    "ITERATOR_HELPERS_POLYFILL",
    "compat_script_tag",
    "inject_compat_script",
]
