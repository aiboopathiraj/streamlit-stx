"""Compatibility shim so Streamlit's manifest scanner can locate streamlit-stx.

Streamlit Components V2 discovers installed component manifests by deriving an
importable module name from the *distribution* name (``streamlit-stx`` ->
``streamlit_stx``). This package's public import namespace is ``stx``, so this
tiny module exists to make that lookup succeed. It also lets ``import
streamlit_stx`` work as an alias for ``import stx``.

You should normally ``import stx`` instead.
"""

from stx import *  # noqa: F401,F403
from stx import __all__, __version__  # noqa: F401
from stx.cli import main  # noqa: F401,E402
