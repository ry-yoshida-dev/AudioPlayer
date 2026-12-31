from typing import ClassVar

from audio_handler import AudioBackend


class SupportedExtensions:
    """
    File extensions a library lists as tracks for each decoding backend.
    """

    _SOUNDFILE: ClassVar[frozenset[str]] = frozenset(
        {".wav", ".flac", ".ogg", ".oga", ".opus", ".mp3", ".aif", ".aiff"}
    )
    _TORCHCODEC: ClassVar[frozenset[str]] = _SOUNDFILE | frozenset(
        {".m4a", ".aac", ".wma", ".mp4", ".mov", ".mkv", ".webm", ".avi"}
    )

    @classmethod
    def get_extensions(cls, backend: AudioBackend) -> frozenset[str]:
        """
        Return the lower-case extensions, with leading dots, a backend decodes.

        Parameters
        ----------
        backend : AudioBackend
            Backend the library decodes with.

        Returns
        -------
        frozenset[str]
            Extensions such as ``".flac"``; torchcodec adds video containers,
            whose audio stream is played.
        """
        match backend:
            case AudioBackend.SOUNDFILE:
                return cls._SOUNDFILE
            case AudioBackend.TORCHCODEC:
                return cls._TORCHCODEC
