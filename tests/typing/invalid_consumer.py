"""Type-check fixture: invalid public API calls must be rejected by mypy.

This file is intentionally full of type errors; `tests/test_typing.py` asserts
that mypy reports them. It is never imported at runtime.
"""

from __future__ import annotations

import stx

stx.setup(theme=123)
stx.setup(not_a_real_option=True)
stx.button(123)
stx.stepper_bar(["One"], default="0")
stx.Router({"/": lambda: None}, bogus="unexpected")
stx.CookieManager().set(123, "value")
stx.bouncing_image("banner.png", animate="yes")
stx.tab_bar(123)
