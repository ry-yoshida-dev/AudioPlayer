import struct
from dataclasses import dataclass
from typing import ClassVar


@dataclass(frozen=True)
class WaveLayout:
    """
    Byte layout of a 16-bit PCM WAV file: a 44 byte header, then interleaved frames.

    Attributes
    ----------
    sample_rate : int
        Frames per second.
    channel_count : int
        Samples per frame.
    frame_count : int
        Number of frames in the data chunk.
    """

    HEADER_LENGTH: ClassVar[int] = 44
    BYTES_PER_SAMPLE: ClassVar[int] = 2
    _MAX_RIFF_LENGTH: ClassVar[int] = 0xFFFFFFFF

    sample_rate: int
    channel_count: int
    frame_count: int

    def __post_init__(self) -> None:
        """
        Validate the layout.

        Raises
        ------
        ValueError
            If a value is out of range, or the data does not fit the 4 GiB
            limit of a RIFF file.
        """
        if self.sample_rate < 1:
            raise ValueError(f"sample_rate must be at least 1, got {self.sample_rate}")
        if self.channel_count < 1:
            raise ValueError(f"channel_count must be at least 1, got {self.channel_count}")
        if self.frame_count < 0:
            raise ValueError(f"frame_count must be non-negative, got {self.frame_count}")
        if self.total_length - 8 > self._MAX_RIFF_LENGTH:
            raise ValueError(
                f"{self.frame_count} frames of {self.channel_count} channels exceed "
                + "the 4 GiB limit of a WAV file"
            )

    @property
    def frame_length(self) -> int:
        """
        Return the bytes of one interleaved frame.

        Returns
        -------
        int
            ``channel_count * BYTES_PER_SAMPLE``.
        """
        return self.channel_count * self.BYTES_PER_SAMPLE

    @property
    def data_length(self) -> int:
        """
        Return the bytes of the data chunk.

        Returns
        -------
        int
            ``frame_count * frame_length``.
        """
        return self.frame_count * self.frame_length

    @property
    def total_length(self) -> int:
        """
        Return the bytes of the whole file.

        Returns
        -------
        int
            Header and data.
        """
        return self.HEADER_LENGTH + self.data_length

    def header(self) -> bytes:
        """
        Return the RIFF, ``fmt `` and ``data`` chunk headers.

        Returns
        -------
        bytes
            The first `HEADER_LENGTH` bytes of the file.
        """
        return struct.pack(
            "<4sI4s4sIHHIIHH4sI",
            b"RIFF",
            self.total_length - 8,
            b"WAVE",
            b"fmt ",
            16,
            1,
            self.channel_count,
            self.sample_rate,
            self.sample_rate * self.frame_length,
            self.frame_length,
            self.BYTES_PER_SAMPLE * 8,
            b"data",
            self.data_length,
        )
