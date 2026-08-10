#!/usr/bin/env python3
"""
Cryptographically Secure Password Generator Application
=========================================================
Built with Python 3, CustomTkinter, and the standard 'secrets' module.

Features:
- Cryptographically secure random selection using Python's 'secrets' module
- CustomTkinter modern dark-mode GUI
- Strict length control (Minimum 8 characters)
- Guaranteed inclusion of at least 1 character from every selected type
- Ambiguous character filtering ('0', 'O', 'l', '1', 'I', etc.)
- Dynamic entropy-based password strength indicator
- Clipboard auto-copy & manual copy integration
- In-memory session history (last 5 passwords)
- Decoupled architecture (Headless-safe CLI/API engine + CustomTkinter GUI)
- PEP 8 compliant, robust, and edge-case safe

Author: Premium Python GUI Developer
"""

import math
import secrets
import string
import time
from typing import List, Tuple, Dict, Optional, Set

# Optional GUI imports for headless environment safety
try:
    import tkinter as tk
    import customtkinter as ctk
    HAS_TKINTER = True
except ImportError:
    HAS_TKINTER = False
    tk = None
    ctk = None

# Try importing pyperclip for clipboard integration; fallback to tkinter if unavailable
try:
    import pyperclip
    HAS_PYPERCLIP = True
except ImportError:
    HAS_PYPERCLIP = False

# Constants
MIN_LENGTH = 8
MAX_LENGTH = 128
DEFAULT_LENGTH = 16
HISTORY_LIMIT = 5

AMBIGUOUS_CHARS: Set[str] = set("0Ol1I|`'\"")
SYMBOLS_SET: str = "!@#$%^&*()_+-=[]{}|;:,.<>?"


class PasswordEngine:
    """Core cryptographic password generation logic using the 'secrets' module."""

    @staticmethod
    def get_character_pools(
        use_upper: bool,
        use_lower: bool,
        use_digits: bool,
        use_symbols: bool,
        exclude_ambiguous: bool,
    ) -> Dict[str, str]:
        """Returns active character pools based on user selection."""
        pools = {}

        if use_upper:
            chars = string.ascii_uppercase
            if exclude_ambiguous:
                chars = "".join(c for c in chars if c not in AMBIGUOUS_CHARS)
            pools["uppercase"] = chars

        if use_lower:
            chars = string.ascii_lowercase
            if exclude_ambiguous:
                chars = "".join(c for c in chars if c not in AMBIGUOUS_CHARS)
            pools["lowercase"] = chars

        if use_digits:
            chars = string.digits
            if exclude_ambiguous:
                chars = "".join(c for c in chars if c not in AMBIGUOUS_CHARS)
            pools["digits"] = chars

        if use_symbols:
            chars = SYMBOLS_SET
            if exclude_ambiguous:
                chars = "".join(c for c in chars if c not in AMBIGUOUS_CHARS)
            pools["symbols"] = chars

        return pools

    @classmethod
    def generate_password(
        cls,
        length: int,
        use_upper: bool,
        use_lower: bool,
        use_digits: bool,
        use_symbols: bool,
        exclude_ambiguous: bool,
    ) -> Tuple[Optional[str], Optional[str], int]:
        """Generates a cryptographically secure random password.

        Returns:
            Tuple[password, error_message, pool_size]
        """
        if length < MIN_LENGTH:
            return None, f"Length must be at least {MIN_LENGTH} characters.", 0

        pools = cls.get_character_pools(
            use_upper, use_lower, use_digits, use_symbols, exclude_ambiguous
        )

        if len(pools) < 2:
            return None, "At least 2 character types must be selected.", 0

        # Guarantee at least 1 character from every selected category
        guaranteed_chars: List[str] = []
        combined_pool_chars: List[str] = []

        for category_name, category_chars in pools.items():
            if not category_chars:
                return (
                    None,
                    f"Selected options yielded an empty pool for {category_name}.",
                    0,
                )
            # Pick 1 guaranteed char using secrets.choice
            guaranteed_chars.append(secrets.choice(category_chars))
            combined_pool_chars.extend(list(category_chars))

        # Unique pool size for entropy calculation
        pool_size = len(set(combined_pool_chars))
        if pool_size == 0:
            return None, "No available characters in pool.", 0

        # Fill remaining length with choices from the full combined pool
        remaining_count = length - len(guaranteed_chars)
        random_fill = [
            secrets.choice(combined_pool_chars) for _ in range(remaining_count)
        ]

        # Combine guaranteed and random fill
        password_chars = guaranteed_chars + random_fill

        # Cryptographically shuffle password characters to randomize positions
        secrets.SystemRandom().shuffle(password_chars)

        final_password = "".join(password_chars)
        return final_password, None, pool_size

    @staticmethod
    def calculate_entropy(password_length: int, pool_size: int) -> float:
        """Calculates password entropy in bits: E = L * log2(R)."""
        if pool_size <= 1 or password_length <= 0:
            return 0.0
        return password_length * math.log2(pool_size)

    @classmethod
    def evaluate_strength(cls, password: str, pool_size: int) -> Tuple[str, str, float, float]:
        """Evaluates password strength based on bit entropy.

        Returns:
            Tuple[rating_label, hex_color, score_percentage, entropy_bits]
        """
        if not password:
            return "Invalid", "#ef4444", 0.0, 0.0

        entropy = cls.calculate_entropy(len(password), pool_size)
        percentage = min(1.0, max(0.0, entropy / 100.0))

        if entropy < 45.0:
            return "Weak", "#f87171", percentage, entropy
        elif entropy < 65.0:
            return "Moderate", "#fbbf24", percentage, entropy
        elif entropy < 85.0:
            return "Strong", "#34d399", percentage, entropy
        else:
            return "Very Strong", "#38bdf8", percentage, entropy


