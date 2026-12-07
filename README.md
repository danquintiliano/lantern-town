<div align="center">

<img src="assets/favicon.svg" width="72" alt="Lantern Town logo">

# Lantern Town · A done list you play

**Tell a villager what you finished and they hang a lantern for it.**

[**▶ Try the live demo**](https://danquintiliano.github.io/lantern-town/) · [Screenshots](#screenshots) · [How AI built it](#how-ai-built-it)

![Shelf](https://img.shields.io/badge/shelf-Playful-ffc94a?style=flat-square)
![Stack](https://img.shields.io/badge/stack-HTML_·_CSS_·_vanilla_JS_·_pixel_canvas-3fd0c9?style=flat-square)
![Dependencies](https://img.shields.io/badge/dependencies-0-3ddc97?style=flat-square)
![Data](https://img.shields.io/badge/data-local_only-ffb547?style=flat-square)
![License](https://img.shields.io/badge/license-all_rights_reserved-lightgrey?style=flat-square)

<img src="media/demo.gif" width="720" alt="Lantern Town demo">

</div>

> **Portfolio demo.** Everything you see is invented sample content. Your changes are saved only in this browser, and the page makes no network calls.

A tiny pixel town at night. Type something you finished and a villager walks it over and hangs it on the string as a lantern. Windows light up as the strings fill, and a full night ends in fireworks. Click a lantern to read it back.

## Why

To-do apps only ever show what is left. Lantern Town celebrates what is done, so the end of the day feels bright instead of unfinished.

## What it does

| | Feature | Details |
|---|---|---|
| 🏮 | **Lantern strings** | Sixteen slots across two strings. Each lantern rises and flickers on. |
| 🧑‍🌾 | **Villagers** | Odo the lamplighter, Pip from the bakery, Mossy the cat and Wren the postie wander around and talk in an RPG text box. |
| 🎯 | **Little quests** | Pip has a challenge for you, and the lines change as you go. |
| 📜 | **Read a lantern** | Cycle through tonight’s lanterns: what, who hung it and when. |
| 🎆 | **Full night** | Fill every slot for fireworks, then start a fresh night. |
| ♿ | **Not mouse-only** | Every villager and lantern is reachable from the buttons under the town. |

**Keyboard:** Type and `Enter` to hang a lantern · Tab to the town buttons

## Its own design

A 320×180 pixel canvas scaled up crisp, a double-bordered RPG dialogue box, chunky pressable buttons and monospace type. Loosely inspired by a pixel dashboard and activity feed I made for my own tools, turned into a small game about finishing things.

Every app in this portfolio gets its own layout, type and interaction for its purpose. None of them share a template.

## Screenshots

| Desktop | Phone |
|---|---|
| <img src="media/screenshots/desktop.png" alt="Lantern Town on desktop" width="560"> | <img src="media/screenshots/mobile.png" alt="Lantern Town on a phone" width="220"> |

## How AI built it

I designed and directed this project with an AI agent team:

1. **Brief.** I wrote the concept, the feel I wanted and the rules (own design, invented data, no network calls).
2. **Build.** A builder agent wrote the static HTML, CSS and vanilla JavaScript, with no frameworks and no dependencies.
3. **Self-check.** Automated browser runs at desktop, tablet and phone widths checked for console errors, layout overflow and outside requests.
4. **Real-user QA.** A separate tester agent used it like a first-time visitor and sent back fixes before publishing.
5. **Privacy pass.** A scan made sure no personal details ended up in the code, text or images.

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## License

All rights reserved. See [LICENSE](LICENSE). Shared to show my work; please don't reuse the code or design without asking.
