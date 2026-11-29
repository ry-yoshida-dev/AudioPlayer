# @audio-player/core

## Overview

Platform-independent audio player: no DOM and no React. It holds the playback state machine (play, pause, seek,
speed) and the `PlaybackEngine` contract that each platform implements over its native media stack.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src/player](src/player) | `PlaybackEngine` contract and `PlayerController` |
| [src/time](src/time) | `ClockFormatter` for position text |
| [src/event](src/event) | Listener sets and unsubscribe functions |
| [test](test) | Node test suites against a fake engine |

## Examples

```ts
const controller = new PlayerController({ engine });
await controller.load();
await controller.seekToSeconds(30);
controller.setPlaybackRate(1.5);
await controller.play();
controller.subscribe(() => console.log(controller.getSnapshot().positionSeconds));
```
