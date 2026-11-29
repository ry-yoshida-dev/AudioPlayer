# streaming

## Overview

Encoding of decoded audio as a seekable 16-bit PCM WAV file, and the HTTP byte ranges it is served in.

## Components

| Component | Responsibility |
|-----------|----------------|
| [byte_range.py](byte_range.py) | `ByteRange`: contiguous bytes of a resource, parsed from an HTTP `Range` header |
| [range_not_satisfiable_error.py](range_not_satisfiable_error.py) | Raised when a `Range` header selects no byte that can be sent |
| [wave_layout.py](wave_layout.py) | `WaveLayout`: header bytes and lengths of a 16-bit PCM WAV file |
| [wave_stream.py](wave_stream.py) | `WaveStream`: any byte range of the WAV file, decoding only the frames it covers |
