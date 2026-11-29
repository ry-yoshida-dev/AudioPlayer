import json
import threading
import urllib.error
import urllib.request
from collections.abc import Iterator
from http.client import HTTPResponse
from pathlib import Path
from urllib.parse import quote

import pytest
from audio_handler import AudioReaderFactory

from audio_player_server import AudioLibrary, AudioServer, WaveLayout

from .conftest import CHANNEL_COUNT, SAMPLE_COUNT

RAMP_LENGTH = WaveLayout.HEADER_LENGTH + SAMPLE_COUNT * CHANNEL_COUNT * 2


@pytest.fixture
def base_url(library_root: Path) -> Iterator[str]:
    server = AudioServer(AudioLibrary(library_root, AudioReaderFactory()), port=0)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    yield f"http://localhost:{server.port}"
    server.shutdown()
    thread.join()


def fetch(url: str, headers: dict[str, str] | None = None, method: str = "GET") -> HTTPResponse:
    request = urllib.request.Request(url, headers=headers or {}, method=method)
    response: HTTPResponse = urllib.request.urlopen(request, timeout=5)
    return response


def audio_url(base_url: str, track_id: str) -> str:
    return f"{base_url}/api/tracks/audio?id={quote(track_id)}"


def status_of(url: str, headers: dict[str, str] | None = None) -> int:
    with pytest.raises(urllib.error.HTTPError) as caught:
        fetch(url, headers)
    caught.value.close()
    return caught.value.code


class TestAudioServer:
    def test_lists_tracks(self, base_url: str) -> None:
        with fetch(f"{base_url}/api/tracks") as response:
            assert response.headers["Content-Type"] == "application/json"
            assert json.loads(response.read()) == {
                "tracks": [{"id": "album/ramp.wav"}, {"id": "mono.flac"}]
            }

    def test_serves_whole_track(self, base_url: str) -> None:
        with fetch(audio_url(base_url, "album/ramp.wav")) as response:
            assert response.status == 200
            assert response.headers["Content-Type"] == "audio/wav"
            assert response.headers["Accept-Ranges"] == "bytes"
            body = response.read()
        assert len(body) == RAMP_LENGTH
        assert body[:4] == b"RIFF"

    def test_serves_ranges(self, base_url: str) -> None:
        with fetch(audio_url(base_url, "album/ramp.wav")) as response:
            whole = response.read()
        with fetch(audio_url(base_url, "album/ramp.wav"), {"Range": "bytes=1000-1999"}) as response:
            assert response.status == 206
            assert response.headers["Content-Range"] == f"bytes 1000-1999/{RAMP_LENGTH}"
            assert response.headers["Content-Length"] == "1000"
            assert response.read() == whole[1000:2000]

    def test_head_sends_headers_only(self, base_url: str) -> None:
        with fetch(audio_url(base_url, "mono.flac"), method="HEAD") as response:
            assert response.headers["Content-Length"] == str(
                WaveLayout.HEADER_LENGTH + SAMPLE_COUNT * 2
            )
            assert response.read() == b""

    def test_unsatisfiable_range(self, base_url: str) -> None:
        url = audio_url(base_url, "album/ramp.wav")
        assert status_of(url, {"Range": f"bytes={RAMP_LENGTH}-"}) == 416

    @pytest.mark.parametrize(
        ("path", "expected_status"),
        [
            ("/api/tracks/audio?id=..%2Foutside.wav", 404),
            ("/api/tracks/audio?id=missing.wav", 404),
            ("/api/tracks/audio", 400),
            ("/api/tracks/audio?id=mono.flac&id=album%2Framp.wav", 400),
            ("/api/unknown", 404),
        ],
    )
    def test_error_statuses(self, base_url: str, path: str, expected_status: int) -> None:
        assert status_of(f"{base_url}{path}") == expected_status
