# Math Fox (Mathe-Fuchs) — User Guide

[Open Live App](https://mathe-fuchs.cloud.run) · [Deutsch (Schweiz)](USER_GUIDE.de.md)

**Math Fox** is a friendly, mobile-first math practice web app aligned with the Swiss **Lehrplan 21** curriculum for **1st Grade** (*1. Klasse*) and **3rd Grade** (*3. Klasse*).

---

## 1. Quick Start

1. Open **[mathe-fuchs.cloud.run](https://mathe-fuchs.cloud.run)** on a phone, tablet, or computer.
2. **Try it right away:** The app starts in **Preview** mode so you can immediately explore and solve problems without signing in.
3. **Save progress across devices:** Tap **Sign in with Google** in the top bar (or when prompted after solving a problem). Signing in saves your results, lets you create and manage multiple child profiles, and unlocks **Parent Controls**.
4. **Switch language:** Tap the **DE** / **EN** button in the top-right corner to toggle between German and English. When signed in, your language preference is saved for the whole family account.

**Tip — Add to Home Screen:** On iOS (Safari: *Share → Add to Home Screen*) or Android (Chrome: *Menu → Add to Home screen*), Math Fox opens full-screen like an app.

---

## 2. Practicing (For Kids)

### Screen Overview

- **Top bar:** Shows the selected child's avatar, name, grade level, sync status, total **stars** (`⭐`), and current **streak** (`🔥`).
- **Problem card:** Displays the grade badge, colored topic badge, difficulty badge (**Level 1–3**), question prompt, optional story box or visual aid, and the answer area.

![Math Fox top bar showing language toggle, Parent Controls button, child selector, Saved indicator, stars, and streak](images/en/header.png)

![1st Grade practice screen with 8 + 5 equation, interactive 20-frame visual helper, and number pad](images/en/practice-g1.png)

### Answering Different Question Types

- **Number pad:** Tap the digits `0–9`, tap **Clear** to delete the last digit, and tap **Check** to submit.
- **Comparisons (`<`, `=`, `>`):** Tap the matching symbol button to compare the left and right sides.
- **Multiple choice:** Tap one of the answer cards directly.
- **Division with remainder (`Quotient` and `R`):** Enter the quotient first, then switch to the remainder box by tapping it or tapping **Next: Remainder →**. Tap **Check** once both boxes are filled.

![3rd Grade division with remainder problem 32 : 6 showing the 100-dot array helper, Quotient and Remainder boxes, and slot switcher](images/en/practice-g3-division.png)

### Keyboard Shortcuts (Laptop & Desktop)

| Key | Action |
| --- | --- |
| `0`–`9` | Type digits |
| `Backspace` | Delete last digit (moves back to quotient if remainder is empty) |
| `Enter` | Submit answer (in division with remainder, moves to the remainder box if it is empty). After solving, advances to the next problem |
| `Space` | In division with remainder, switches between quotient and remainder. After solving, advances to the next problem |
| `<`, `=`, `>` | Select a comparison symbol |
| `1`–`4` | Pick a multiple-choice option |
| `R` / `←` / `→` | Switch between quotient and remainder boxes |

### Hints & Visual Aids

- Tap **Hint & 20-Frame** (1st Grade) or **Hint & Visual Aid** (3rd Grade) whenever a problem offers an optional helper. Tap **Hide Hint** to close it.
- If an answer is incorrect, the app keeps the problem open, encourages another try, and automatically displays the visual helper.
- **Interactive 20-frame (1st Grade):** Tap empty circles to place or clear your own counting dots, and tap **Clear helper dots** to reset them.
- **Visual helpers by grade:**
  - **1st Grade:** 20-frame (*Zwanzigerfeld*), doubling and halving dot rows, comparison dot bars, and Swiss coins.
  - **3rd Grade:** Place-value blocks (Hundreds / Tens / Ones), number line with jumps, 100-dot array, Swiss banknotes and coins, analog clocks (single and start/end), Swiss number pyramids, 3D solids, shapes with symmetry axes, dice (opposite faces always add up to 7), isometric cube buildings, bar charts, and step-by-step mental math strategies.

### Stars, Streaks & Praise

- Every solved problem earns **+1 star** (`⭐`), whether solved on the first try or after a hint.
- Solving on the **first try** increases the **streak** (`🔥`) and updates the child's **Best** streak.
- An incorrect attempt resets the current streak to `0` and shows the visual aid so the child can finish the problem and still earn the star.
- Praise messages match the child's chosen animal avatar (for example, *clever fox* or *clever panda*).

---

## 3. Child Profiles

- **Switch children:** Use the dropdown menu in the top bar (shows each child's avatar, name, and fixed grade).
- **Add a child:** Tap the **`+`** button next to the child selector in the top bar, or use **Manage children** inside **Parent Controls**. Enter a first name (up to 40 characters), choose one of 10 animal avatars (`🦊 🐻 🐰 🐼 🦁 🐸 🐨 🦄 🐧 🐱`), and pick the grade level (**1st Grade** or **3rd Grade**).
- **Rename or change avatar:** Open **Parent Controls → Tasks & Difficulty → Manage children**, tap **Rename**, edit the name or avatar, and tap **Save**.
- **Delete a child:** Under **Manage children**, tap the trash icon and confirm with **Confirm delete?**. This permanently deletes that child's saved practice history. At least one child profile must remain.

> **Why is grade level inside Parent Controls?**
> Each child's grade level is intentionally set only by parents so children cannot accidentally switch grades during practice.

---

## 4. Parent Controls — Tasks & Difficulty

Tap **Parent Controls** in the top bar (sign-in required) and stay on the **Tasks & Difficulty** tab. Settings are saved separately for each child.

1. Choose the child to edit at the top of the panel.
2. Under **Grade Level & Curriculum (Lehrplan 21)**, choose **1st Grade** (Zyklus 1) or **3rd Grade** (Zyklus 2).

![Parent Controls Tasks & Difficulty tab showing child selector, grade level, difficulty cards, remainder option, and 1x1 times tables chips](images/en/parent-settings.png)

### 1st Grade (*1. Klasse*)

- **Difficulty levels:**
  - **Level 1 (Easy):** Numbers up to 10, no bridging 10, 20-frame visual helper always shown.
  - **Level 2 (Medium):** Numbers up to 20, optional **Allow bridging 10 (Level 2)** checkbox (e.g., `8 + 5` or `13 − 6`), visual helper on tap.
  - **Level 3 (Pro):** Numbers up to 20 with bridging 10, missing addend equations, and mental math.
- **6 Core Topics** (at least one must stay enabled):
  1. **Counting & Quantities** — Recognize and count dots in the 20-frame (up to 20).
  2. **Number Bonds (10 & 20)** — Make 10 and 20 (e.g., `7 + __ = 10`).
  3. **Plus & Minus up to 20** — Addition and subtraction with or without bridging 10.
  4. **Doubling & Halving** — Double numbers and halve even numbers up to 20.
  5. **Comparing Numbers (`<`, `>`, `=`)** — Compare numbers and simple expressions.
  6. **Swiss Money (`CHF` / `Rp.`)** — Count Swiss coins (`1, 2, 5 Fr.` and `10, 20, 50 Rp.`).

### 3rd Grade (*3. Klasse*)

- **Difficulty levels:**
  - **Level 1 (Starter):** Clean hundreds and tens up to 1,000, core times tables, exact division, and visual helpers shown.
  - **Level 2 (Confident):** Full 1,000 range with regrouping, all selected times tables, making change, and elapsed time. When Division is enabled, an optional **Allow remainders in division (Level 2)** checkbox appears.
  - **Level 3 (Challenge):** Tens multiples, division with remainders always active, missing operands, unit conversions and comparisons, and multi-step problems.
- **Active Times Tables (`1×1` & Division):** Appears when Times Tables or Division is enabled. Toggle individual rows (`2s`–`10s`; at least one must remain active) or use the quick presets:
  - **All (2–10)**
  - **Core (2, 5, 10)**
  - **Tricky (6–9)**
- **6 Core Topics** (enabled by default):
  1. **Numbers & Place Value (up to 1,000)** — Hundreds, tens, ones, number line, neighbor numbers, and complements to 1,000.
  2. **Plus & Minus up to 1,000** — Mental addition and subtraction across hundreds, missing operands, doubling and halving.
  3. **Times Tables (`1×1`) & Tens Multiples** — Selectable rows (2–10), missing factors, and tens multiples on Level 3.
  4. **Division & Remainders (`:`)** — Division matching your selected times tables, exact and with remainders.
  5. **Swiss Money: Banknotes, Coins & Change** — Banknotes (`10–200 Fr.`) and coins, Francs/Rappen conversions, and making change.
  6. **Measurements, Units & Elapsed Time** — Length (`mm`/`cm`/`m`/`km`), weight (`g`/`kg`), volume (`dl`/`l`), analog clocks, and elapsed time.
- **3 Additional Lehrplan 21 Topics** (optional, disabled by default):
  7. **Shapes, 3D Solids & Symmetry (`MA.2`)** — 3D solids (vertices/edges/faces), lines of symmetry, opposite dice faces, and cube buildings.
  8. **Number Pyramids & Sequences (`MA.1.B`)** — Missing bricks in Swiss number pyramids and number sequences.
  9. **Word Problems & Bar Charts (`MA.3`)** — Everyday math word problems and bar-chart comparisons.

At least one topic must remain enabled for each child.

---

## 5. Parent Controls — Progress Analytics

Open **Parent Controls** and switch to the **Progress Analytics** tab.

![Parent Controls Progress Analytics tab showing KPI cards, practice tip banner, topic accuracy bars, and 10-day chart](images/en/parent-progress.png)

- **Filter:** View **All children** or select a single child from the dropdown.
- **Summary cards:**
  - **Solved:** Total completed exercises.
  - **1st Try:** Percentage solved correctly on the first attempt.
  - **Avg Time:** Average seconds spent per problem.
  - **Stars / Best:** Total earned stars and highest first-try streak.
- **Practice tip:** Automatically highlights any topic with **at least 3 attempts** and **below 75%** first-try accuracy.
- **By topic:** Horizontal accuracy bars for active and practiced topics.
- **Last 10 days:** Daily first-try accuracy bar chart for the past 10 days.
- **Recent attempts:** Shows the 20 most recent solved problems with child name, grade, question, answer, difficulty level, duration, whether a hint was used, and **1st try** vs. **After hint**.
- **Export progress:**
  - **Download CSV:** Downloads `mathe-fuchs-fortschritt.csv` with timestamp, child, grade, category, difficulty, question, answer, first-try flag, attempts, duration, and hint usage.
  - **Copy for spreadsheet:** Copies the same table in tab-separated format (TSV) so you can paste it directly into Excel or Google Sheets.
- **Clear history:** Tap **Clear history** and confirm with **Confirm clear?** to delete saved attempts and reset stars and streaks for the selected child (or all children when **All children** is selected).

---

## 6. Account, Sync & Troubleshooting

- **First save in Preview mode:** If you solve a problem before signing in, the app prompts **Sign in with Google** and automatically saves that solved problem once sign-in completes.
- **Sync status indicator:** On wider screens, the top bar shows **Preview**, **Saving …**, or **Saved**.
- **Unsaved results banner:** If a temporary network issue prevents saving a solved exercise, a yellow banner appears with a **Retry save** button so no earned star is lost.
- **Sign-in popup blocked or in-app browser:** If you opened Math Fox inside a messaging app's built-in browser or popups are blocked, tap **Open in Browser to Sign In** to open the app in Safari, Chrome, or another full browser.
- **Privacy:** Your family preferences, child profiles, and practice logs are private to your signed-in Google account. The app contains no ads.
