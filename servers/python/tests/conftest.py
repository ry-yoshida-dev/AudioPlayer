from pathlib import Path

import numpy as np
import pytest
import soundfile
from numpy.typing import NDArray

SAMPLE_RATE = 8000
SAMPLE_COUNT = 20000
CHANNEL_COUNT = 2


def stereo_ramp() -> NDArray[np.float32]:
    """Samples of the test track, shape (channels, samples): distinct per channel and sample."""
    ramp = np.linspace(-0.9, 0.9, SAMPLE_COUNT, dtype=np.float32)
    return np.stack([ramp, -ramp])


@pytest.fixture
def library_root(tmp_path: Path) -> Path:
    root = tmp_path / "library"
    (root / "album").mkdir(parents=True)
    soundfile.write(str(root / "album" / "ramp.wav"), stereo_ramp().T, SAMPLE_RATE, subtype="FLOAT")
    soundfile.write(str(root / "mono.flac"), stereo_ramp()[0], SAMPLE_RATE)
    (root / "notes.txt").write_text("not audio")
    (tmp_path / "outside.wav").write_bytes(b"")
    return root