# CustomTkinter Application Class (Instantiated only when GUI is available)
if HAS_TKINTER and ctk is not None:

    class PasswordGeneratorApp(ctk.CTk):
        """Modern CustomTkinter GUI application for password generation."""

        def __init__(self):
            super().__init__()

            # Appearance configuration
            ctk.set_appearance_mode("Dark")
            ctk.set_default_color_theme("blue")

            self.title("Secure Key — Cryptographic Password Generator")
            self.width = 680
            self.height = 720
            self.center_window()

            # State Variables
            self.length_var = tk.IntVar(value=DEFAULT_LENGTH)
            self.use_upper_var = tk.BooleanVar(value=True)
            self.use_lower_var = tk.BooleanVar(value=True)
            self.use_digits_var = tk.BooleanVar(value=True)
            self.use_symbols_var = tk.BooleanVar(value=True)
            self.exclude_ambiguous_var = tk.BooleanVar(value=False)
            self.auto_copy_var = tk.BooleanVar(value=True)

            self.history: List[Dict[str, str]] = []
            self.last_generated_password: str = ""
            self.last_pool_size: int = 0

            # UI Setup
            self.configure_grid()
            self.build_header()
            self.build_output_card()
            self.build_strength_meter()
            self.build_controls_card()
            self.build_action_buttons()
            self.build_history_card()

            # Generate initial password
            self.generate_and_display()

        def center_window(self):
            """Centers the window on the desktop screen."""
            self.update_idletasks()
            screen_w = self.winfo_screenwidth()
            screen_h = self.winfo_screenheight()
            x = max(0, (screen_w - self.width) // 2)
            y = max(0, (screen_h - self.height) // 2)
            self.geometry(f"{self.width}x{self.height}+{x}+{y}")
            self.minsize(620, 680)

        def configure_grid(self):
            """Sets up column and row layout weights."""
            self.grid_columnconfigure(0, weight=1)
            self.grid_rowconfigure(5, weight=1)

        def build_header(self):
            """Header with branding title and subtitle."""
            header_frame = ctk.CTkFrame(self, fg_color="transparent")
            header_frame.grid(row=0, column=0, px=20, py=(20, 10), sticky="ew")

            title_label = ctk.CTkLabel(
                header_frame,
                text="🔐 Secure Key Generator",
                font=ctk.CTkFont(family="Helvetica", size=24, weight="bold"),
                text_color="#F3F4F6",
            )
            title_label.pack(anchor="w")

            subtitle_label = ctk.CTkLabel(
                header_frame,
                text="Cryptographically secure password engine powered by Python's 'secrets' module",
                font=ctk.CTkFont(family="Helvetica", size=12),
                text_color="#9CA3AF",
            )
            subtitle_label.pack(anchor="w", pady=(2, 0))

        def build_output_card(self):
            """Displays generated password with prominent copy button."""
            card = ctk.CTkFrame(self, fg_color="#1E1E2E", corner_radius=12)
            card.grid(row=1, column=0, px=20, py=10, sticky="ew")
            card.grid_columnconfigure(0, weight=1)

            self.password_entry = ctk.CTkEntry(
                card,
                font=ctk.CTkFont(family="Consolas", size=18, weight="bold"),
                fg_color="#11111B",
                text_color="#38BDF8",
                border_color="#313244",
                border_width=1,
                height=50,
                justify="center",
            )
            self.password_entry.grid(row=0, column=0, px=(15, 10), py=15, sticky="ew")

            self.quick_copy_btn = ctk.CTkButton(
                card,
                text="📋 Copy",
                font=ctk.CTkFont(family="Helvetica", size=13, weight="bold"),
                fg_color="#313244",
                hover_color="#45475A",
                text_color="#F5E0DC",
                height=50,
                width=100,
                command=self.copy_to_clipboard,
            )
            self.quick_copy_btn.grid(row=0, column=1, px=(0, 15), py=15)

        def build_strength_meter(self):
            """Dynamic visual progress bar & strength label."""
            card = ctk.CTkFrame(self, fg_color="#1E1E2E", corner_radius=12)
            card.grid(row=2, column=0, px=20, py=5, sticky="ew")

            top_row = ctk.CTkFrame(card, fg_color="transparent")
            top_row.pack(fill="x", px=15, py=(12, 5))

            self.strength_title = ctk.CTkLabel(
                top_row,
                text="Security Strength:",
                font=ctk.CTkFont(family="Helvetica", size=13, weight="bold"),
                text_color="#D9E0EE",
            )
            self.strength_title.pack(side="left")

            self.strength_val_label = ctk.CTkLabel(
                top_row,
                text="Strong (80.0 bits)",
                font=ctk.CTkFont(family="Helvetica", size=13, weight="bold"),
                text_color="#34D399",
            )
            self.strength_val_label.pack(side="right")

            self.progress_bar = ctk.CTkProgressBar(
                card,
                height=10,
                corner_radius=5,
                progress_color="#34D399",
                fg_color="#313244",
            )
            self.progress_bar.pack(fill="x", px=15, py=(0, 12))
            self.progress_bar.set(0.8)

        def build_controls_card(self):
            """Controls: Length slider, checkboxes, options, and error area."""
            card = ctk.CTkFrame(self, fg_color="#1E1E2E", corner_radius=12)
            card.grid(row=3, column=0, px=20, py=10, sticky="ew")

            # Length Header
            length_header = ctk.CTkFrame(card, fg_color="transparent")
            length_header.pack(fill="x", px=15, py=(12, 5))

            ctk.CTkLabel(
                length_header,
                text="Password Length",
                font=ctk.CTkFont(family="Helvetica", size=14, weight="bold"),
                text_color="#F3F4F6",
            ).pack(side="left")

            self.length_val_badge = ctk.CTkLabel(
                length_header,
                text=f"{self.length_var.get()} chars",
                font=ctk.CTkFont(family="Helvetica", size=13, weight="bold"),
                fg_color="#313244",
                text_color="#38BDF8",
                corner_radius=6,
                px=10,
                py=2,
            )
            self.length_val_badge.pack(side="right")

            slider_frame = ctk.CTkFrame(card, fg_color="transparent")
            slider_frame.pack(fill="x", px=15, py=5)

            self.slider = ctk.CTkSlider(
                slider_frame,
                from_=MIN_LENGTH,
                to=64,
                number_of_steps=56,
                variable=self.length_var,
                command=self.on_length_changed,
                button_color="#38BDF8",
                button_hover_color="#0284C7",
                progress_color="#38BDF8",
            )
            self.slider.pack(side="left", fill="x", expand=True, px=(0, 10))

            self.length_spinbox = ctk.CTkEntry(
                slider_frame,
                width=50,
                height=30,
                font=ctk.CTkFont(size=12, weight="bold"),
                justify="center",
                fg_color="#11111B",
                border_color="#313244",
            )
            self.length_spinbox.pack(side="right")
            self.length_spinbox.insert(0, str(self.length_var.get()))
            self.length_spinbox.bind("<FocusOut>", self.on_spinbox_commit)
            self.length_spinbox.bind("<Return>", self.on_spinbox_commit)

            types_frame = ctk.CTkFrame(card, fg_color="transparent")
            types_frame.pack(fill="x", px=15, py=10)
            types_frame.columnconfigure((0, 1), weight=1)

            self.cb_upper = ctk.CTkCheckBox(
                types_frame,
                text="Uppercase (A-Z)",
                variable=self.use_upper_var,
                command=self.validate_and_update,
                text_color="#D9E0EE",
                hover_color="#38BDF8",
            )
            self.cb_upper.grid(row=0, column=0, sticky="w", py=6, px=5)

            self.cb_lower = ctk.CTkCheckBox(
                types_frame,
                text="Lowercase (a-z)",
                variable=self.use_lower_var,
                command=self.validate_and_update,
                text_color="#D9E0EE",
                hover_color="#38BDF8",
            )
            self.cb_lower.grid(row=0, column=1, sticky="w", py=6, px=5)

            self.cb_digits = ctk.CTkCheckBox(
                types_frame,
                text="Numbers (0-9)",
                variable=self.use_digits_var,
                command=self.validate_and_update,
                text_color="#D9E0EE",
                hover_color="#38BDF8",
            )
            self.cb_digits.grid(row=1, column=0, sticky="w", py=6, px=5)

            self.cb_symbols = ctk.CTkCheckBox(
                types_frame,
                text="Symbols (!@#$)",
                variable=self.use_symbols_var,
                command=self.validate_and_update,
                text_color="#D9E0EE",
                hover_color="#38BDF8",
            )
            self.cb_symbols.grid(row=1, column=1, sticky="w", py=6, px=5)

            options_frame = ctk.CTkFrame(card, fg_color="transparent")
            options_frame.pack(fill="x", px=15, py=(5, 10))

            self.sw_ambiguous = ctk.CTkSwitch(
                options_frame,
                text="Exclude Ambiguous Characters (0, O, l, 1, I, |)",
                variable=self.exclude_ambiguous_var,
                command=self.validate_and_update,
                text_color="#9CA3AF",
                progress_color="#38BDF8",
            )
            self.sw_ambiguous.pack(anchor="w", py=4)

            self.sw_autocopy = ctk.CTkSwitch(
                options_frame,
                text="Auto-copy to clipboard on generation",
                variable=self.auto_copy_var,
                text_color="#9CA3AF",
                progress_color="#10B981",
            )
            self.sw_autocopy.pack(anchor="w", py=4)

            self.error_label = ctk.CTkLabel(
                card, text="", font=ctk.CTkFont(size=12, weight="bold"), text_color="#EF4444"
            )
            self.error_label.pack(fill="x", px=15, py=(0, 8))

        def build_action_buttons(self):
            """Primary action buttons."""
            btn_frame = ctk.CTkFrame(self, fg_color="transparent")
            btn_frame.grid(row=4, column=0, px=20, py=10, sticky="ew")
            btn_frame.columnconfigure(0, weight=2)
            btn_frame.columnconfigure(1, weight=1)

            self.generate_btn = ctk.CTkButton(
                btn_frame,
                text="⚡ GENERATE PASSWORD",
                font=ctk.CTkFont(family="Helvetica", size=15, weight="bold"),
                fg_color="#10B981",
                hover_color="#059669",
                text_color="#FFFFFF",
                height=46,
                corner_radius=10,
                command=self.generate_and_display,
            )
            self.generate_btn.grid(row=0, column=0, px=(0, 10), sticky="ew")

            self.copy_btn = ctk.CTkButton(
                btn_frame,
                text="Copy to Clipboard",
                font=ctk.CTkFont(family="Helvetica", size=13, weight="bold"),
                fg_color="#3B82F6",
                hover_color="#2563EB",
                text_color="#FFFFFF",
                height=46,
                corner_radius=10,
                command=self.copy_to_clipboard,
            )
            self.copy_btn.grid(row=0, column=1, sticky="ew")

        def build_history_card(self):
            """Scrollable history panel displaying the last 5 passwords."""
            card = ctk.CTkFrame(self, fg_color="#1E1E2E", corner_radius=12)
            card.grid(row=5, column=0, px=20, py=(5, 20), sticky="nsew")
            card.grid_rowconfigure(1, weight=1)
            card.grid_columnconfigure(0, weight=1)

            hist_title = ctk.CTkLabel(
                card,
                text="🕒 Session History (Last 5 Passwords)",
                font=ctk.CTkFont(family="Helvetica", size=13, weight="bold"),
                text_color="#9CA3AF",
            )
            hist_title.grid(row=0, column=0, px=15, py=(10, 5), sticky="w")

            self.history_scroll = ctk.CTkScrollableFrame(
                card, fg_color="#11111B", corner_radius=8
            )
            self.history_scroll.grid(row=1, column=0, px=15, py=(0, 12), sticky="nsew")
            self.history_scroll.columnconfigure(0, weight=1)

        def on_length_changed(self, value):
            """Called when slider moves."""
            val = int(value)
            self.length_val_badge.configure(text=f"{val} chars")
            self.length_spinbox.delete(0, tk.END)
            self.length_spinbox.insert(0, str(val))
            self.validate_and_update()

        def on_spinbox_commit(self, event=None):
            """Called when user types into spinbox."""
            try:
                val = int(self.length_spinbox.get())
                if val < MIN_LENGTH:
                    val = MIN_LENGTH
                elif val > MAX_LENGTH:
                    val = MAX_LENGTH
                self.length_var.set(val)
                self.length_val_badge.configure(text=f"{val} chars")
                self.length_spinbox.delete(0, tk.END)
                self.length_spinbox.insert(0, str(val))
                self.validate_and_update()
            except ValueError:
                self.length_spinbox.delete(0, tk.END)
                self.length_spinbox.insert(0, str(self.length_var.get()))

        def validate_and_update(self):
            """Validates options and regenerates password live."""
            selected_count = sum(
                [
                    self.use_upper_var.get(),
                    self.use_lower_var.get(),
                    self.use_digits_var.get(),
                    self.use_symbols_var.get(),
                ]
            )

            if selected_count < 2:
                self.error_label.configure(
                    text="⚠️ Validation Error: At least 2 character types must be selected."
                )
                self.generate_btn.configure(state="disabled")
                return False

            if self.length_var.get() < MIN_LENGTH:
                self.error_label.configure(
                    text=f"⚠️ Validation Error: Minimum length is {MIN_LENGTH} characters."
                )
                self.generate_btn.configure(state="disabled")
                return False

            self.error_label.configure(text="")
            self.generate_btn.configure(state="normal")
            self.generate_and_display()
            return True

        def generate_and_display(self):
            """Invokes PasswordEngine and updates UI components."""
            length = self.length_var.get()
            pwd, err, pool_size = PasswordEngine.generate_password(
                length=length,
                use_upper=self.use_upper_var.get(),
                use_lower=self.use_lower_var.get(),
                use_digits=self.use_digits_var.get(),
                use_symbols=self.use_symbols_var.get(),
                exclude_ambiguous=self.exclude_ambiguous_var.get(),
            )

            if err or not pwd:
                self.error_label.configure(text=f"⚠️ {err}")
                return

            self.last_generated_password = pwd
            self.last_pool_size = pool_size

            self.password_entry.delete(0, tk.END)
            self.password_entry.insert(0, pwd)

            rating, color, pct, entropy = PasswordEngine.evaluate_strength(
                pwd, pool_size
            )
            self.strength_val_label.configure(
                text=f"{rating} ({entropy:.1f} bits entropy)", text_color=color
            )
            self.progress_bar.configure(progress_color=color)
            self.progress_bar.set(pct)

            self.add_to_history(pwd, rating, color)

            if self.auto_copy_var.get():
                self.copy_to_clipboard(silent=True)

        def copy_to_clipboard(self, silent: bool = False):
            """Copies generated password to clipboard with visual feedback."""
            pwd = self.password_entry.get()
            if not pwd:
                return

            try:
                if HAS_PYPERCLIP:
                    pyperclip.copy(pwd)
                elif HAS_TKINTER:
                    self.clipboard_clear()
                    self.clipboard_append(pwd)
                    self.update()
            except Exception as e:
                if not silent:
                    self.error_label.configure(text=f"Clipboard error: {e}")
                return

            if not silent:
                orig_text = self.copy_btn.cget("text")
                self.copy_btn.configure(text="✅ Copied!", fg_color="#10B981")
                self.quick_copy_btn.configure(text="✅ Copied!", fg_color="#10B981")

                def reset_feedback():
                    self.copy_btn.configure(text=orig_text, fg_color="#3B82F6")
                    self.quick_copy_btn.configure(text="📋 Copy", fg_color="#313244")

                self.after(1500, reset_feedback)

        def add_to_history(self, pwd: str, rating: str, color: str):
            """Appends password to session history list (max 5 items)."""
            time_str = time.strftime("%H:%M:%S")

            if self.history and self.history[0]["password"] == pwd:
                return

            self.history.insert(
                0, {"password": pwd, "rating": rating, "color": color, "time": time_str}
            )

            if len(self.history) > HISTORY_LIMIT:
                self.history.pop()

            self.refresh_history_ui()

        def refresh_history_ui(self):
            """Renders the scrollable history widgets."""
            for widget in self.history_scroll.winfo_children():
                widget.destroy()

            for idx, item in enumerate(self.history):
                row = ctk.CTkFrame(self.history_scroll, fg_color="#1E1E2E", corner_radius=6)
                row.pack(fill="x", py=3, px=5)
                row.columnconfigure(1, weight=1)

                ctk.CTkLabel(
                    row,
                    text=item["time"],
                    font=ctk.CTkFont(size=11),
                    text_color="#6C7086",
                    width=60,
                ).grid(row=0, column=0, px=8, py=6)

                disp_pwd = item["password"]
                if len(disp_pwd) > 28:
                    disp_pwd = disp_pwd[:25] + "..."

                ctk.CTkLabel(
                    row,
                    text=disp_pwd,
                    font=ctk.CTkFont(family="Consolas", size=13, weight="bold"),
                    text_color="#CDD6F4",
                    anchor="w",
                ).grid(row=0, column=1, px=8, py=6, sticky="w")

                ctk.CTkLabel(
                    row,
                    text=item["rating"],
                    font=ctk.CTkFont(size=11, weight="bold"),
                    text_color=item["color"],
                    width=80,
                ).grid(row=0, column=2, px=8, py=6)

                copy_btn = ctk.CTkButton(
                    row,
                    text="Copy",
                    width=50,
                    height=26,
                    font=ctk.CTkFont(size=11),
                    fg_color="#313244",
                    hover_color="#45475A",
                    command=lambda p=item["password"]: self.copy_specific(p),
                )
                copy_btn.grid(row=0, column=3, px=8, py=6)

        def copy_specific(self, pwd: str):
            """Copies a specific history item to clipboard."""
            if HAS_PYPERCLIP:
                pyperclip.copy(pwd)
            elif HAS_TKINTER:
                self.clipboard_clear()
                self.clipboard_append(pwd)
                self.update()


if __name__ == "__main__":
    if HAS_TKINTER and ctk is not None:
        app = PasswordGeneratorApp()
        app.mainloop()
    else:
        print("Running in headless mode. Generating sample password using secrets engine...")
        password, error, pool_size = PasswordEngine.generate_password(
            length=16,
            use_upper=True,
            use_lower=True,
            use_digits=True,
            use_symbols=True,
            exclude_ambiguous=False,
        )
        if password:
            rating, color, pct, entropy = PasswordEngine.evaluate_strength(password, pool_size)
            print(f"Generated Password: {password}")
            print(f"Strength: {rating} ({entropy:.1f} bits entropy, pool size: {pool_size})")
        else:
            print(f"Error: {error}")
