import pathlib, sys, unittest
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "scripts"))
from update import merge
R = lambda no, n=(1, 2, 3, 4, 5, 6), s=1: [no, "2026-01-01", list(n), s]

class T(unittest.TestCase):
    def test_adds_agreed(self):
        self.assertEqual(merge([R(1)], {2: R(2), 3: R(3)}, {2: R(2)}), [R(2)])
    def test_waits_for_second_source(self):
        self.assertEqual(merge([R(1)], {2: R(2)}, {1: R(1)}), [])
    def test_rejects_disagreement(self):
        with self.assertRaises(ValueError): merge([R(1)], {2: R(2)}, {2: R(2, s=5)})
    def test_rejects_conflict_with_history(self):
        with self.assertRaises(ValueError): merge([R(1)], {1: R(1, s=3)}, {})

unittest.main()
