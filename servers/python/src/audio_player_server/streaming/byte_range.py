from __future__ import annotations

import re
from dataclasses import dataclass

from .range_not_satisfiable_error import RangeNotSatisfiableError

_RANGE_PATTERN: re.Pattern[str] = re.compile(r"bytes=(\d*)-(\d*)")


@dataclass(frozen=True)
class ByteRange:
    """
    Contiguous bytes ``[start, stop)`` of a resource.

    Attributes
    ----------
    start : int
        Offset of the first byte.
    stop : int
        Exclusive offset of the last byte.
    """

    start: int
    stop: int

    def __post_init__(self) -> None:
        """
        Validate the range.

        Raises
        ------
        ValueError
            If `start` is negative or `stop` is not greater than `start`.
        """
        if self.start < 0:
            raise ValueError(f"start must be non-negative, got {self.start}")
        if self.stop <= self.start:
            raise ValueError(f"stop ({self.stop}) must be greater than start ({self.start})")

    @property
    def length(self) -> int:
        """
        Return the number of bytes in the range.

        Returns
        -------
        int
            ``stop - start``.
        """
        return self.stop - self.start

    @classmethod
    def whole(cls, total_length: int) -> ByteRange:
        """
        Return the range covering a whole resource.

        Parameters
        ----------
        total_length : int
            Size of the resource in bytes.

        Returns
        -------
        ByteRange
            ``[0, total_length)``.
        """
        return cls(0, total_length)

    @classmethod
    def parse(cls, header: str, total_length: int) -> ByteRange:
        """
        Parse a single-range HTTP ``Range`` header, clamped to the resource.

        Parameters
        ----------
        header : str
            Header value, such as ``bytes=0-``, ``bytes=100-199`` or ``bytes=-500``.
        total_length : int
            Size of the resource in bytes.

        Returns
        -------
        ByteRange
            The requested bytes that exist.

        Raises
        ------
        RangeNotSatisfiableError
            If the header is malformed, asks for several ranges, or selects no
            byte of the resource.
        """
        match = _RANGE_PATTERN.fullmatch(header.strip())
        if match is None:
            raise RangeNotSatisfiableError(f"Unsupported Range header: {header!r}")
        first_text, last_text = match.group(1), match.group(2)
        if first_text == "" and last_text == "":
            raise RangeNotSatisfiableError(f"Range header names no byte: {header!r}")
        if first_text == "":
            suffix_length = int(last_text)
            if suffix_length == 0 or total_length == 0:
                raise RangeNotSatisfiableError(f"Range {header!r} selects no byte")
            return cls(max(total_length - suffix_length, 0), total_length)
        start = int(first_text)
        stop = total_length if last_text == "" else min(int(last_text) + 1, total_length)
        if start >= stop:
            raise RangeNotSatisfiableError(
                f"Range {header!r} lies outside the {total_length} byte resource"
            )
        return cls(start, stop)
