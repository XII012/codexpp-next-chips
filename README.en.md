# Next Chips

[中文](README.md) · [Download](https://github.com/XII012/codexpp-next-chips/releases/latest) · [Changelog](CHANGELOG.md)

Four clickable follow-up suggestions above the Codex composer. Click a suggestion to fill an empty draft, edit it, then send it yourself.

![Four suggested follow-ups about a weekend walk above the Codex composer](assets/preview.png)

## Install

Requires the Codex desktop app and [Codex++](https://github.com/BigPizzaV3/CodexPlusPlus). Tested with Codex++ 2.9.25 on Apple Silicon macOS. Windows and Linux are untested.

1. In the Codex++ community extension list, search for `next-chips` and verify the repository is `XII012/codexpp-next-chips`.
2. Install and enable the extension in the local extensions tab, then reload extensions.
3. Send a regular message and wait for the reply. Try asking what to pack for a weekend walk.

For manual installation on macOS, extract the [release ZIP](https://github.com/XII012/codexpp-next-chips/releases/latest) into `~/.config/Codex++/user_scripts/next-chips/`. Place `codexpp.json` and `main.js` directly in that directory, then follow step 2. No build or Node.js installation is required.

## Behavior and privacy

- Chips stay visible while you type. Clear the draft to enable them again. Scroll up to hide them, return to the bottom to show them, or press Esc to dismiss them.
- This independent extension **appends a short Chinese instruction to outgoing chat input**. Your current model generates the suggestions in the same response. The extension reads the rendered conversation and displays matching suggestions as buttons. See [main.js](main.js) for the exact instruction.
- The extension makes no separate model request, reads no API keys and runs no background service. Your existing provider still processes the added text. The instruction and suggestions consume tokens and can appear in history, exports or other clients.
- The model may skip suggestions or leave visible markup. Some structured requests and slash commands are skipped. For exact output, disable the extension and reload. Desktop UI changes may affect rendering.

## Checks

With Node.js installed, run `node --check main.js && node check.cjs` to check prompt handling, parsing and scroll behavior. Test the UI separately in the desktop app.

[MIT License](LICENSE)
