#!/usr/bin/env python3
"""Test data generator for QA engineers.

Makes realistic and awkward values for testing forms and APIs: names with
accents, emails, phone numbers, dates, long text, special characters, numbers
at the edges, and empty values. Everything is made on your computer from the
word lists below. No network, no install: Python 3 only.

Examples:
    python testdata.py --kind email --count 20
    python testdata.py --kind special --count 15 --format json
    python testdata.py --kind name --count 5 --seed 42     (same output every time)
    python testdata.py                                      (asks you what you want)
"""
import argparse
import csv
import io
import json
import random
import sys
import unicodedata
from datetime import date, timedelta

KINDS = ("name", "email", "phone", "date", "text", "special", "number", "empty")
FORMATS = ("text", "csv", "json")

FIRST_NAMES = [
    "Amélie", "José", "Zoë", "Søren", "Núria", "Björn", "Chloé", "Mohammed", "Layla", "Hiroshi",
    "Olu", "Ana", "Tariq", "Noémie", "Íñigo", "Märta", "Çağla", "Sven", "Priya", "Jamal",
]
LAST_NAMES = [
    "García", "Müller", "Nguyen", "O'Brien", "Haddad", "Sørensen", "Khan", "Dubois", "Åkesson", "Okafor",
    "Silva", "Kowalski", "Bergström", "Rossi", "Tanaka", "Çelik", "Fernández", "Lindqvist", "Cohen", "Moreau",
]
DOMAINS = ("example.com", "example.org", "example.net")
WORDS = (
    "order table bill coffee receipt total price item note guest seat menu tax tip card cash refund "
    "report staff shift kitchen drink dessert update save open close print email login search"
).split()
SPECIAL = [
    "😀 emoji 🚀 inside text",
    "café résumé naïve",
    "Ünïcödé ñandú çø",
    "مرحبا بالعالم",
    "שלום עולם",
    "<b>bold</b> & <script>alert(1)</script>",
    "'; DROP TABLE users; --",
    "   leading and trailing spaces   ",
    "tab\there and\nnew line",
    "100% \\ backslash / slash",
    "null",
    "O'Brien \"quoted\"",
    "x" * 1000,
    "0" * 40,
]
NUMBER_EDGES = ["0", "-1", "1", "2147483647", "-2147483648", "9007199254740991", "0.1", "-0.0", "99999999999999999999"]
DATE_EDGES = ["2024-02-29", "1970-01-01", "2038-01-19", "9999-12-31", "2000-01-01"]
EMPTY_VALUES = ["", " ", "   ", "\t", "\n", "null", "undefined", "N/A"]


def _ascii(text: str) -> str:
    """Lower-case letters only, with accents removed (for email addresses)."""
    plain = unicodedata.normalize("NFKD", text.replace("ø", "o").replace("Å", "A").replace("ı", "i"))
    return "".join(c for c in plain if c.isascii() and c.isalpha()).lower()


def generate(kind: str, count: int, seed=None) -> list:
    """Return `count` test values of one kind. The same seed gives the same values."""
    if kind not in KINDS:
        raise ValueError(f"Unknown kind '{kind}'. Choose one of: {', '.join(KINDS)}.")
    if count < 0:
        raise ValueError("The count must be 0 or more.")
    rng = random.Random(seed)
    out = []
    for i in range(count):
        if kind == "name":
            out.append(f"{rng.choice(FIRST_NAMES)} {rng.choice(LAST_NAMES)}")
        elif kind == "email":
            local = f"{_ascii(rng.choice(FIRST_NAMES))}.{_ascii(rng.choice(LAST_NAMES))}{rng.randint(1, 99)}"
            out.append(f"{local}@{rng.choice(DOMAINS)}")
        elif kind == "phone":
            out.append(f"+{rng.choice([1, 33, 44, 49, 961])} {rng.randint(100, 999)} {rng.randint(1000000, 9999999)}")
        elif kind == "date":
            if i < len(DATE_EDGES):
                out.append(DATE_EDGES[i])
            else:
                out.append((date(1990, 1, 1) + timedelta(days=rng.randint(0, 16000))).isoformat())
        elif kind == "text":
            out.append(" ".join(rng.choice(WORDS) for _ in range(rng.randint(5, 14))).capitalize() + ".")
        elif kind == "special":
            out.append(SPECIAL[i % len(SPECIAL)])
        elif kind == "number":
            out.append(NUMBER_EDGES[i] if i < len(NUMBER_EDGES) else str(rng.randint(-100000, 100000)))
        elif kind == "empty":
            out.append(EMPTY_VALUES[i % len(EMPTY_VALUES)])
    return out


def format_rows(rows: list, fmt: str) -> str:
    """Turn values into text, CSV (one column called value), or JSON."""
    if fmt not in FORMATS:
        raise ValueError(f"Unknown format '{fmt}'. Choose one of: {', '.join(FORMATS)}.")
    if fmt == "text":
        return "".join(f"{row}\n" for row in rows)
    if fmt == "csv":
        buffer = io.StringIO()
        writer = csv.writer(buffer, lineterminator="\n")
        writer.writerow(["value"])
        for row in rows:
            writer.writerow([row])
        return buffer.getvalue()
    return json.dumps(rows, ensure_ascii=False, indent=2) + "\n"


def _menu(out, ask) -> list:
    print("Test data generator. Press Enter to accept the value in brackets.\n", file=out)
    print(f"Kinds: {', '.join(KINDS)}", file=out)
    print("What kind of data do you want? [email] ", file=out, end="")
    kind = ask().strip() or "email"
    print("How many? [10] ", file=out, end="")
    count = ask().strip() or "10"
    print(f"Format ({', '.join(FORMATS)})? [text] ", file=out, end="")
    fmt = ask().strip() or "text"
    return ["--kind", kind, "--count", count, "--format", fmt]


def main(argv=None, out=None, ask=input, pause=False) -> int:
    out = out or sys.stdout
    if hasattr(out, "reconfigure"):
        # Old Windows consoles use an encoding that cannot show emoji or accents.
        out.reconfigure(encoding="utf-8", errors="replace")
    argv = list(sys.argv[1:] if argv is None else argv)
    menu_mode = not argv
    try:
        if menu_mode:
            argv = _menu(out, ask)
        parser = argparse.ArgumentParser(description="Make test data for QA work.")
        parser.add_argument("--kind", default="email", help=f"one of: {', '.join(KINDS)}")
        parser.add_argument("--count", type=int, default=10)
        parser.add_argument("--format", default="text", help=f"one of: {', '.join(FORMATS)}")
        parser.add_argument("--seed", type=int, default=None, help="use the same number to get the same data again")
        args = parser.parse_args(argv)
        rows = generate(args.kind, args.count, args.seed)
        print(format_rows(rows, args.format), file=out, end="")
        code = 0
    except ValueError as error:
        print(f"Problem: {error}", file=out)
        code = 2
    except SystemExit as error:
        code = 2 if error.code else 0
    if menu_mode and pause:
        print("\nPress Enter to close.", file=out)
        ask()
    return code


if __name__ == "__main__":
    sys.exit(main(pause=True))
