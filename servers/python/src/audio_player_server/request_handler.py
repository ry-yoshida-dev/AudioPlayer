import json
import logging
import socket
import socketserver
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlsplit

from .library.audio_library import AudioLibrary
from .library.track_not_found_error import TrackNotFoundError
from .streaming.byte_range import ByteRange
from .streaming.range_not_satisfiable_error import RangeNotSatisfiableError
from .streaming.wave_stream import WaveStream

LOGGER: logging.Logger = logging.getLogger(__name__)


class AudioRequestHandler(BaseHTTPRequestHandler):
    """
    Answers the HTTP API of the AudioPlayer server for one connection.

    ``GET /api/tracks`` lists the library as ``{"tracks": [{"id": ...}]}``, and
    ``GET`` or ``HEAD /api/tracks/audio?id=<track id>`` serves a track as
    16-bit PCM WAV, honoring single ``Range`` requests so that browsers seek
    without downloading the whole file.

    Parameters
    ----------
    library : AudioLibrary
        Tracks the server exposes.
    request : socket.socket
        Connected socket.
    client_address : tuple[str, int]
        Address of the client.
    server : socketserver.BaseServer
        Server that accepted the connection.
    """

    TRACKS_PATH: str = "/api/tracks"
    AUDIO_PATH: str = "/api/tracks/audio"
    protocol_version: str = "HTTP/1.1"

    def __init__(
        self,
        library: AudioLibrary,
        request: socket.socket,
        client_address: tuple[str, int],
        server: socketserver.BaseServer,
    ) -> None:
        # The base constructor handles the request, so the library must be set first.
        self._library: AudioLibrary = library
        super().__init__(request, client_address, server)

    def do_GET(self) -> None:
        """Answer a GET request."""
        self._dispatch(is_body_sent=True)

    def do_HEAD(self) -> None:
        """Answer a HEAD request with the headers a GET would send."""
        self._dispatch(is_body_sent=False)

    def log_message(self, format: str, *args: object) -> None:  # noqa: A002
        """
        Log each request at debug level instead of writing to stderr.

        Parameters
        ----------
        format : str
            Printf-style message template.
        *args : object
            Values of the template.
        """
        LOGGER.debug("%s " + format, self.address_string(), *args)

    def _dispatch(self, is_body_sent: bool) -> None:
        url = urlsplit(self.path)
        try:
            match url.path:
                case self.TRACKS_PATH:
                    self._send_track_list(is_body_sent)
                case self.AUDIO_PATH:
                    track_ids = parse_qs(url.query).get("id", [])
                    if len(track_ids) != 1:
                        self._send_error_json(
                            HTTPStatus.BAD_REQUEST, "Pass exactly one id", is_body_sent
                        )
                        return
                    self._send_audio(track_ids[0], is_body_sent)
                case _:
                    self._send_error_json(
                        HTTPStatus.NOT_FOUND, f"No route {url.path}", is_body_sent
                    )
        except TrackNotFoundError as error:
            self._send_error_json(HTTPStatus.NOT_FOUND, str(error), is_body_sent)
        except (BrokenPipeError, ConnectionResetError):
            # Browsers drop range responses they no longer need, for example after a seek.
            self.close_connection = True

    def _send_track_list(self, is_body_sent: bool) -> None:
        body = json.dumps({"tracks": [{"id": track_id} for track_id in self._library.track_ids()]})
        self._send_json(HTTPStatus.OK, body, is_body_sent)

    def _send_audio(self, track_id: str, is_body_sent: bool) -> None:
        with self._library.open_reader(track_id) as reader:
            stream = WaveStream(reader)
            total_length = stream.layout.total_length
            range_header = self.headers.get("Range")
            try:
                byte_range = (
                    ByteRange.whole(total_length)
                    if range_header is None
                    else ByteRange.parse(range_header, total_length)
                )
            except RangeNotSatisfiableError as error:
                self._send_error_json(
                    HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE,
                    str(error),
                    is_body_sent,
                    {"Content-Range": f"bytes */{total_length}"},
                )
                return
            if range_header is None:
                self.send_response(HTTPStatus.OK)
            else:
                self.send_response(HTTPStatus.PARTIAL_CONTENT)
                self.send_header(
                    "Content-Range",
                    f"bytes {byte_range.start}-{byte_range.stop - 1}/{total_length}",
                )
            self.send_header("Accept-Ranges", "bytes")
            self._send_body_headers("audio/wav", byte_range.length)
            if not is_body_sent:
                return
            for piece in stream.iter_bytes(byte_range):
                self.wfile.write(piece)

    def _send_error_json(
        self,
        status: HTTPStatus,
        message: str,
        is_body_sent: bool,
        extra_headers: dict[str, str] | None = None,
    ) -> None:
        self._send_json(status, json.dumps({"error": message}), is_body_sent, extra_headers)

    def _send_json(
        self,
        status: HTTPStatus,
        body: str,
        is_body_sent: bool,
        extra_headers: dict[str, str] | None = None,
    ) -> None:
        encoded = body.encode()
        self.send_response(status)
        for name, value in (extra_headers or {}).items():
            self.send_header(name, value)
        self._send_body_headers("application/json", len(encoded))
        if is_body_sent:
            self.wfile.write(encoded)

    def _send_body_headers(self, content_type: str, content_length: int) -> None:
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(content_length))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
