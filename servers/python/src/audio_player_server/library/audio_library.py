from pathlib import Path

from audio_handler import AudioReader, AudioReaderFactory, AudioReadParameters
from numpy.typing import ArrayLike

from .supported_extensions import SupportedExtensions
from .track_not_found_error import TrackNotFoundError


class AudioLibrary:
    """
    Audio files under one directory, addressed by track ids.

    A track id is the file's path relative to the root in POSIX form, such as
    ``"albums/intro.flac"``. Ids resolving outside the root, through ``..`` or
    symbolic links, name no track, so clients cannot read other files.

    Parameters
    ----------
    root : Path
        Directory searched recursively for audio files.
    reader_factory : AudioReaderFactory[ArrayLike]
        Builds the reader of each opened track; its backend decides which
        extensions are listed.

    Raises
    ------
    NotADirectoryError
        If `root` is not an existing directory.
    """

    # Readers are only used for random-access range reads, which ignore the block size.
    _READ_PARAMETERS: AudioReadParameters = AudioReadParameters(block_size=4096)

    def __init__(self, root: Path, reader_factory: AudioReaderFactory[ArrayLike]) -> None:
        if not root.is_dir():
            raise NotADirectoryError(f"Audio library root is not a directory: {root}")
        self._root: Path = root.resolve()
        self._reader_factory: AudioReaderFactory[ArrayLike] = reader_factory
        self._extensions: frozenset[str] = SupportedExtensions.get_extensions(
            reader_factory.backend
        )

    @property
    def root(self) -> Path:
        """
        Return the resolved directory the library serves.

        Returns
        -------
        Path
            Absolute root directory.
        """
        return self._root

    def track_ids(self) -> list[str]:
        """
        Return the ids of every audio file under the root.

        Returns
        -------
        list[str]
            Track ids in lexicographic order.
        """
        return sorted(
            path.relative_to(self._root).as_posix()
            for path in self._root.rglob("*")
            if self._is_track(path)
        )

    def open_reader(self, track_id: str) -> AudioReader[ArrayLike]:
        """
        Open a reader of one track; the caller releases it.

        Parameters
        ----------
        track_id : str
            Id returned by `track_ids`.

        Returns
        -------
        AudioReader[ArrayLike]
            Reader of the track's samples.

        Raises
        ------
        TrackNotFoundError
            If the id names no audio file inside the root.
        """
        return self._reader_factory.build(str(self._resolve(track_id)), self._READ_PARAMETERS)

    def _resolve(self, track_id: str) -> Path:
        path = (self._root / track_id).resolve()
        if not self._is_track(path):
            raise TrackNotFoundError(f"No track with id {track_id!r}")
        return path

    def _is_track(self, path: Path) -> bool:
        return (
            path.suffix.lower() in self._extensions
            and path.is_file()
            and path.resolve().is_relative_to(self._root)
        )
