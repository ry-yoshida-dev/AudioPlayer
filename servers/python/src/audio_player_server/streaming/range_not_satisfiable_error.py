class RangeNotSatisfiableError(ValueError):
    """
    Raised when an HTTP ``Range`` header selects no byte the server can send.
    """
