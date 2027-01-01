"""Typed payloads for the stable ``streamlit-stx`` public data structures.

``streamlit-stx`` ships :file:`py.typed`, so type checkers (mypy, pyright)
consume the inline annotations throughout the package. The ``TypedDict`` and
``Literal`` definitions here give names to the JSON-shaped dictionaries
returned by the health, theme and setup helpers.

Import them from ``stx.types``::

    from stx.types import HealthPayload, SetupResult, ThemeRecord

These names are intentionally not added to ``stx.__all__``; the top-level
export count stays unchanged.
"""

from __future__ import annotations

from typing import Literal, TypedDict

__all__ = [
    "HealthPayload",
    "SetupResult",
    "SetupState",
    "ThemeMode",
    "ThemePreview",
    "ThemeRecord",
    "ThemeSource",
    "ThemeSummary",
]

ThemeSource = Literal["daisyui", "curated"]
ThemeMode = Literal["light", "dark"]


class ThemePreview(TypedDict):
    """Five representative colours shown in theme pickers and docs."""

    bg: str
    card: str
    primary: str
    accent: str
    fg: str


class ThemeSummary(TypedDict):
    """Lightweight theme record returned by :func:`stx.list_themes`."""

    name: str
    label: str
    category: str
    source: ThemeSource
    mode: ThemeMode
    description: str
    preview: ThemePreview


class ThemeRecord(ThemeSummary):
    """Complete theme definition returned by :func:`stx.get_theme`."""

    radius: str
    font_body: str
    font_heading: str
    heading_tracking: str
    daisy: dict[str, str]
    tokens: dict[str, str]


class SetupState(TypedDict):
    """Setup configuration persisted in Streamlit session state."""

    theme: str | None
    persist: bool
    storage_key: str


class SetupResult(SetupState):
    """Value returned by :func:`stx.setup`."""

    force: bool
    effective_default: str


class HealthPayload(TypedDict):
    """JSON body served by ``GET /healthz`` (:func:`stx.health_payload`)."""

    status: Literal["ok"]
    service: Literal["streamlit-stx"]
    version: str
    streamlit: str
    uptime_seconds: float
