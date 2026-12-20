[![Make the best flight game](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Rank](https://make.fun/badge/best-flight-game-20261219-1200/mumuAP/redrock-wing/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Reward](https://make.fun/badge/best-flight-game-20261219-1200/mumuAP/redrock-wing/reward.svg)](https://make.fun)
[![License MIT](https://img.shields.io/badge/license-MIT-ffc34d)](LICENSE)

# Redrock Wing · 赤峡穿环

Choose a plane, thread the sandstone arch and race the river to runway 36. Carry mail across the canyon, skim the river to fight ridge fires or climb the thermal relay. Five scored flights and one endless course share the same valley.

![Banking over Redrock Canyon](screenshots/1-cover-canyon-chase.jpg)

## Choose a sortie

| Route | Objective |
| --- | --- |
| Sunset Mail Drop | Ten gold gates, three riverside post offices and one mesa landing. Follow orange smoke through the arch. |
| Canyon Firewatch Water-Bomber | Fly fourteen gates in a thunderstorm. Refill on three low passes and extinguish three ridge fires. |
| Monsoon Crosswind Express | Twelve gates at altitude. Pick a fire for your one starting tank and counter the shifting wind on final. |
| Twilight Starlight Mail | Deliver by moonlight through twelve cyan gates. Follow the strobes and rotating searchlight home. |
| Alpine Thermal Relay | Climb in the three marked updrafts on a twelve-gate high route. Descend below the arch before climbing again. |
| Endless Rush | Survive successive sectors of nine generated gates. Ride stronger thermals, refuel on each pass and set a distance or combo record. |

![A crosswind approach in the Canyon Dart](screenshots/3-twilight-storm-sortie.jpg)

## First flight

Open [game/index.html](game/index.html) locally in a desktop browser with WebGL enabled. You can also serve the repository with `python -m http.server 8080 --bind 127.0.0.1` and open [the flight deck](http://127.0.0.1:8080/game/index.html). All scenery, aircraft, gauges and audio run locally.

Use the two arrow selectors to change route and aircraft. The **Redrock Stearman** rolls fastest, the **Canyon Dart Mk.IV** has the highest top speed and the high-wing **Mesa Bush-Hauler** has the lowest stall speed and best crosswind stability. Toggle nine independent parts in the hangar. The supercharger, high-lift flaps, tip tanks, gyro avionics, heavy gear and carbon prop tune handling and performance. The ram scoop fills faster, the steerable chute reduces drift and the diffuser widens the water pattern.

Select **Start** or press Enter. Auto trim helps you follow the route when you release the controls. Use short rudder inputs to compensate for crosswind. Thread the inner 6 metres for a bullseye and keep within 16 metres to extend your combo. Each pass adds speed. Turn trim off with H for a 50% bonus on each full manual leg.

The heading-up radar traces the river, the next two gates, orange thermal zones and runway 36. Watch WIND, G load and VSI in feet per minute. A sustained high angle of attack or low airspeed can stall the wings. Lower the nose, level out and add power to recover.

After the last gate, cycle F to LDG and reduce power to the LDG THR percentage shown for your aircraft and installed parts. Aim for 48–68 knots. Follow the ILS localizer and glideslope bars toward the center. Two red and two white lights mark the approach slope. Level the wings, ease the nose up and brake on the asphalt. High sink rates can cause a bounce or a hard landing.

## Delivery and rescue

**Mail** — Follow the red-and-white radar targets. Approach 9–125 metres above a pad and watch for DROP READY. Press **X** or click the drop button as the countdown reaches ◎. A steerable parachute glides toward the pad. Wind and release timing affect the landing. Inside 10 metres earns BULLSEYE and within 25 metres earns ON TARGET.

**Firewatch** — Stay over the river below 60 ft and above 39 kt until WATER fills. Orange triangles mark fires. Release with **X** or the water button when the aiming cue appears. You need at least 35% water. A larger load covers more ground. Watch for white steam and a radar check mark after the water lands.

Complete one, two or three objectives for a bronze, silver or gold operations medal. Each success extends the combo. Landing is graded separately.

## Debrief and replay

The report plots altitude in cyan and speed in gold on independent scales. Dots mark gates and mission events. **Replay** flies the recorded route in 3D. Drag the timeline to inspect a drop or touchdown, use Space to pause and Esc to return. Replay is held in memory until you leave the report.

The browser saves each aircraft's installed parts and each route's best score, medals, objective count and peak combo in localStorage. Repeat a timed route to see a ghost split against your highest scoring flight. A negative split means you were faster at that gate. The report compares the final gate. Endless saves distance and awards bronze, silver and gold at 9, 18 and 30 gates. Use the same browser profile and origin to resume your career.

| Input | Action |
| --- | --- |
| W / S | Nose down / up |
| A / D | Bank left / right |
| Q / E | Yaw left / right |
| Shift / Ctrl or mouse wheel | Increase / decrease throttle |
| Space or click the sky | Short boost, costs half a charge |
| X or drop button | Release a parcel or dump the water tank |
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
