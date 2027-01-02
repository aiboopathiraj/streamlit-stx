# `extra-streamlit-components` parity and migration

[`extra-streamlit-components`](https://pypi.org/project/extra-streamlit-components/)
(0.1.81, MIT, by Mohamed Abdou) is a separate, older Streamlit component
package. Its documentation conventionally imports it as `stx`:

```python
import extra_streamlit_components as stx   # legacy package, NOT streamlit-stx
```

Starting in **streamlit-stx 1.3.0**, `streamlit-stx` ships its own versions of
all five `extra-streamlit-components` components — **Router, CookieManager,
TabBar, StepperBar and BouncingImage** — with the same call shapes. In most
apps the migration is:

```python
-import extra_streamlit_components as stx
+import stx
```

Everything is implemented on Streamlit's public Components V2 API and uses the
same prebuilt `kit` bundle as the rest of `streamlit-stx` (no extra frontend
package or iframe build to maintain). This page is both the parity reference
and the migration guide.

> **Recommendation:** for new Streamlit apps, install **`streamlit-stx`** as
> your extension kit rather than `extra-streamlit-components`; its own
> native-first components (`stx.theme_picker`, `stx.data_grid`, `stx.tabs`,
> `stx.stepper`, ...) are the first choice for new code, while the five parity
> exports below let existing `extra-streamlit-components` apps move with a
> one-line import change. See
> [`recommended-stack.md`](recommended-stack.md) for the package comparison
> (including the separate `streamlit-extras` community utilities and the
> unrelated PyPI `stx` package, which must never be installed).

## Install names: read this first

`streamlit-stx` imports as `stx`; `extra-streamlit-components` also uses the
alias `stx` in its docs; and the PyPI name `stx` is an unrelated package.

| Install command | What you get |
| --- | --- |
| `pip install streamlit-stx` | **This framework**; imports as `stx` |
| `pip install extra-streamlit-components` | The legacy component package (also conventionally imported as `stx`) |
| `pip install stx` | **Not this framework** — an unrelated "STX Language" document-markup package that also installs a top-level `stx` module and can break `import stx` |

Do not install `extra-streamlit-components` and `streamlit-stx` in the same
environment under the same import alias, and never run `pip install stx`.
After installing, run:

```bash
stx info
```

`stx info` prints a JSON summary with `unrelated_stx_distribution` and warns
(with `pip uninstall stx` guidance) if the unrelated PyPI `stx` distribution is
detected. The warning does **not** change `stx info`'s exit status. It does not
warn when `extra-streamlit-components` is installed.

## Parity at a glance

All five legacy exports are available from `import stx` in 1.3.0:

| `extra-streamlit-components` | `streamlit-stx` 1.3.0 | Drop-in? | Implementation |
| --- | --- | --- | --- |
| `Router(routes, **kwargs)` | `stx.Router(routes, **kwargs)` | Yes, plus extensions | Pure Python query-param router |
| `CookieManager(key="init")` | `stx.CookieManager(key="init")` | Yes | Hidden `cookie_manager` Component V2 bridge to `document.cookie` |
| `TabBarItemData` | `stx.TabBarItemData` | Yes | Frozen/order/unsafe-hash dataclass |
| `tab_bar(data, default=None, return_type=str, key=None)` | `stx.tab_bar(...)` | Yes, plus keyword extras | Wraps the accessible `stx.tabs` component |
| `stepper_bar(steps, is_vertical=False, lock_sequence=True, default=0)` | `stx.stepper_bar(...)` | Yes, plus optional `key=` | Wraps the accessible `stx.stepper` component |
| `bouncing_image(image_source, animate, animation_time, height, width)` | `stx.bouncing_image(...)` | Yes, with defaults and keyword extras | `bouncing_image` component kind in the shared kit |

`stx` also keeps its own native-first components (`stx.tabs`, `stx.stepper`,
`stx.theme_picker`, `stx.theme_toggle`, native `st.navigation`/`st.Page`).
Those remain the recommended choice for new code; the compatibility helpers
exist so existing `extra-streamlit-components` apps can move without a rewrite.

## Router

```python
import streamlit as st
import stx

def home():
    st.write("Home view")

def about():
    st.write("About view")

router = stx.Router({"/": home, "/about": about})
router.show_route_view()
```

Or with a button-driven route change:

```python
router = stx.Router({"/": home, "/about": about}, default="/")
router.show_route_view()
if stx.button("About", key="go_about"):
    router.route("/about")   # updates ?nav=, stores session route, reruns
```

API and behavior:

- `stx.Router(routes: Mapping[str, Callable], **kwargs)` — `routes` maps URL
  paths to zero-argument callables. Paths are normalised (leading `/`, trailing
  slash stripped, URL-decoded), non-strings fail with `TypeError`, duplicate
  routes fail with `ValueError`, and callables are validated.
- `default="/"` (or the first route when `/` is absent) controls the fallback
  for missing/unknown routes; `default` must name an existing route.
- `query_param="nav"` changes the URL query key (and session key).
- `key=` is accepted only for compatibility: like the legacy package it logs a
  Streamlit warning ("No need for a key for initialization…") and ignores it.
  Unknown keyword arguments raise `TypeError` instead of being silently
  ignored.
- `show_route_view()` — reads the URL query parameter first, then session state,
  falls back to the default route, syncs both URL and session state, and calls
  the matching route handler. Unknown routes fall back to the default.
- `route(new_route, *, rerun=True)` — updates session state and the query
  parameter (normalising the path); reruns once via `st.rerun()` when called in
  a Streamlit script run. Unlike the legacy package it has no `time.sleep(0.1)`
  workaround.
- `get_nav_query_param()` — decoded `?nav=` value or `None`.
- `get_url_route()` — current route, with the URL query parameter taking
  priority over session state (improved over the legacy session-first behavior).

**Recommendation:** for real multipage apps prefer Streamlit's native
`st.navigation` + `st.Page` (see [`mounting-and-multipage.md`](mounting-and-multipage.md)
and `examples/multipage/`). Keep page files in `app_pages/` (not `pages/`) and
remember Community Cloud prefixes URLs with `/~/+/`. `Router` is for existing
single-script `?nav=` apps, not a replacement for native multipage routing.

## CookieManager

```python
import streamlit as st
import stx

cm = stx.CookieManager(key="cookies")
st.write("Current theme cookie:", cm.get("theme"))

if stx.button("Save preference", key="save_pref"):
    cm.set("theme", "nord", key="set_theme", expires_at=None, same_site="lax")

if stx.button("Set several", key="save_many"):
    cm.batch_set({"theme": "nord", "compact": True}, path="/")

if stx.button("Clear", key="clear_pref"):
    cm.delete("theme", key="delete_theme")

all_cookies = cm.get_all(key="refresh_cookies")
```

API and behavior:

- `stx.CookieManager(key="init")` — reads all JS-readable cookies
  (`document.cookie`) via the hidden `cookie_manager` kind. The bridge renders
  zero-height and `hidden`/`aria-hidden`, so it is invisible and unfocusable.
- `get(cookie)` — value from the loaded cookie map (or `None`). Call
  `get_all()` to refresh from `document.cookie`.
- `set(cookie, val, key="set", path="/", expires_at=None, max_age=None,
  domain=None, secure=None, same_site="strict")` — expires in one day by
  default when `expires_at` is omitted. Values may be `str`, `int`, `float` or
  `bool`. `expires_at` accepts `datetime`, `date`, an ISO/HTTP date string, or
  `None`. `same_site` accepts `"strict"`, `"lax"`, `"none"`, `True`, `False`,
  or `None`. Empty/`None` cookie names are ignored, matching the legacy API.
- `batch_set(cookies, path="/", expires_at=None, max_age=None, domain=None,
  secure=None, same_site="strict")` — sets a mapping of cookies, one mount per
  entry.
- `delete(cookie, key="delete", *, path="/", domain=None, secure=None,
  same_site="strict")` — expires the cookie (`Expires` in 1970, `Max-Age=0`).
- `get_all(key="get_all")` — refreshes from `document.cookie` and returns a
  `dict` copy of all readable cookies.

Cookie semantics:

- Values are written with `document.cookie`: strings are stored raw,
  non-strings are JSON-serialised, and reads attempt `JSON.parse` first — the
  same value semantics as `universal-cookie` used by the legacy component.
- Cookie names are validated; path must start with `/`; `max_age` must be a
  non-negative number; `secure` must be a bool; invalid `same_site` fails
  validation.
- JavaScript cannot read **HttpOnly** cookies; this manager only sees
  `document.cookie`. Browser privacy settings that block cookies are silently
  ignored by the client bridge.
- Each `set`/`delete`/`get_all` call mounts a V2 bridge with the operation
  payload; the component state key is `cookies` and changes flow back through
  `state_callbacks={"cookies": None}`. Stateful helpers cache a snapshot per
  base mount key so values survive a rerun, while a changed browser cookie map
  replaces the snapshot.
- **Streamlit Community Cloud limitation:** the Cloud edge proxy strips
  incoming `Cookie` request headers before they reach your app, so browser
  cookies cannot be used for API authentication there (`Set-Cookie` does not
  fix the outbound strip). Use `CookieManager` for client-side preferences on
  self-hosted deployments, and use native OIDC `st.login()` plus JWT for API
  auth as described in [`fastapi-auth.md`](fastapi-auth.md).
- For theme/preference persistence, prefer `stx.setup(..., persist=True)` /
  `stx.theme_picker` / `stx.theme_toggle`, which use browser storage and cost
  zero reruns to switch.

## TabBar

```python
import streamlit as st
import stx

picked = stx.tab_bar(
    [
        stx.TabBarItemData(id=1, title="Overview", description="Key numbers"),
        stx.TabBarItemData(id=2, title="Details", description="Full table"),
    ],
    default=1,
    return_type=int,
    key="sections",
)
st.write(f"Selected id: {picked!r}")
```

- `stx.TabBarItemData(id, title, description="")` — frozen, ordered,
  hashable dataclass with `to_dict()`; `id` may be `int | float | str`.
- `stx.tab_bar(data, default=None, return_type=str, key=None, *,
  on_change=None, variant="line", label=None, width="stretch",
  height="content")` — accepts `TabBarItemData`, dicts with `id` (and optional
  `title`/`label`, `description`, `disabled`, `icon`) or objects with
  `to_dict()`. Returns the selected `id` converted with `return_type`
  (`str`, `int`, `float`); conversion failures return the raw value like the
  legacy package. An empty list returns `""`.
- Built on `stx.tabs`: item descriptions are rendered, arrow-key navigation and
  ARIA tab semantics come from the kit, and selecting a tab commits once (one
  rerun). `on_change` receives the converted id. Extra keyword arguments
  (`variant`, `label`, `width`, `height`) are additions beyond the legacy
  signature.

## StepperBar

```python
import streamlit as st
import stx

step = stx.stepper_bar(
    ["Account", "Plan", "Review"],
    default=0,
    lock_sequence=True,
    key="checkout_steps",
)
st.write(f"Step index: {step}")
```

- `stx.stepper_bar(steps, is_vertical=False, lock_sequence=True, default=0, *,
  key=None) -> int` — accepts a sequence of string labels (empty allowed with
  `default=0`) and returns the zero-based active index.
- Built on `stx.stepper` with `orientation="vertical"` when `is_vertical=True`
  and `linear=lock_sequence`. When `lock_sequence=True`, only the next step and
  already-reached earlier steps are clickable; `False` allows jumping to any
  enabled step.
- `default` must be an integer in range (`0` only for an empty sequence);
  booleans, strings and out-of-range values fail with `TypeError`/`ValueError`.
- For full control — step descriptions, icons, `disabled`, `on_change`,
  `clickable=False`, custom values — call `stx.stepper(...)` directly (see
  [`components.md`](components.md) and the wizard example in the cookbook).

## BouncingImage

```python
import streamlit as st
import stx

stx.bouncing_image(
    "assets/logo.png",          # local path, URL, or data URI
    animate=True,
    animation_time=1500,
    height=200,
    width=600,
    alt="Company logo",
    key="logo",
)
```

- `stx.bouncing_image(image_source, animate=True, animation_time=1500,
  height=200, width=600, *, alt=None, key=None)`.
- The legacy positional call shape still works (`image_source, animate,
  animation_time, height, width`); the trailing parameters are now optional
  with matching defaults.
- `image_source`: `http(s)://`, `data:` and `blob:` URLs pass through; a
  readable **local image file** is embedded as a base64 data URI by the Python
  wrapper so it renders without a media endpoint; a non-image local file raises
  `ValueError`. Empty sources raise `ValueError`.
- Renders a bounded `<img>` with explicit `width`/`height` and a CSS bounce
  animation whose duration is `animation_time` ms; the animation is disabled
  when `animate=False` and automatically respects
  `prefers-reduced-motion: reduce`. `alt` supplies accessible text for
  decorative images (empty when omitted).
- Decorative motion is optional: for a static image use native `st.image` or
  `stx.bouncing_image(src, animate=False)`.

## Migration checklist

1. Remove `extra-streamlit-components` from `requirements.txt` / your lockfile.
2. Install `streamlit-stx` (`pip install streamlit-stx`, never `pip install
   stx`). Pin `streamlit-stx>=1.3.0` if you rely on the parity exports.
3. Replace `import extra_streamlit_components as stx` with `import stx`.
4. Keep your component calls; remove any `key=` passed to `Router` if you want
   to silence its compatibility warning.
5. Review the caveats: `Router` is query-param-based (prefer
   `st.navigation`/`st.Page` for multipage); `CookieManager` reads only
   JS-visible cookies and is not for auth on Community Cloud;
   `BouncingImage` resumes its bounce on every rerun.
6. If you also use native `stx` components, check for renamed keys / explicit
   keys in loops (`key=` still identifies components).
7. Run `stx info` to confirm the install and check for package conflicts.
8. Run your Python tests (`AppTest`) and add browser tests for the ported
   interactive components — see [`testing.md`](testing.md). `Router`,
   `TabBar`, `StepperBar`, `CookieManager` and `BouncingImage` are all
   exercised in the repository's E2E extras scenario.
9. Verify the UI locally and, if deployed there, under `/~/+/` on Community
   Cloud.

## When to stay native

- **Router → `st.navigation` + `st.Page`** for real multipage apps and deep
  links (`app_pages/`, shared `st.session_state`).
- **CookieManager → theming preference helpers / OIDC / JWT:** theme storage
  via `stx.setup(theme=..., persist=True)` and `theme_picker`/`theme_toggle`;
  UI auth via native `st.login()`; API auth via FastAPI JWT (see
  [`fastapi-auth.md`](fastapi-auth.md)).
- **TabBar → `stx.tabs`** directly when you want themed variants and richer
  options; `tab_bar` is the drop-in adapter.
- **StepperBar → `stx.stepper`** directly when you want descriptions, icons,
  disabled steps or callbacks; `stepper_bar` is the drop-in adapter.
- **BouncingImage → `st.image`** for static images; keep `bouncing_image` only
  where the motion is intentional.

## Beyond Streamlit

This guide covers migrating between Streamlit component libraries, not
replacing Streamlit's UI layer. If a customer-facing UI later outgrows
Streamlit's session/websocket model, keep FastAPI + PyO3 Rust and port the
presentation layer incrementally to a standalone TypeScript SPA — see the
[maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa).
Patching Streamlit's own frontend shell with TypeScript is not supported.
