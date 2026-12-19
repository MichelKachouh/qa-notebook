# Test data generator

Makes realistic and awkward test values on your own computer: names with accents, emails, phone numbers, dates, long text, special characters, numbers at the edges, and empty values. No network, no install except Python 3.

## How to use
**If you prefer to double-click:** open `testdata.py` (on Windows it opens in a console window with Python installed). Answer three questions: what kind, how many, and which format. Press Enter to accept the value in brackets.

**From a terminal:**
```
python testdata.py --kind email --count 20
python testdata.py --kind special --count 15 --format json
python testdata.py --kind name --count 5 --seed 42
```

## Options
- `--kind`: name, email, phone, date, text, special, number, or empty.
- `--count`: how many values (default 10).
- `--format`: text (one per line), csv, or json.
- `--seed`: any number. The same seed gives the same data every time, so you can write it in a bug report and a colleague gets exactly what you had.

## What the kinds are for
- **special:** emoji, accents, right-to-left text, HTML, a SQL-looking string, spaces around text, and a 1000-character string.
- **number:** zero, minus one, the 32-bit limits and a very large number first, then random numbers.
- **date:** a leap day, the Unix start, the year 2038 limit, and the year 9999 first, then random dates.
- **empty:** empty, spaces only, tab, new line, "null" and "undefined".

Emails use the reserved example.com, example.org and example.net domains, so nothing can reach a real person.

## Run the tests
```
python -m unittest discover -s tools/testdata
```
Free to use and change (MIT licence). Nothing here sends data anywhere.
