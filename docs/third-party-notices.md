# Third-party notices

The canonical third-party notices for `streamlit-stx` live at the repository
root: [`../THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md).

It lists every third-party project compiled into the prebuilt frontend assets
(React, Radix UI, TanStack Table, Lucide, Tailwind CSS, DaisyUI, cva, clsx,
tailwind-merge), the build-time vendored PyDataUI palette definitions, the
Python runtime dependencies (Streamlit, Starlette, optional FastAPI), and the
development/test-only tooling, with versions and licenses.

The project itself is MIT-licensed; see [`../LICENSE`](../LICENSE).

If you reuse or adapt frontend component source (for example when extracting
React internals into a shared package for a standalone TypeScript SPA — see the
[maximum-reuse migration path](product-scale-fastapi.md#maximum-reuse-migration-mvp-to-typescript-spa)),
keep the applicable third-party notices and license texts in your distribution.
