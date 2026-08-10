#!/usr/bin/env python3
"""
Unit tests for the Cryptographically Secure Password Engine.
Checks:
1. Minimum length enforcement (>= 8)
2. Character set inclusion guarantees
3. Ambiguous character filter
4. Entropy calculation accuracy
5. Error handling for insufficient category selection
"""

import math
import unittest
from password_generator import PasswordEngine, AMBIGUOUS_CHARS


class TestPasswordEngine(unittest.TestCase):

    def test_minimum_length(self):
        pwd, err, pool_size = PasswordEngine.generate_password(
            length=6,
            use_upper=True,
            use_lower=True,
            use_digits=True,
            use_symbols=True,
            exclude_ambiguous=False,
        )
        self.assertIsNone(pwd)
        self.assertIn("at least 8", err)

    def test_insufficient_character_types(self):
        pwd, err, pool_size = PasswordEngine.generate_password(
            length=16,
            use_upper=True,
            use_lower=False,
            use_digits=False,
            use_symbols=False,
            exclude_ambiguous=False,
        )
        self.assertIsNone(pwd)
        self.assertIn("At least 2 character types", err)

    def test_security_guarantee_inclusion(self):
        # Generate 50 passwords and verify every one has at least 1 upper, lower, digit, symbol
        for _ in range(50):
            pwd, err, pool_size = PasswordEngine.generate_password(
                length=16,
                use_upper=True,
                use_lower=True,
                use_digits=True,
                use_symbols=True,
                exclude_ambiguous=False,
            )
            self.assertIsNotNone(pwd)
            self.assertIsNone(err)

            has_upper = any(c.isupper() for c in pwd)
            has_lower = any(c.islower() for c in pwd)
            has_digit = any(c.isdigit() for c in pwd)
            has_symbol = any(c in "!@#$%^&*()_+-=[]{}|;:,.<>?" for c in pwd)

            self.assertTrue(has_upper, "Password missing uppercase")
            self.assertTrue(has_lower, "Password missing lowercase")
            self.assertTrue(has_digit, "Password missing digit")
            self.assertTrue(has_symbol, "Password missing symbol")

    def test_exclude_ambiguous_characters(self):
        for _ in range(50):
            pwd, err, pool_size = PasswordEngine.generate_password(
                length=20,
                use_upper=True,
                use_lower=True,
                use_digits=True,
                use_symbols=True,
                exclude_ambiguous=True,
            )
            self.assertIsNotNone(pwd)
            for char in pwd:
                self.assertNotIn(
                    char,
                    AMBIGUOUS_CHARS,
                    f"Ambiguous character '{char}' found in password",
                )

    def test_entropy_calculation(self):
        # E = L * log2(pool_size)
        entropy = PasswordEngine.calculate_entropy(16, 64)
        expected = 16 * math.log2(64)  # 16 * 6 = 96
        self.assertAlmostEqual(entropy, expected, places=4)


if __name__ == "__main__":
    unittest.main()
