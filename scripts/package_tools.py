#!/usr/bin/env python3
"""Zips each tool in tools/ into its own file for the GitHub Release.

Usage: python3 scripts/package_tools.py [output-folder]

Each zip has the tool's files at its root (the extension's manifest.json must be
there) plus the licence. Tests, caches and store-only text are left out.
"""
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLS = {"templates": "qa-templates.zip", "testdata": "qa-testdata.zip", "extension": "qa-extension.zip"}
SKIP_NAMES = {"STORE-LISTING.md"}


def _wanted(path: Path) -> bool:
    parts = path.parts
    name = path.name
    if "__pycache__" in parts or name in SKIP_NAMES:
        return False
    return ".test." not in name and not name.startswith("test_") and not name.endswith(".pyc")


def build(out_dir) -> list:
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    made = []
    for folder, zip_name in TOOLS.items():
        source = ROOT / "tools" / folder
        target = out_dir / zip_name
        with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as archive:
            for path in sorted(source.rglob("*")):
                relative = path.relative_to(source)
                if path.is_file() and _wanted(relative):
                    archive.write(path, relative.as_posix())
            archive.write(ROOT / "LICENSE", "LICENSE")
        made.append(target)
    return made


if __name__ == "__main__":
    for zip_path in build(sys.argv[1] if len(sys.argv) > 1 else "dist-tools"):
        print(zip_path)
