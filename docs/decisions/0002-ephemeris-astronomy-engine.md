# 0002 · astronomy-engine for ephemerides

## Context
The engine needs planet positions, speeds, lunations and eclipses for any date between roughly 1900 and 2100. The common choices are the Swiss Ephemeris (very accurate, AGPL or a paid commercial license, native or WASM build) and `astronomy-engine` (MIT, pure JavaScript, about one arcminute of accuracy).

## Decision
Use `astronomy-engine`. Implement houses (Placidus, whole sign) in our own code from local sidereal time and obliquity. Chiron, which `astronomy-engine` does not cover, is optional and may come from a small orbital-elements table.

## Consequences
- MIT license keeps the project free to reuse.
- One arcminute is far below the orbs used for transits; reference tests (milestone 1) hold the accuracy to that bound.
- If higher precision is ever required, the calculation layer can swap in Swiss Ephemeris behind the same functions, with the licensing implications documented.
