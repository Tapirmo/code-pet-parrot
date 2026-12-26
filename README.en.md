# 🐦 Code Pet: A Cockatiel Pomodoro Timer

[繁體中文](README.md) | **English**

A pixel art cockatiel that lives in your VS Code sidebar. It keeps you company while you code, keeps track of your pomodoros, and reminds you to go home when the workday is over.

<p align="center">
  <img src="docs/images/hero.gif" width="300" alt="The cockatiel hops and flies around its room above a pomodoro countdown">
</p>

- 🍅 **Pomodoro timer**: moves from focus to break by itself, with a countdown in the status bar
- 🦜 **A bird that reacts**: it eats, drinks, flies and sleeps depending on what you are doing
- 🏠 **Off-work reminder**: tells you to call it a day at the time you choose
- 🎨 **Backgrounds**: a home and a forest, with day and night versions that follow your VS Code theme
- 🔒 **Offline**: no network access, no data collection

> **Note:** the extension's interface is currently in Traditional Chinese only. This page gives the Chinese labels next to their English meaning.

## Contents

- [Installation](#installation)
- [Getting started](#getting-started)
- [Features](#features)
- [Commands](#commands)
- [Settings](#settings)
- [Development](#development)
- [License](#license)

## Installation

Code Pet is not on the VS Code Marketplace yet, so it has to be installed from source.

**You need**: [VS Code](https://code.visualstudio.com/) 1.150 or later, [Node.js](https://nodejs.org/) 20 or later, and Git.

1. Download the project and install its dependencies:

   ```bash
   git clone https://github.com/Tapirmo/code-pet-parrot.git
   cd code-pet-parrot
   npm ci
   ```

2. Build the installation file:

   ```bash
   npx @vscode/vsce package --no-rewrite-relative-links
   ```

   This creates `code-pet-parrot-0.0.1.vsix`.

3. In VS Code, press `Ctrl+Shift+P` (`Cmd+Shift+P` on macOS), run **Extensions: Install from VSIX...** and choose that file.

To try it without installing, open the folder in VS Code after step 1 and press `F5`. A test window opens with the bird already in it.

## Getting started

1. Open the **Explorer** on the left. The **Code Pet** section is at the bottom; click it to see the bird. If you can't find it, press `Ctrl+Shift+P` and run **Code Pet: 顯示鸚鵡** (Show the parrot).
2. Drag the top edge of the section upwards until you can see the whole room and the timer.
3. Press **開始** (Start) to begin your first 25 minutes of focus.
4. Click the **gear** next to the timer to choose times that suit you.

## Features

### 🍅 Pomodoro timer

<p align="center">
  <img src="docs/images/timer.png" width="760" alt="The timer in three states: focus, paused and short break">
</p>

- A break starts by itself when a focus session ends. The next session waits until you press Start.
- By default, every fourth focus session is followed by a long break.
- The tomato's face changes too: eyes open while you focus, closed while paused, and smiling during a break.
- The status bar shows the remaining time. Click it to pause or resume.
- The time stays correct after you close VS Code or your computer goes to sleep.

### ⚙️ Timer settings

<p align="center">
  <img src="docs/images/settings.png" width="300" alt="The settings form with focus, short break, long break, long break interval and off-work reminder">
</p>

Click the gear to open the form. From top to bottom, the fields are focus, short break, long break, number of focus sessions before a long break, and the off-work reminder. Use −/+ or type a number, then press **儲存** (Save) to apply or **取消** (Cancel) to discard.

New lengths also apply to the session that is already running. If the new length is shorter than the time already spent, that session ends right away.

### 🏠 Off-work reminder

<p align="center">
  <img src="docs/images/off-work.png" width="300" alt="The bird says that it is time to go home and the rest can wait until tomorrow">
</p>

- At the time you set (18:00 by default), the bird flaps its wings to get your attention and the status bar changes colour.
- **好，下班！** (OK, I'm off!) dismisses it until the next day. **10 分鐘後** (In 10 minutes) brings it back a little later.
- You can turn it off in the form behind the gear.

### 🌾 Food and water

<p align="center">
  <img src="docs/images/feed.gif" width="300" alt="Clicking the food box and the water box fills them up">
</p>

Click the food box or the water box to fill it, and the bird hops with joy. Both slowly run down while you focus, and the bird helps itself now and then. Nothing bad happens if you forget: it never gets ill.

### 🦜 What is the bird doing?

| You | The bird |
| --- | --- |
| are focusing | eats, drinks and preens from time to time |
| finish a focus session | hops happily, then flies around the room |
| do nothing for 5 minutes | yawns and falls asleep |
| click it | says "啾！" (Chirp!) |
| do anything else | looks around, scratches, stretches, walks, climbs the ladder and flies about |

### 🎨 Backgrounds

<p align="center">
  <img src="docs/images/backgrounds.png" width="600" alt="Day and night versions of the home and forest backgrounds">
</p>

Click the small picture frame in the top right corner to switch between home, forest and no background. Light themes show the day, dark themes the night.

## Commands

Press `Ctrl+Shift+P` and type "Code Pet":

| Command | What it does |
| --- | --- |
| Code Pet: 開始番茄鐘 | Start focusing |
| Code Pet: 暫停或繼續番茄鐘 | Pause or resume |
| Code Pet: 重置番茄鐘 | Stop the timer and restart the count towards a long break |
| Code Pet: 跳過休息 | Skip the break and start the next focus session |
| Code Pet: 顯示鸚鵡 | Show the bird's panel |
| Code Pet: 餵鸚鵡 | Fill the food box |

## Settings

The most common ones are in the form behind the gear. To see all of them, search for "Code Pet" in the VS Code settings:

| Setting | Default | Description |
| --- | --- | --- |
| `codePet.pomodoro.focusMinutes` | `25` | Length of a focus session in minutes |
| `codePet.pomodoro.shortBreakMinutes` | `5` | Length of a short break in minutes |
| `codePet.pomodoro.longBreakMinutes` | `15` | Length of a long break in minutes |
| `codePet.pomodoro.longBreakInterval` | `4` | Number of focus sessions before a long break |
| `codePet.reminders.endOfDay.enabled` | `true` | Whether to remind you to go home |
| `codePet.reminders.endOfDay.time` | `"18:00"` | When your workday ends, in 24-hour format |
| `codePet.idleThresholdMinutes` | `5` | Minutes without activity before the bird falls asleep |
| `codePet.background` | `"home"` | `home`, `forest` or `none` |
| `codePet.reduceMotion` | `false` | Fade instead of flying and hopping |

## Development

```bash
npm ci            # install dependencies
npm run compile   # type check, lint and bundle
npm test          # run the tests
```

Press `F5` to open a test window, and `Ctrl+R` in that window to reload it after a change. It has one extra command, **（開發用）切換時間加速** (Toggle fast time), which turns every minute into a second so that the timer is easy to test.

| Folder | Contents |
| --- | --- |
| `src/core/` | Logic of the timer, the reminder and the bird, independent of VS Code |
| `src/` | Extension entry point, settings and status bar |
| `webview-ui/` | The sidebar view (React) |
| `webview-ui/pixel/` | Pixel art and animations, all drawn in code |

The full specification and roadmap are in [SPEC.md](SPEC.md) (in Chinese).

## License

[MIT](LICENSE)
