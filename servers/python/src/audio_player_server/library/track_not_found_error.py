class TrackNotFoundError(LookupError):
    """
    Raised when a track id names no playable file inside the library.
    """
