# LED Color Detector

Point your camera at a device and see the color of its status LEDs as text, e.g. "Red" or "Green".
Made for people who are color blind. Runs entirely in the browser: https://mtillmann.github.io/led-color-detector/

No picture leaves your device.

The app uses the language of your device. It knows English, German, French, Spanish, Italian, Portuguese, Dutch, Polish, Swedish, Danish, Norwegian, Finnish, Turkish, Russian, Ukrainian, Czech, Arabic, Hindi, Indonesian, Vietnamese, Chinese, Japanese, and Korean.
You can also choose the language in the settings.

## In other languages

- Deutsch: **LED-Farberkenner**. Richte die Kamera auf ein Gerät und lies die Farbe seiner Status-LEDs als Text. Für farbenblinde Menschen.
- Français: **Détecteur de couleur de LED**. Pointez la caméra vers un appareil et lisez la couleur de ses voyants LED sous forme de texte. Pour les personnes daltoniennes.
- Español: **Detector de color de LED**. Apunta la cámara a un aparato y lee como texto el color de sus LED de estado. Para personas daltónicas.
- Italiano: **Rilevatore di colore dei LED**. Punta la fotocamera su un dispositivo e leggi come testo il colore dei suoi LED di stato. Per persone daltoniche.
- Português: **Detector de cor de LEDs**. Aponte a câmera para um aparelho e leia em texto a cor dos LEDs de status. Para pessoas daltônicas.
- Nederlands: **Led-kleurherkenner**. Richt de camera op een apparaat en lees de kleur van de statusleds als tekst. Voor kleurenblinde mensen.
- Polski: **Wykrywacz kolorów diod LED**. Skieruj kamerę na urządzenie i odczytaj kolor jego diod jako tekst. Dla daltonistów.
- Svenska: **Färgdetektor för lysdioder**. Rikta kameran mot en enhet och läs färgen på dess lysdioder som text. För färgblinda.
- Dansk: **LED-farvedetektor**. Ret kameraet mod en enhed, og læs farven på dens LED'er som tekst. Til farveblinde.
- Norsk: **Fargedetektor for lysdioder**. Rett kameraet mot en enhet og les fargen på lysdiodene som tekst. For fargeblinde.
- Suomi: **Ledien väritunnistin**. Suuntaa kamera laitteeseen ja lue sen merkkiledien väri tekstinä. Värisokeille.
- Türkçe: **LED renk algılayıcı**. Kamerayı bir cihaza tutun ve durum LED'lerinin rengini metin olarak okuyun. Renk körü kişiler için.
- Русский: **Определитель цвета светодиодов**. Наведите камеру на устройство и прочитайте цвет его индикаторов в виде текста. Для людей с дальтонизмом.
- Українська: **Визначник кольору світлодіодів**. Наведіть камеру на пристрій і прочитайте колір його індикаторів у вигляді тексту. Для людей із дальтонізмом.
- Čeština: **Detektor barev LED**. Namiřte kameru na zařízení a přečtěte si barvu jeho stavových LED jako text. Pro barvoslepé.
- العربية: **كاشف ألوان مصابيح LED**. وجّه الكاميرا نحو جهاز واقرأ لون مصابيح الحالة فيه كنص. للأشخاص المصابين بعمى الألوان.
- हिन्दी: **LED रंग पहचानकर्ता**. कैमरे को किसी डिवाइस की ओर करें और उसकी स्टेटस LED का रंग टेक्स्ट में पढ़ें। कलर ब्लाइंड लोगों के लिए।
- Bahasa Indonesia: **Pendeteksi warna LED**. Arahkan kamera ke perangkat dan baca warna LED statusnya sebagai teks. Untuk orang buta warna.
- Tiếng Việt: **Nhận diện màu đèn LED**. Hướng camera vào thiết bị và đọc màu đèn LED trạng thái dưới dạng chữ. Dành cho người mù màu.
- 中文: **LED 颜色识别器**. 将摄像头对准设备，即可以文字形式读出状态指示灯的颜色。为色盲人士设计。
- 日本語: **LED カラー検出器**. カメラを機器に向けると、ステータス LED の色を文字で読めます。色覚特性のある方のために。
- 한국어: **LED 색상 감지기**. 카메라로 기기를 비추면 상태 LED의 색을 글자로 읽을 수 있습니다. 색맹인 분들을 위한 앱입니다.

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
| Make colors audible | off | plays a sound or says "Green" when a light goes on and "Green, Green, Green" when it starts to blink, e.g. to hear whether pairing worked; keeps the screen on |
| Output | voice | voice, tones or melodies; each color has its own sound, which plays every time the light goes on |
| Reaction | normal | how long to wait before something is heard: fast, normal or calm |
| Drag a frame to only watch that area | on | drag over the picture; lights outside the frame are ignored, the X or a double tap removes it |
| Show charts for blinking LEDs | off | without charts, labels come and go immediately with the light |
| Track the surroundings | on | finds blinking LEDs again after the camera moved; only works with charts |
| Show the tracking in the picture | off | |
| Show fps counter | off | |
| Show performance | off | time per picture on CPU and GPU, skipped pictures |
| Show brightness slider on the main screen | on | |
| Brightness | 10% | only if the camera supports it |
| Camera | rear camera | the recommended one is marked |
| Notices | bottom | where small notices appear |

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
| `frame.js` | frame that limits the detection |
| `toast.js` | small notices |
| `sounds.js` | plays a sound for each color |
| `speech.js` | says the colors aloud |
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
