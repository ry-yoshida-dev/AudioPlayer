import pytest

from audio_player_server import ByteRange, RangeNotSatisfiableError


class TestByteRange:
    @pytest.mark.parametrize(
        ("header", "expected"),
        [
            ("bytes=0-", ByteRange(0, 1000)),
            ("bytes=0-1", ByteRange(0, 2)),
            ("bytes=100-199", ByteRange(100, 200)),
            ("bytes=900-5000", ByteRange(900, 1000)),
            ("bytes=-300", ByteRange(700, 1000)),
            ("bytes=-5000", ByteRange(0, 1000)),
            (" bytes=10-19 ", ByteRange(10, 20)),
        ],
    )
    def test_parse(self, header: str, expected: ByteRange) -> None:
        assert ByteRange.parse(header, 1000) == expected

    @pytest.mark.parametrize(
        "header",
        ["bytes=1000-", "bytes=200-100", "bytes=-0", "bytes=-", "items=0-1", "bytes=0-1,5-6", ""],
    )
    def test_parse_rejects(self, header: str) -> None:
        with pytest.raises(RangeNotSatisfiableError):
            ByteRange.parse(header, 1000)

    def test_whole(self) -> None:
        assert ByteRange.whole(44) == ByteRange(0, 44)
        assert ByteRange.whole(44).length == 44

    @pytest.mark.parametrize(("start", "stop"), [(-1, 4), (4, 4), (5, 4)])
    def test_rejects_invalid(self, start: int, stop: int) -> None:
        with pytest.raises(ValueError):
            ByteRange(start, stop)
