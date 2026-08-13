#!/usr/bin/env python3
"""Generate the backend AST skeleton (FastAPI / Python).

Walks `backend/app`, extracts public signatures (functions, classes + methods,
decorators, module-level router/config assignments) with a `Lx-Ly` source line
anchor per symbol, and writes a single grep-first index to
`.atl/vault/skeletons/backend_skeleton.md`.

Run from the repo root:  python scripts/gen_skeleton_backend.py

The skeleton is the index agents grep instead of reading whole files. Each
anchor lets an agent Read ONLY that symbol's line range. Never edit the output
by hand — regenerate it.

Adaptado del sistema de StyleHub (bylauta/stylehub).

La raíz del backend se autodetecta (ver BACKEND_ROOT_CANDIDATES) para que el
mismo script sirva en cualquier layout. Si no hay ninguna, no genera nada y sale
con codigo 0: un proyecto sin backend no es un error.
"""

import ast
import datetime
import os
import sys

BACKEND_ROOT_CANDIDATES = ("backend/app", "backend", "app", "api", "server", "src")
OUTPUT_FILE = ".atl/vault/skeletons/backend_skeleton.md"


def detect_backend_root():
    """Primera raiz candidata que exista y contenga al menos un .py."""
    for candidate in BACKEND_ROOT_CANDIDATES:
        if not os.path.isdir(candidate):
            continue
        for root, dirs, files in os.walk(candidate):
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIR_NAMES]
            if any(f.endswith(".py") for f in files):
                return candidate
    return None

EXCLUDE_DIR_NAMES = {"__pycache__", ".venv", ".pytest_cache", "node_modules"}
EXCLUDE_PATH_PARTS = {"migrations/versions", "tests"}


def should_exclude(rel_path: str) -> bool:
    name = os.path.basename(rel_path)
    if name.startswith("test_") or name.endswith("_test.py"):
        return True
    return any(part in rel_path for part in EXCLUDE_PATH_PARTS)


def _clean(text: str, limit: int) -> str:
    text = " ".join(text.split())
    return text if len(text) <= limit else text[: limit - 3] + "..."


def _anchor(node: ast.AST) -> str:
    start = node.lineno
    decorators = getattr(node, "decorator_list", None)
    if decorators:
        start = min([start] + [d.lineno for d in decorators])
    end = getattr(node, "end_lineno", node.lineno)
    return f" L{start}-{end}"


def _decorators(node: ast.AST) -> list[str]:
    out = []
    for dec in getattr(node, "decorator_list", []):
        try:
            out.append("@" + _clean(ast.unparse(dec), 80))
        except Exception:
            pass
    return out


def _func_sig(node: ast.AST) -> str:
    prefix = "async def" if isinstance(node, ast.AsyncFunctionDef) else "def"
    try:
        args = _clean(ast.unparse(node.args), 130)
    except Exception:
        args = ", ".join(a.arg for a in node.args.args)
    ret = ""
    if getattr(node, "returns", None) is not None:
        try:
            ret = f" -> {_clean(ast.unparse(node.returns), 60)}"
        except Exception:
            ret = ""
    return f"{prefix} {node.name}({args}){ret}"


def _class_header(node: ast.ClassDef) -> str:
    parts = []
    for base in node.bases:
        try:
            parts.append(ast.unparse(base))
        except Exception:
            pass
    for kw in node.keywords:
        try:
            parts.append(f"{kw.arg}={ast.unparse(kw.value)}")
        except Exception:
            pass
    bases = f"({_clean(', '.join(parts), 80)})" if parts else ""
    return f"class {node.name}{bases}:"


def process_file(path: str, rel: str) -> list[str]:
    try:
        with open(path, "r", encoding="utf-8") as f:
            src = f.read()
        tree = ast.parse(src)
    except (OSError, SyntaxError) as exc:
        print(f"WARNING: skipping {rel} ({exc})")
        return []

    total = src.count("\n") + 1
    out = [f"## {rel} ({total} líneas)", "```python"]
    has_content = False

    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            out.extend(_decorators(node))
            out.append(_func_sig(node) + _anchor(node))
            has_content = True
        elif isinstance(node, ast.ClassDef):
            out.extend(_decorators(node))
            out.append(_class_header(node) + _anchor(node))
            for member in node.body:
                if isinstance(member, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    if member.name.startswith("_") and member.name != "__init__":
                        continue
                    out.extend("  " + d for d in _decorators(member))
                    out.append("  " + _func_sig(member) + _anchor(member))
            has_content = True
        elif isinstance(node, ast.Assign) and isinstance(node.value, ast.Call):
            targets = [t.id for t in node.targets if isinstance(t, ast.Name)]
            if not targets:
                continue
            try:
                value = _clean(ast.unparse(node.value), 80)
            except Exception:
                continue
            out.append(f"{targets[0]} = {value}" + _anchor(node))
            has_content = True

    out.append("```\n")
    return out if has_content else []


def main() -> None:
    backend_root = detect_backend_root()
    if backend_root is None:
        print(
            "No backend root found (looked in: "
            + ", ".join(BACKEND_ROOT_CANDIDATES)
            + ") - skipping backend skeleton.",
            file=sys.stderr,
        )
        return

    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)

    header = [
        f"# Backend Skeleton (Python — root: `{backend_root}`)",
        "> Auto-generated by `scripts/gen_skeleton_backend.py` — DO NOT EDIT MANUALLY",
        f"> Last generated: {datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}",
        "> ⚠️ AGENTS — GREP-FIRST: never read this file in full (read tools truncate at "
        "~2.000 lines and a full read injects 40-75k tokens that stick to the history). "
        "Query it with bounded grep: a symbol with -C 10, or a '## path' header with -A 40. "
        "Every symbol carries its SOURCE line range (Lx-Ly, e.g. L72-98): use it to Read "
        "with offset/limit instead of reading the whole file.",
        "",
    ]

    body: list[str] = []
    processed = 0
    for root, dirs, files in os.walk(backend_root):
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIR_NAMES]
        for name in sorted(files):
            if not name.endswith(".py"):
                continue
            path = os.path.join(root, name)
            rel = path.replace(os.sep, "/")
            if should_exclude(rel):
                continue
            lines = process_file(path, rel)
            if lines:
                body.extend(lines)
                processed += 1

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        f.write("\n".join(header + body))

    print(f"Generated {OUTPUT_FILE} ({processed} files processed)")


if __name__ == "__main__":
    main()
