# @audio-player/web

## Overview

React DOM audio player built on `@audio-player/core`. The browser decodes and buffers the audio, fetching URLs with
HTTP range requests, so seeking never waits for a full download and speed changes keep the pitch. Sources are URLs,
such as tracks of the [AudioPlayer server](../../servers/python), or `File` objects picked by the user.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src/react](src/react) | `AudioPlayer`, its controls, hooks, icons and styles |
| [src/engine](src/engine) | `HtmlAudioPlaybackEngine` over `HTMLAudioElement` |
| [src/source](src/source) | `AudioSource`: URL or `Blob` |

## Examples

```tsx
<AudioPlayer
  source="/api/tracks/audio?id=intro.flac"
  initialPlaybackRate={1.25}
  playbackRateRange={new PlaybackRateRange(0.5, 3, 0.1)}
  labels={{ play: "再生", pause: "一時停止" }}
  onError={(error) => console.error(error)}
/>
```
