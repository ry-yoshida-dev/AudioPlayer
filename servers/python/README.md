# audio-player-server

## Overview

Python side of AudioPlayer. `AudioServer` lists the audio files under a directory and serves each as 16-bit PCM WAV,
decoding with AudioHandler only the frames a `Range` request covers.

| Route | Answer |
|-------|--------|
| `GET /api/tracks` | `{"tracks": [{"id": "album/intro.flac"}, ...]}`; ids are paths relative to the directory |
| `GET`/`HEAD /api/tracks/audio?id=<id>` | The track as `audio/wav`, `206 Partial Content` for a `Range` request |

Ids resolving outside the directory are refused. The server listens on `localhost` unless `--host` says otherwise.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src/audio_player_server](src/audio_player_server) | Server, request handler, library and WAV streaming |
| [tests](tests) | Range parsing, WAV encoding, library and end-to-end HTTP tests |
| [pyproject.toml](pyproject.toml) | Project and dependencies |

## Examples

```bash
uv sync
uv run audio-player-server ~/Music --port 8000 --backend soundfile
```

```python
from pathlib import Path

from audio_handler import AudioReaderFactory
from audio_player_server import AudioLibrary, AudioServer

AudioServer(
    AudioLibrary(Path("~/Music").expanduser(), AudioReaderFactory()), port=8000
).serve_forever()
```
