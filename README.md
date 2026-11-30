# AudioPlayer

## Overview

AudioPlayer plays audio files in the browser with play/pause, a seek bar and a pitch-preserving speed control. A
Python server decodes the files with [AudioHandler](https://github.com/ry-yoshida-dev/AudioHandler) and streams any
byte range of them as 16-bit PCM WAV. The browser seeks with HTTP range requests and never downloads a whole file,
and every format AudioHandler reads plays, including the audio track of videos with the torchcodec backend.

| Package | Role |
|---------|------|
| [packages/core](packages/core) | Platform-independent player: playback state machine, engine contract, clock text |
| [packages/web](packages/web) | React DOM `AudioPlayer` over `HTMLAudioElement` |
| [servers/python](servers/python) | HTTP server listing a directory's audio files and streaming them as seekable WAV |
| [examples/web](examples/web) | Demo page playing the server's tracks |

## Installation

```bash
npm install
npm run build
cd servers/python && uv sync
```

Add `--extra torchcodec` to `uv sync` for the torchcodec backend, which needs the system FFmpeg.

## Usage

```bash
uv run --directory servers/python audio-player-server ~/Music --port 8000
npm run dev --workspace examples/web
```

Then open the URL Vite prints. In your own React app, install both packages from a GitHub release in one command,
since `@audio-player/web` depends on `@audio-player/core`, which is not on the npm registry:

```bash
release=https://github.com/ry-yoshida-dev/AudioPlayer/releases/download/v0.1.0
npm install "${release}/audio-player-core-0.1.0.tgz" "${release}/audio-player-web-0.1.0.tgz"
```

Then render the player:

```tsx
import { AudioPlayer } from "@audio-player/web";

<AudioPlayer source="/api/tracks/audio?id=album%2Fintro.flac" />;
```

## Development

GitHub Actions runs the npm `test`, `typecheck`, `lint` and `format:check` scripts, plus ruff, mypy, basedpyright and
pytest for [servers/python](servers/python), on every push and pull request.
Pushing a `v*` tag whose version every package under [packages](packages) carries runs the same npm checks and attaches
the packed packages (`audio-player-core-<version>.tgz`, `audio-player-web-<version>.tgz`) to a GitHub release, for apps
that install them from the release URL.
