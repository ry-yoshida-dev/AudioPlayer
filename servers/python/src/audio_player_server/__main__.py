import argparse
import logging
from pathlib import Path

from audio_handler import AudioBackend, AudioReaderFactory

from .audio_server import AudioServer
from .library.audio_library import AudioLibrary


def main() -> None:
    """Serve a directory of audio files to the AudioPlayer web UI until interrupted."""
    parser = argparse.ArgumentParser(
        prog="audio-player-server",
        description=(
            "Serve the audio files under a directory, decoded by AudioHandler, as seekable "
            + "16-bit PCM WAV for the AudioPlayer web UI."
        ),
    )
    parser.add_argument("root", type=Path, help="directory searched recursively for audio files")
    parser.add_argument("--host", default="localhost", help="interface to listen on")
    parser.add_argument("--port", type=int, default=8000, help="port to listen on")
    parser.add_argument(
        "--backend",
        type=AudioBackend,
        choices=list(AudioBackend),
        default=AudioBackend.SOUNDFILE,
        help=(
            "decoder: soundfile (WAV, FLAC, OGG, MP3) or torchcodec (anything FFmpeg reads, "
            + "including the audio of videos; needs the torchcodec extra)"
        ),
    )
    arguments = parser.parse_args()
    root: Path = arguments.root
    host: str = arguments.host
    port: int = arguments.port
    backend: AudioBackend = arguments.backend

    logging.basicConfig(level=logging.INFO, format="%(message)s")
    # torch, the block type of the torchcodec backend, is an optional extra the checker may not see.
    factory = AudioReaderFactory(backend)  # pyright: ignore[reportUnknownVariableType]
    library = AudioLibrary(root, factory)  # pyright: ignore[reportUnknownArgumentType]
    server = AudioServer(library, host=host, port=port)
    logging.info("Serving %d tracks from %s", len(library.track_ids()), library.root)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        logging.info("Stopped")


if __name__ == "__main__":
    main()
