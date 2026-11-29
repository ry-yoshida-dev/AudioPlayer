import logging
from functools import partial
from http.server import ThreadingHTTPServer

from .library.audio_library import AudioLibrary
from .request_handler import AudioRequestHandler

LOGGER: logging.Logger = logging.getLogger(__name__)


class AudioServer:
    """
    HTTP server streaming the tracks of an `AudioLibrary` to the AudioPlayer web UI.

    Each request runs on its own thread with its own reader, so a browser's
    overlapping range requests decode in parallel. The socket is bound on
    construction.

    Parameters
    ----------
    library : AudioLibrary
        Tracks to expose.
    host : str
        Interface to listen on; the default accepts local connections only.
    port : int
        Port to listen on; 0 picks a free port.

    Raises
    ------
    ValueError
        If `port` is outside 0 to 65535.
    """

    def __init__(self, library: AudioLibrary, host: str = "localhost", port: int = 8000) -> None:
        if not 0 <= port <= 65535:
            raise ValueError(f"port must be between 0 and 65535, given: {port}")
        self._http_server: ThreadingHTTPServer = ThreadingHTTPServer(
            (host, port), partial(AudioRequestHandler, library)
        )
        self._http_server.daemon_threads = True

    @property
    def port(self) -> int:
        """
        Return the port the server listens on.

        Returns
        -------
        int
            Bound port, resolved when 0 was requested.
        """
        return self._http_server.server_address[1]

    def serve_forever(self) -> None:
        """Serve until `shutdown` is called; blocks the calling thread."""
        LOGGER.info("Audio server listening on port %d", self.port)
        self._http_server.serve_forever()

    def shutdown(self) -> None:
        """Stop `serve_forever` and close the socket; call from another thread."""
        self._http_server.shutdown()
        self._http_server.server_close()
