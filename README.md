# LED Color Detector

Point your camera at a device and see the color of its status LEDs as text, e.g. "Red" or "Green".
Made for people who are color blind. Runs entirely in the browser: https://mtillmann.github.io/led-color-detector/

No picture leaves your device.

The app uses the language of your device. It knows English, German, French, Spanish, Italian, Portuguese, Dutch, Polish, Swedish, Danish, Norwegian, Finnish, Turkish, Russian, Ukrainian, Czech, Arabic, Hindi, Indonesian, Vietnamese, Chinese, Japanese, and Korean.
You can also choose the language in the settings.

## Original project

This project is inspired by [Is that LED Red or Green?](https://www.isitredorgreen.com) by Greg Whitehead
([source](https://github.com/grwhitehead/isitredorgreen)), which had the idea to label LEDs in the camera picture with simple color limits.
The code here is written from scratch and adds:

- orange and yellow, in addition to red, green and blue
- color names as words with arrows, placed so that they do not overlap, instead of single letters on top of the LED
- one label per LED, small reflections next to a bright light are ignored
- on/off charts for blinking LEDs, which are followed while the camera moves
- a darker picture if the camera supports it, so that LEDs keep their color, and a brightness slider
- a choice of cameras with a recommendation
- detection on the GPU with small shaders instead of OpenCV on the CPU

## What it shows

- the color of each LED: red, orange, yellow, green or blue, or two names if the color is in between
- an arrow from each label to its LED
- optionally a small on/off chart of the last 5 seconds for blinking LEDs

## Usage

1. Open the page and allow the camera. Phones use the rear camera.
2. Point it at the LEDs and hold it still.
3. If colors are missing or wrong, move the brightness slider. LEDs keep their color best in a rather dark picture.

## Install as an app

The page is a PWA (progressive web app): choose "Install app" or "Add to Home screen" in the browser's menu.
It then has its own icon, opens without the browser's address bar, and works without internet.

## Settings

| Setting | Default | |
|---|---|---|
| Show charts for blinking LEDs | off | without charts, labels come and go immediately with the light |
| Track the surroundings | on | finds blinking LEDs again after the camera moved; only works with charts |
| Show the tracking in the picture | off | |
| Show fps counter | off | |
| Show performance | off | time per picture on CPU and GPU, skipped pictures |
| Show brightness slider on the main screen | on | |
| Brightness | 10% | only if the camera supports it |
| Camera | rear camera | the recommended one is marked |

Settings are stored in the browser's `localStorage` under `led-detector:`.

## Limits

- White LEDs get no label, because lamps, reflections and overexposed LEDs look white, too.
- Purple and turquoise are ignored.
- LEDs that are very close together and on at the same time can blend into one color.
- Brightly colored objects can get a label.
- Orange and yellow were only tested with simulated pictures so far.

Do not rely on it where a wrong color would be dangerous.

## How it works

A WebGL2 shader looks at every pixel, keeps the ones that are bright and strongly colored, and sums them up in cells of 8 × 8 px.
JavaScript joins neighboring cells to LEDs and recognizes them again from picture to picture.
A second shader compares the edges of two pictures to measure how far the camera moved.

| File | Purpose |
|---|---|
| `index.html` | page, settings and drawing |
| `camera.js` | opens and recommends cameras |
| `i18n.js` | picks the language and translates |
| `languages/` | texts in every language |
| `gpu.js` | shaders |
| `leds.js` | finds LEDs, follows them and notices blinking; contains the color limits |
| `motion.js` | camera movement from the shader's result |
| `points.js` | shows the tracking in the picture |
| `layout.js` | places labels so that they do not overlap |
| `manifest.webmanifest`, `icons/` | make the page installable as an app |
| `sw.js` | keeps a copy of all files for use without internet; new files have to be added to its list |
| `version.txt` | GitHub Pages puts the commit into it, for the version in the settings dialog |
| `partials/` | content of the settings dialog |

## Development

There is no build step. Serve the folder with any static server, e.g. `http-server -c-1 -p 8080`, and open it via `localhost`:
the camera only works there or via HTTPS.

To try it on an Android phone via USB, run `adb reverse tcp:8080 tcp:8080` and open `http://localhost:8080` on the phone.

All dependencies are stored in `vendor/`. To update one, replace its files.

| Dependency | Version | Used for |
|---|---|---|
| [Basecoat](https://basecoatui.com) | 1.5.1 | styles |
| [htmx](https://htmx.org) | 2.0.11 | loading the settings dialog from `partials/` |

## License

[MIT](LICENSE). The files in `vendor/` have their own licenses.
