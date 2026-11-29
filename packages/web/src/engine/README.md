# engine

## Overview

`PlaybackEngine` implementation over the browser's media stack.

## Components

| Component | Responsibility |
|-----------|----------------|
| [AudioLoadError.ts](AudioLoadError.ts) | Raised when the browser cannot open or decode the audio |
| [HtmlAudioPlaybackEngine.ts](HtmlAudioPlaybackEngine.ts) | `PlaybackEngine` over a detached `HTMLAudioElement`, reporting positions every animation frame |
