# Scroll To Last

A lightweight [SillyTavern](https://github.com/SillyTavern/SillyTavern) extension that scrolls the chat to the **last message** when a chat loads — or on demand — instead of always snapping to the very bottom.

You choose **which** message to land on (last AI, last user, or whichever is last) and **where** on it (start, middle, or end).

## Features

- **Wand-menu button** — a *"Scroll to last message"* entry in the magic-wand (extensions) menu next to the chat input. Click it any time to jump to your target message.
- **Auto on chat load** — optionally re-position automatically every time a chat opens.
- **Configurable target** — last **AI** message, last **user** message, or **whichever is last**.
- **Configurable position** — align the **start**, **middle**, or **end** of the message into view.
- **Configurable motion** — **instant** jump or **smooth** animated scroll.
- **Theme-friendly** — reuses SillyTavern's native UI classes and positions by targeting the real message element, so it works cleanly alongside heavy themes like **MoonlitEchoes**.

## Installation

1. In SillyTavern, open the **Extensions** panel (the stacked-blocks icon at the top).
2. Click **Install Extension**.
3. Paste this repository URL:
   ```
   https://github.com/SoFizzticated/SillyTavern-ScrollToLast
   ```
4. Confirm. The extension installs into `public/scripts/extensions/third-party/SillyTavern-ScrollToLast` and enables automatically.

## Usage

- **Manual:** open the magic-wand menu near the chat input and click **Scroll to last message**.
- **Automatic:** open **Extensions → Scroll To Last** and enable *"Scroll automatically when a chat loads"*.

### Settings

| Setting | Options | Description |
| --- | --- | --- |
| Scroll automatically when a chat loads | on / off | Re-positions each time a chat opens. |
| Target message | Last AI / Last user / Whichever is last | Which message to scroll to. |
| Scroll to | Start / Middle / End | Which part of the target message to bring into view. |
| Motion | Instant / Smooth | Snap immediately or animate the scroll. |

## Compatibility

Built and tested against current SillyTavern. It uses only the public `SillyTavern.getContext()` API and standard UI classes, and it does **not** restyle core chat elements, so it should coexist with other extensions and themes.

## License

Released under the [MIT License](LICENSE).
