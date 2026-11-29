# tests

## Overview

Unit tests of the range parsing and WAV encoding, and end-to-end tests of the HTTP API over a real socket.

## Components

| Component | Responsibility |
|-----------|----------------|
| [conftest.py](conftest.py) | Library fixture with generated WAV and FLAC tracks |
| [test_byte_range.py](test_byte_range.py) | `Range` header parsing and clamping |
| [test_wave_stream.py](test_wave_stream.py) | WAV header and arbitrary byte ranges against the decoded samples |
| [test_audio_library.py](test_audio_library.py) | Track listing and refusal of paths outside the root |
| [test_audio_server.py](test_audio_server.py) | HTTP routes, `Range` responses and error statuses |
