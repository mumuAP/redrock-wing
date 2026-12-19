[![Make the best flight game](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Rank](https://make.fun/badge/best-flight-game-20261219-1200/mumuAP/redrock-wing/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![Reward](https://make.fun/badge/best-flight-game-20261219-1200/mumuAP/redrock-wing/reward.svg)](https://make.fun)
[![License MIT](https://img.shields.io/badge/license-MIT-ffc34d)](LICENSE)

# Redrock Wing · 赤峡穿环

Fly No. 07, a cream and crimson stunt biplane, down a river canyon at sunset. Thread ten gold gates, then bring it home to the mesa on runway 36. A fast time helps, but a gentle landing can earn up to 3,000 points.

![Banking over Redrock Canyon](screenshots/1-cover-canyon-chase.jpg)

## First flight

Open [game/index.html](game/index.html) locally in a desktop browser with WebGL enabled. You can also serve the repository with `python -m http.server 8080 --bind 127.0.0.1` and open [the flight deck](http://127.0.0.1:8080/game/index.html). All scenery, aircraft, gauges and audio run locally.

Select **Start** or press Enter. Auto trim helps you follow the route when you release the controls. Use short rudder inputs to compensate for crosswind. Thread the inner 6 metres for a bullseye and keep within 16 metres to extend your combo. Each pass adds speed. Turn trim off with H for a 50% bonus on each full manual leg.

After gate ten, hold Ctrl for about a second to set roughly 20% throttle. Aim for 48–68 knots. Follow the amber approach lights, clear the green threshold and settle onto the centerline. Keep the wings level and the descent under 5 m/s. The landing grade accounts for sink rate, lateral offset, bank, heading and speed.

| Input | Action |
| --- | --- |
| W / S | Nose down / up |
| A / D | Bank left / right |
| Q / E | Yaw left / right |
| Shift / Ctrl or mouse wheel | Increase / decrease throttle |
| Space or click the sky | Short boost, costs half a charge |
| B | Hold airbrake |
| C | Chase / cockpit view |
| M | Toggle mouse steering. Move away from screen center to steer |
| H | Toggle automatic trim |
| P or Esc | Pause / resume |
| R | Restart |

![Final approach through gate ten](screenshots/2-cockpit-approach.jpg)

## Build the competition output

Use Node.js 22.18 or later. No npm install or network access is needed. Run `node main.ts` to copy the game and four JPEG captures to `/output` and write `dossier.json` with the original make.fun kit helper. To choose a fresh output directory in PowerShell, run

```powershell
$env:MAKEFUN_OUTPUT_DIR = Join-Path $env:TEMP 'redrock-output'
node main.ts
```

The flight model, environment, aircraft, instrumentation, sound and controls live under [game/src](game/src). The local [Three.js r160](game/vendor/THREE-LICENSE.txt) distribution retains its own MIT notice. Original code is available under the [MIT License](LICENSE).
