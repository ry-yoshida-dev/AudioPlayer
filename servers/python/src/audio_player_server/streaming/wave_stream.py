from collections.abc import Iterator

import numpy as np
from audio_handler import AudioReader
from numpy.typing import ArrayLike, NDArray

from .byte_range import ByteRange
from .wave_layout import WaveLayout


class WaveStream:
    """
    Any byte range of an audio file encoded as 16-bit PCM WAV, decoded on demand.

    Only the frames a range covers are decoded, so a player seeking through a
    long file reads only what it plays. The layout is fixed by the length the
    reader reports when the stream opens; frames past a stream end that
    decoding finds earlier are sent as silence, keeping the promised length.

    Parameters
    ----------
    reader : AudioReader[ArrayLike]
        Open reader of the audio file, of either AudioHandler backend; the
        caller releases it.
    chunk_frame_count : int
        Frames decoded and encoded per yielded chunk.

    Raises
    ------
    ValueError
        If `chunk_frame_count` is not positive, or the audio is too long for WAV.
    """

    def __init__(self, reader: AudioReader[ArrayLike], chunk_frame_count: int = 65536) -> None:
        if chunk_frame_count < 1:
            raise ValueError(f"chunk_frame_count must be at least 1, got {chunk_frame_count}")
        self._reader: AudioReader[ArrayLike] = reader
        self._chunk_frame_count: int = chunk_frame_count
        self._layout: WaveLayout = WaveLayout(
            sample_rate=reader.metadata.sample_rate,
            channel_count=reader.metadata.channel_count,
            frame_count=reader.metadata.sample_count,
        )

    @property
    def layout(self) -> WaveLayout:
        """
        Return the byte layout of the WAV file.

        Returns
        -------
        WaveLayout
            Sample rate, channels and length of the file.
        """
        return self._layout

    def iter_bytes(self, byte_range: ByteRange) -> Iterator[bytes]:
        """
        Yield the bytes of a range of the WAV file in order.

        Parameters
        ----------
        byte_range : ByteRange
            Bytes to produce.

        Yields
        ------
        bytes
            Consecutive pieces that together are exactly the range.

        Raises
        ------
        ValueError
            If the range runs past the end of the file.
        """
        if byte_range.stop > self._layout.total_length:
            raise ValueError(
                f"Range ends at byte {byte_range.stop}, past the "
                + f"{self._layout.total_length} byte file"
            )
        header_length = WaveLayout.HEADER_LENGTH
        if byte_range.start < header_length:
            yield self._layout.header()[byte_range.start : min(byte_range.stop, header_length)]
        if byte_range.stop <= header_length:
            return
        data_start = max(byte_range.start, header_length) - header_length
        data_stop = byte_range.stop - header_length
        frame_length = self._layout.frame_length
        first_frame = data_start // frame_length
        stop_frame = -(-data_stop // frame_length)
        for chunk_start in range(first_frame, stop_frame, self._chunk_frame_count):
            chunk_stop = min(chunk_start + self._chunk_frame_count, stop_frame)
            encoded = self._encode_frames(chunk_start, chunk_stop)
            chunk_offset = chunk_start * frame_length
            yield encoded[max(data_start - chunk_offset, 0) : data_stop - chunk_offset]

    def _encode_frames(self, start_frame: int, stop_frame: int) -> bytes:
        samples = np.zeros((self._layout.channel_count, stop_frame - start_frame), dtype=np.float32)
        decoded = self._decode_available(start_frame, stop_frame)
        samples[:, : decoded.shape[1]] = decoded
        pcm = np.round(np.clip(samples, -1.0, 1.0) * 32767.0).astype("<i2")
        # Transposing (channels, frames) gives the interleaved frame order of WAV.
        return pcm.T.tobytes()

    def _decode_available(self, start_frame: int, stop_frame: int) -> NDArray[np.float32]:
        available_stop = min(stop_frame, self._reader.metadata.sample_count)
        if available_stop <= start_frame:
            return np.zeros((self._layout.channel_count, 0), dtype=np.float32)
        try:
            block = self._reader.read_range(start_frame, available_stop)
        except IndexError:
            # Decoding found the stream ending before its reported length and shortened the
            # metadata; read what exists and leave the rest silent.
            return self._decode_available(start_frame, min(stop_frame, available_stop - 1))
        return np.asarray(block, dtype=np.float32)
