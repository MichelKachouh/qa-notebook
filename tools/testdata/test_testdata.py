import csv
import io
import json
import unittest

import testdata


class GenerateTests(unittest.TestCase):
    def test_every_kind_returns_the_requested_count(self):
        for kind in testdata.KINDS:
            with self.subTest(kind=kind):
                self.assertEqual(len(testdata.generate(kind, 7, seed=1)), 7)

    def test_same_seed_gives_the_same_output(self):
        for kind in testdata.KINDS:
            with self.subTest(kind=kind):
                self.assertEqual(testdata.generate(kind, 10, seed=42), testdata.generate(kind, 10, seed=42))

    def test_different_seeds_usually_differ(self):
        self.assertNotEqual(testdata.generate("name", 10, seed=1), testdata.generate("name", 10, seed=2))

    def test_zero_count_gives_an_empty_list(self):
        self.assertEqual(testdata.generate("email", 0, seed=1), [])

    def test_negative_count_is_refused_in_plain_words(self):
        with self.assertRaisesRegex(ValueError, "count"):
            testdata.generate("email", -1, seed=1)

    def test_unknown_kind_is_refused_and_lists_the_choices(self):
        with self.assertRaisesRegex(ValueError, "email"):
            testdata.generate("banana", 3, seed=1)

    def test_emails_look_like_emails(self):
        for value in testdata.generate("email", 20, seed=3):
            self.assertRegex(value, r"^[^@\s]+@[^@\s]+\.[a-z]{2,}$")

    def test_phone_numbers_have_digits(self):
        for value in testdata.generate("phone", 10, seed=3):
            self.assertGreaterEqual(sum(c.isdigit() for c in value), 7)

    def test_dates_are_real_calendar_dates(self):
        from datetime import date
        for value in testdata.generate("date", 20, seed=3):
            date.fromisoformat(value)

    def test_special_includes_emoji_accents_right_to_left_and_a_very_long_string(self):
        values = "".join(testdata.generate("special", 40, seed=5))
        self.assertTrue(any(ord(c) > 0x1F000 for c in values), "emoji")
        self.assertTrue(any(c in values for c in "éñüçø"), "accents")
        self.assertTrue(any("\u0590" <= c <= "\u06ff" for c in values), "right-to-left")
        self.assertTrue(any(len(v) >= 1000 for v in testdata.generate("special", 40, seed=5)), "very long")

    def test_empty_kind_gives_empty_and_space_only_values(self):
        values = testdata.generate("empty", 6, seed=1)
        self.assertIn("", values)
        self.assertTrue(any(v and not v.strip() for v in values))

    def test_numbers_include_the_boundaries(self):
        values = set(testdata.generate("number", 40, seed=1))
        for edge in ("0", "-1", "2147483647", "-2147483648"):
            self.assertIn(edge, values)

    def test_different_names_include_accents(self):
        names = "".join(testdata.generate("name", 60, seed=1))
        self.assertTrue(any(c in names for c in "éñüçøáíö"))


class FormatTests(unittest.TestCase):
    TRICKY = ['plain', 'has,comma', 'has "quotes"', "has\nnewline", "ünï"]

    def test_text_is_one_value_per_line(self):
        self.assertEqual(testdata.format_rows(["a", "b"], "text"), "a\nb\n")

    def test_csv_round_trips_commas_quotes_and_line_breaks(self):
        out = testdata.format_rows(self.TRICKY, "csv")
        rows = [r[0] for r in csv.reader(io.StringIO(out))][1:]
        self.assertEqual(rows, self.TRICKY)

    def test_json_round_trips(self):
        self.assertEqual(json.loads(testdata.format_rows(self.TRICKY, "json")), self.TRICKY)

    def test_unknown_format_is_refused(self):
        with self.assertRaisesRegex(ValueError, "format"):
            testdata.format_rows(["a"], "xml")


class CommandLineTests(unittest.TestCase):
    def run_cli(self, *args):
        out = io.StringIO()
        code = testdata.main(list(args), out=out)
        return code, out.getvalue()

    def test_basic_run_prints_values(self):
        code, out = self.run_cli("--kind", "email", "--count", "3", "--seed", "1")
        self.assertEqual(code, 0)
        self.assertEqual(len(out.strip().splitlines()), 3)

    def test_bad_count_gives_a_friendly_error_and_exit_code_2(self):
        code, out = self.run_cli("--kind", "email", "--count", "-4")
        self.assertEqual(code, 2)
        self.assertIn("count", out.lower())

    def test_emoji_and_accents_print_even_when_the_console_uses_an_old_encoding(self):
        raw = io.BytesIO()
        old_console = io.TextIOWrapper(raw, encoding="cp1252", newline="")
        code = testdata.main(["--kind", "special", "--count", "3", "--seed", "1"], out=old_console)
        old_console.flush()
        self.assertEqual(code, 0)
        self.assertIn("😀", raw.getvalue().decode("utf-8"))

    def test_no_arguments_start_the_menu_which_can_be_answered_from_input(self):
        out = io.StringIO()
        code = testdata.main([], out=out, ask=iter(["email", "2", "text"]).__next__)
        self.assertEqual(code, 0)
        self.assertIn("@", out.getvalue())


if __name__ == "__main__":
    unittest.main()
