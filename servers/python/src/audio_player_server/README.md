# audio_player_server

## Overview

Package of the AudioPlayer server: the HTTP API, the library of audio files it exposes and their WAV encoding.

## Components

| Component | Responsibility |
|-----------|----------------|
| [\_\_main\_\_.py](__main__.py) | `audio-player-server` command line |
| [audio_server.py](audio_server.py) | `AudioServer`: threaded HTTP server over an `AudioLibrary` |
| [request_handler.py](request_handler.py) | `AudioRequestHandler`: routes of the HTTP API, including `Range` responses |
| [library](library) | Audio files under a root directory and their track ids |
| [streaming](streaming) | Byte ranges of decoded audio encoded as 16-bit PCM WAV |
