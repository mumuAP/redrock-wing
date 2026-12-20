[![Make the best flight game](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Rank](https://make.fun/badge/best-flight-game-20261219-1200/mumuAP/redrock-wing/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Reward](https://make.fun/badge/best-flight-game-20261219-1200/mumuAP/redrock-wing/reward.svg)](https://make.fun)
[![License MIT](https://img.shields.io/badge/license-MIT-ffc34d)](LICENSE)

# Redrock Wing · 赤峡穿环

Choose a plane, thread the sandstone arch and race the river to runway 36. Three scored sorties share the canyon with an endless survival course. Chase a faster split or trade speed for a smooth touchdown and a 300-point flare bonus.

![Banking over Redrock Canyon](screenshots/1-cover-canyon-chase.jpg)

## Choose a sortie

| Route | Objective |
| --- | --- |
| Redrock Sunset Run | Follow ten gold gates through the arch and over the trestle. Land on the mesa. |
| Monsoon Crosswind Express | Fly twelve gates through rain, lightning and gusts. Counter drift on final. |
| Twilight Starlight Mail | Drop low over the river, climb through twelve cyan gates and follow the strobes and rotating searchlight home. |
| Endless Canyon Rush | Survive successive sectors of nine generated gates. Ride stronger thermals, refuel on each pass and set a distance or combo record. |

![A crosswind approach in the Canyon Dart](screenshots/3-twilight-storm-sortie.jpg)

## First flight

Open [game/index.html](game/index.html) locally in a desktop browser with WebGL enabled. You can also serve the repository with `python -m http.server 8080 --bind 127.0.0.1` and open [the flight deck](http://127.0.0.1:8080/game/index.html). All scenery, aircraft, gauges and audio run locally.

Use the two arrow selectors to change route and aircraft. The **Redrock Stearman** rolls fastest, the **Canyon Dart Mk.IV** has the highest top speed and the high-wing **Mesa Bush-Hauler** has the lowest stall speed and best crosswind stability. Toggle the supercharger, high-lift flaps, tip tanks, gyro avionics, heavy gear and carbon prop independently. Hover over a part for its effect.

Select **Start** or press Enter. Auto trim helps you follow the route when you release the controls. Use short rudder inputs to compensate for crosswind. Thread the inner 6 metres for a bullseye and keep within 16 metres to extend your combo. Each pass adds speed. Turn trim off with H for a 50% bonus on each full manual leg.

The heading-up radar traces the river, the next two gates, orange thermal zones and runway 36. Watch WIND, G load and VSI in feet per minute. A sustained high angle of attack or low airspeed can stall the wings. Lower the nose, level out and add power to recover.

After the last gate, cycle F to LDG and reduce power to the LDG THR percentage shown for your aircraft and installed parts. Aim for 48–68 knots. Follow the ILS localizer and glideslope bars toward the center. Two red and two white lights mark the approach slope. Level the wings, ease the nose up and brake on the asphalt. High sink rates can cause a bounce or a hard landing.

The browser saves each aircraft's installed parts and each route's best score, medal and peak combo in localStorage. Repeat a timed route to see the ghost split against your best scoring flight. Endless saves distance and awards bronze, silver and gold at 9, 18 and 30 gates. Use the same browser profile and origin to resume your career.

| Input | Action |
| --- | --- |
| W / S | Nose down / up |
| A / D | Bank left / right |
| Q / E | Yaw left / right |
| Shift / Ctrl or mouse wheel | Increase / decrease throttle |
| Space or click the sky | Short boost, costs half a charge |
| F | Cycle flaps through UP, T/O and LDG |
| B | Hold airbrake or wheel brakes |
| C | Chase / cockpit view |
| M | Toggle mouse steering. Move away from screen center to steer |
| H | Toggle automatic trim |
| P or Esc | Pause / resume |
| R | Restart |

![Final approach through gate ten](screenshots/2-cockpit-approach.jpg)

![Touchdown telemetry and medal](screenshots/4-landing-summary.jpg)

## Build the competition output

Use Node.js 22.18 or later. No npm install or network access is needed. Run `node main.ts` to copy the game and four JPEG captures to `/output` and write `dossier.json` with the original make.fun kit helper. To choose a fresh output directory in PowerShell, run

```powershell
$env:MAKEFUN_OUTPUT_DIR = Join-Path $env:TEMP 'redrock-output'
node main.ts
```

The flight model, environment, aircraft, instrumentation, sound and controls live under [game/src](game/src). The local [Three.js r160](game/vendor/THREE-LICENSE.txt) distribution retains its own MIT notice. Original code is available under the [MIT License](LICENSE).
