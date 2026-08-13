#!/usr/bin/env python3
"""PreToolUse hook: block full reads of the AST skeletons (GREP-FIRST).

The skeletons exceed the default Read limit (2.000 lines) and a "full" read both
truncates silently AND injects 40-75k tokens that stick to the history. The
official access path is bounded grep, or a small ranged read. This hook also
blocks unranged reads of any source file over SOURCE_MAX_LINES, since the
skeleton already resolves those (each symbol carries its Lx-Ly range).

Reads JSON from stdin and exits 2 (with feedback on stderr) to block.

Adaptado del sistema de StyleHub (bylauta/stylehub).

FAIL-OPEN: el bloqueo de fuentes grandes solo se aplica si YA existe un skeleton
generado con contenido. Sin skeleton no hay ruta alternativa, y bloquear la
lectura dejaría al agente sin forma de ver el archivo.
"""

import json
import os
import sys

MAX_LINES = 200
SKELETON_DIR = "/.atl/vault/skeletons/"

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SKELETON_ABS_DIR = os.path.join(REPO_ROOT, ".atl", "vault", "skeletons")

SOURCE_MAX_LINES = 400
SOURCE_EXTENSIONS = (".py", ".ts", ".tsx", ".js", ".jsx", ".go", ".dart")

READ_HINTS = ("read", "view", "open", "cat")
SEARCH_HINTS = ("grep", "search", "find")

LIMIT_KEYS = {"limit", "line_limit", "max_lines", "maxlines"}
START_KEYS = {"offset", "start_line", "startline", "start"}
END_KEYS = {"end_line", "endline", "end"}


def is_read_tool(name) -> bool:
    n = str(name or "").lower()
    if any(h in n for h in SEARCH_HINTS):
        return False
    return any(h in n for h in READ_HINTS)


def as_number(value):
    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return value
    return None


def is_bounded(tool_input: dict, max_lines: int = MAX_LINES) -> bool:
    """True if the call declares a read range <= max_lines."""
    lowered = {str(k).lower(): v for k, v in tool_input.items()}
    for key in LIMIT_KEYS:
        limit = as_number(lowered.get(key))
        if limit is not None:
            return limit <= max_lines
    end = next(
        (as_number(lowered[k]) for k in END_KEYS if as_number(lowered.get(k)) is not None),
        None,
    )
    if end is not None:
        start = next(
            (as_number(lowered[k]) for k in START_KEYS if as_number(lowered.get(k)) is not None),
            0,
        )
        return (end - start) <= max_lines
    return False


def source_file_too_big(tool_input: dict):
    """Return (path, line_count) for a source file > SOURCE_MAX_LINES read without
    a range, else None. Never raises: on any doubt it does not block."""
    for v in tool_input.values():
        if not isinstance(v, str):
            continue
        path = v.replace("\\", "/")
        if not path.endswith(SOURCE_EXTENSIONS):
            continue
        try:
            if not os.path.isfile(v):
                continue
            with open(v, "r", encoding="utf-8", errors="ignore") as f:
                count = sum(1 for _ in f)
        except OSError:
            continue
        if count > SOURCE_MAX_LINES:
            return path, count
    return None


def skeletons_available() -> bool:
    """True si hay al menos un *_skeleton.md generado y no vacío."""
    try:
        names = os.listdir(SKELETON_ABS_DIR)
    except OSError:
        return False
    for name in names:
        if not name.endswith("_skeleton.md"):
            continue
        try:
            # Solo el header son ~6 líneas; pedimos algo de cuerpo real.
            if os.path.getsize(os.path.join(SKELETON_ABS_DIR, name)) > 1024:
                return True
        except OSError:
            continue
    return False


def main() -> int:
    try:
        payload = json.load(sys.stdin)
    except (json.JSONDecodeError, ValueError):
        return 0
    if not isinstance(payload, dict):
        return 0

    tool_name = payload.get("tool_name") or payload.get("tool") or payload.get("name")
    if not is_read_tool(tool_name):
        return 0

    tool_input = (
        payload.get("tool_input")
        or payload.get("input")
        or payload.get("params")
        or payload.get("arguments")
        or {}
    )
    if not isinstance(tool_input, dict):
        return 0

    touches_skeleton = any(
        isinstance(v, str)
        and SKELETON_DIR in ("/" + v.replace("\\", "/"))
        and v.replace("\\", "/").endswith("_skeleton.md")
        for v in tool_input.values()
    )
    if not touches_skeleton:
        if not skeletons_available():
            return 0  # fail-open: sin skeleton no hay ruta alternativa que ofrecer
        big = source_file_too_big(tool_input)
        if big is not None and not is_bounded(tool_input, SOURCE_MAX_LINES):
            path, count = big
            sys.stderr.write(
                f"BLOCKED by GREP-FIRST: {path} has {count} lines "
                f"(> {SOURCE_MAX_LINES}); reading it whole burns tokens the skeleton already resolves.\n"
                "Correct flow:\n"
                "  1. Grep the '## path/to/file' header in the skeleton with -A 40: every symbol\n"
                "     carries its source range (Lx-Ly).\n"
                "  2. Read with offset=Lx and limit=(Ly-Lx+1) to read ONLY that symbol.\n"
                "  3. Need more than one symbol? Several bounded reads beat one full read.\n"
            )
            return 2
        return 0

    if is_bounded(tool_input):
        return 0

    sys.stderr.write(
        "BLOCKED by GREP-FIRST: do not read a skeleton in full (read tools truncate at "
        "~2.000 lines and this file exceeds that; it also injects ~40-75k permanent tokens "
        "into the history).\n"
        "Correct flow:\n"
        "  1. Specific symbol: grep the skeleton with context -C 10.\n"
        "     The pattern is regex: escape literal ( ) * .\n"
        "     Python: 'def run_audit' | 'class Finding'. "
        "TS/React: 'function AuthProvider' | 'const api' | 'interface Finding'.\n"
        "  2. Whole-file picture: grep the '## path/to/file' header with -A 40.\n"
        f"  3. Ranged read: offset/start + limit/end (<= {MAX_LINES} lines).\n"
    )
    return 2


if __name__ == "__main__":
    sys.exit(main())
