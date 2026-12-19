import tempfile
import unittest
import zipfile
from pathlib import Path

import package_tools


class PackageToolsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.out = Path(tempfile.mkdtemp())
        cls.zips = package_tools.build(cls.out)

    def names(self, zip_name):
        with zipfile.ZipFile(self.out / zip_name) as z:
            return z.namelist()

    def test_makes_one_zip_per_tool(self):
        self.assertEqual(sorted(p.name for p in self.zips), ["qa-extension.zip", "qa-templates.zip", "qa-testdata.zip"])

    def test_extension_manifest_is_at_the_root_of_the_zip(self):
        names = self.names("qa-extension.zip")
        self.assertIn("manifest.json", names)
        self.assertIn("popup.html", names)
        self.assertIn("icons/icon-128.png", names)

    def test_extension_zip_has_no_tests_or_store_text(self):
        for name in self.names("qa-extension.zip"):
            self.assertNotIn(".test.", name)
            self.assertNotEqual(name, "STORE-LISTING.md")

    def test_testdata_zip_has_the_script_but_no_caches_or_tests(self):
        names = self.names("qa-testdata.zip")
        self.assertIn("testdata.py", names)
        self.assertIn("README.md", names)
        self.assertFalse([n for n in names if "__pycache__" in n or n.startswith("test_")])

    def test_templates_zip_has_both_csv_files_and_no_tests(self):
        names = self.names("qa-templates.zip")
        self.assertIn("test-case-sheet.csv", names)
        self.assertIn("release-checklist.csv", names)
        self.assertFalse([n for n in names if ".test." in n])

    def test_every_zip_has_a_readme_and_the_licence(self):
        for p in self.zips:
            names = self.names(p.name)
            self.assertIn("README.md", names)
            self.assertIn("LICENSE", names)


if __name__ == "__main__":
    unittest.main()
