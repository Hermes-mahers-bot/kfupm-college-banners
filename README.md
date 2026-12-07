# KFUPM college banners

Standalone animated college banners built with **three.js WebGL**, plain CSS and ES modules. No framework, no build step. Each KFUPM college gets its own 3D scene, with the official college palette and name.

## Live demo

- Demo: https://banners.istahdith.com/demo/
- Preview video: `media/college-banners.mp4`

## Use it in another site

Copy the `src/` and `vendor/` folders together — `src/banner.js` imports the vendored three.js module from `../vendor/three.module.js`.

```html
<link rel="stylesheet" href="/college-banners/src/banner.css">

<div class="college-banner" data-college-banner data-college="CCM"></div>

<script type="module" src="/college-banners/src/banner.js"></script>
```

That is the whole integration. The script finds every `[data-college-banner]` at load, draws the matching banner and resizes it with the container.

### Explicit mount (when you need the handle)

```js
import { createCollegeBanner } from './src/banner.js';

const banner = createCollegeBanner(el, 'CEP', { name: 'Engineering & Physics' });
// later
banner.destroy();
```

## Supported colleges

| Code | Name |
| --- | --- |
| `CCM` | Computing & Mathematics |
| `CEP` | Engineering & Physics |
| `CCH` | Chemistry & Materials |
| `CDB` | Design & Built Environment |
| `KBS` | KFUPM Business School |
| `CPG` | Petroleum Engineering & Geosciences |
| `CGS` | General Studies (generic fallback) |

Unknown codes render the generic fallback in the CCM palette. `data-name` or `options.name` overrides the printed name.

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | string | college name | Text over the banner |
| `manual` | boolean | `false` | Do not start the render loop; drive it with `drawAt(ms)` |
| `collegeCode` | string | `CCM` | One of the supported codes |

The container controls the size. Set `--banner-height` on the banner element:

```css
.college-banner { --banner-height: 82px; }
```

On narrow screens the component switches to 82px and a smaller title. `prefers-reduced-motion: reduce` renders a static frame.

## API

`createCollegeBanner(container, collegeCode?, options?)` returns:

- `destroy()` / `dispose()` — stops the animation, disconnects resize observation and removes the canvas and title
- `drawAt(ms)` — renders a single frame at `ms` (used for deterministic video rendering)
- `canvas`, `title` — DOM nodes
- `code`, `name`, `palette` — resolved values

`mountBanners(root?)` mounts any new `[data-college-banner]` nodes inside `root`. The module auto-mounts on load.

## Demo and video

```bash
python3 -m http.server 8080
# open http://127.0.0.1:8080/demo/
```

`preview/grid.html` is the clean six-banner frame used for the video. `media/college-banners.mp4` is the 9.6-second H.264 run of the grid, pre-rendered frame-by-frame from the three.js scenes so the motion runs continuously to the end.

## Browser support

Any browser with WebGL, ES modules and `ResizeObserver` — current Chrome, Edge, Firefox and Safari. No polyfills included. The module uses the locally vendored three.js r169 build.

## License

MIT.
