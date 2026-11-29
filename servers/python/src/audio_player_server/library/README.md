# library

## Overview

The directory of audio files a server exposes, and the track ids clients address them by.

## Components

| Component | Responsibility |
|-----------|----------------|
| [audio_library.py](audio_library.py) | `AudioLibrary`: lists the tracks under a root directory and opens their readers, refusing paths outside it |
| [supported_extensions.py](supported_extensions.py) | File extensions listed as tracks for each AudioHandler backend |
| [track_not_found_error.py](track_not_found_error.py) | Raised when a track id names no playable file inside the library |
