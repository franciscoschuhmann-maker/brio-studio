#!/usr/bin/env python3
"""SessionStart helper: (re)generate the AST skeletons so AI navigation is always fresh.

Designed to run from a Claude Code SessionStart hook so a teammate gets a working,
up-to-date skeleton index with ZERO manual steps. Safe by design:

- Idempotent and fast (sub-second on this repo).
- Never fails the session: a missing toolchain just skips with a short note.
- Backend skeleton uses only the Python stdlib (`ast`), so it always works.
- Frontend skeleton needs Node + `frontend/node_modules/typescript` (installed by
  `npm install` inside `frontend/`); if absent it is skipped.

Run manually too:  python scripts/ensure_skeletons.py

Adaptado del sistema de StyleHub (bylauta/stylehub) para Guardia Ads.
"""

import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _run(cmd: list[str]) -> bool:
    try:
        subprocess.run(cmd, cwd=ROOT, check=True, capture_output=True, text=True)
        return True
    except (OSError, subprocess.CalledProcessError):
        return False


def _status(ran_ok: bool, output_name: str) -> str:
    """OK solo si el generador escribio el archivo; si no, distingue skip de fallo."""
    if not ran_ok:
        return "FAILED"
    path = os.path.join(ROOT, ".atl", "vault", "skeletons", output_name)
    return "OK" if os.path.isfile(path) else "skipped (no sources found)"


def main() -> int:
    notes = []

    # Backend — pure stdlib, always available.
    ok = _run([sys.executable, os.path.join(ROOT, "scripts", "gen_skeleton_backend.py")])
    notes.append("backend skeleton " + _status(ok, "backend_skeleton.md"))

    # Frontend — needs Node + typescript instalado (desde `npm install`). Buscamos
    # en los layouts habituales: monorepo (frontend/) o proyecto en la raíz.
    node = shutil.which("node")
    has_ts = any(
        os.path.isdir(os.path.join(ROOT, *parts, "node_modules", "typescript"))
        for parts in ((), ("frontend",), ("client",), ("web",))
    )
    if node and has_ts:
        ok = _run([node, os.path.join(ROOT, "scripts", "gen_skeleton_frontend.mjs")])
        notes.append("frontend skeleton " + _status(ok, "frontend_skeleton.md"))
    else:
        notes.append("frontend skeleton skipped (no node/typescript - run `npm install`)")

    # Status to stderr only: a Claude Code SessionStart hook injects stdout into the
    # model context, so the happy path must leave stdout empty.
    print("[skeletons] " + " | ".join(notes), file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
