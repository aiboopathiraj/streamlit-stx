"""Shared pytest configuration for streamlit-stx tests."""

from __future__ import annotations

import logging

import pytest


def pytest_configure(config: pytest.Config) -> None:
    pass


@pytest.fixture(scope="session", autouse=True)
def _quiet_streamlit_bare_mode() -> None:
    # Importing streamlit configures its loggers, so silence the bare-mode
    # warnings only after the import (the wrappers are exercised in "bare
    # mode" outside a Streamlit script run for fast validation tests).
    import streamlit  # noqa: F401

    for name in (
        "streamlit.runtime.scriptrunner_utils.script_run_context",
        "streamlit.runtime.state.session_state_proxy",
    ):
        logging.getLogger(name).setLevel(logging.ERROR)


@pytest.fixture()
def streamlit_module():
    import streamlit as st

    return st


def bidi_elements(at):
    """Return the raw BidiComponent protos rendered by an ``AppTest`` run."""
    out = []
    for node in at._tree:
        proto = getattr(node, "proto", None)
        if proto is not None and hasattr(proto, "component_name"):
            out.append(proto)
    return out


def bidi_payloads(at, component_name: str | None = None):
    """Return decoded JSON payloads for rendered V2 components."""
    import json

    payloads = []
    for proto in bidi_elements(at):
        if component_name is not None and proto.component_name != component_name:
            continue
        payloads.append(json.loads(proto.json) if proto.json else None)
    return payloads
