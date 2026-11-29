import io
from pathlib import Path

import numpy as np
import pytest
import soundfile
from audio_handler import AudioReader, AudioReaderFactory, AudioReadParameters, NumpyAudioBlock

from audio_player_server import ByteRange, WaveLayout, WaveStream

from .conftest import CHANNEL_COUNT, SAMPLE_COUNT, SAMPLE_RATE, stereo_ramp


def open_ramp(library_root: Path) -> AudioReader[NumpyAudioBlock]:
    factory = AudioReaderFactory()
    return factory.build(
        str(library_root / "album" / "ramp.wav"), AudioReadParameters(block_size=1)
    )


def whole_file(stream: WaveStream) -> bytes:
    return b"".join(stream.iter_bytes(ByteRange.whole(stream.layout.total_length)))


class TestWaveLayout:
    def test_lengths(self) -> None:
        layout = WaveLayout(sample_rate=48000, channel_count=2, frame_count=10)
        assert layout.frame_length == 4
        assert layout.data_length == 40
        assert layout.total_length == 84
        assert len(layout.header()) == WaveLayout.HEADER_LENGTH

    def test_rejects_files_over_four_gibibytes(self) -> None:
        with pytest.raises(ValueError, match="4 GiB"):
            WaveLayout(sample_rate=48000, channel_count=2, frame_count=2**30)


class TestWaveStream:
    def test_whole_file_decodes_to_the_source(self, library_root: Path) -> None:
        with open_ramp(library_root) as reader:
            stream = WaveStream(reader, chunk_frame_count=3000)
            encoded = whole_file(stream)
        assert len(encoded) == stream.layout.total_length
        samples, sample_rate = soundfile.read(io.BytesIO(encoded), dtype="float32")
        assert sample_rate == SAMPLE_RATE
        assert samples.shape == (SAMPLE_COUNT, CHANNEL_COUNT)
        np.testing.assert_allclose(samples.T, stereo_ramp(), atol=2 / 32767)

    @pytest.mark.parametrize(
        ("start", "stop"),
        [(0, 2), (0, 44), (10, 60), (44, 48), (45, 51), (1001, 13007), (80000, 80044)],
    )
    def test_ranges_match_the_whole_file(self, library_root: Path, start: int, stop: int) -> None:
        with open_ramp(library_root) as reader:
            stream = WaveStream(reader, chunk_frame_count=1000)
            expected = whole_file(stream)[start:stop]
            assert b"".join(stream.iter_bytes(ByteRange(start, stop))) == expected

    def test_rejects_ranges_past_the_end(self, library_root: Path) -> None:
        with open_ramp(library_root) as reader:
            stream = WaveStream(reader)
            with pytest.raises(ValueError):
                list(stream.iter_bytes(ByteRange(0, stream.layout.total_length + 1)))
