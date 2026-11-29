from pathlib import Path

import pytest
from audio_handler import AudioReaderFactory

from audio_player_server import AudioLibrary, TrackNotFoundError

from .conftest import SAMPLE_COUNT


def build_library(root: Path) -> AudioLibrary:
    return AudioLibrary(root, AudioReaderFactory())


class TestAudioLibrary:
    def test_lists_audio_files_only(self, library_root: Path) -> None:
        assert build_library(library_root).track_ids() == ["album/ramp.wav", "mono.flac"]

    def test_opens_a_track(self, library_root: Path) -> None:
        with build_library(library_root).open_reader("album/ramp.wav") as reader:
            assert reader.metadata.sample_count == SAMPLE_COUNT

    @pytest.mark.parametrize(
        "track_id",
        ["../outside.wav", "album/../../outside.wav", "notes.txt", "missing.wav", "album", ""],
    )
    def test_refuses_ids_naming_no_track(self, library_root: Path, track_id: str) -> None:
        with pytest.raises(TrackNotFoundError):
            build_library(library_root).open_reader(track_id)

    def test_refuses_absolute_paths(self, library_root: Path) -> None:
        with pytest.raises(TrackNotFoundError):
            build_library(library_root).open_reader(str(library_root.parent / "outside.wav"))

    def test_skips_links_leaving_the_root(self, library_root: Path) -> None:
        (library_root / "link.wav").symlink_to(library_root.parent / "outside.wav")
        library = build_library(library_root)
        assert "link.wav" not in library.track_ids()
        with pytest.raises(TrackNotFoundError):
            library.open_reader("link.wav")

    def test_rejects_missing_root(self, tmp_path: Path) -> None:
        with pytest.raises(NotADirectoryError):
            build_library(tmp_path / "missing")
