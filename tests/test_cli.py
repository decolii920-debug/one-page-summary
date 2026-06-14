import pytest

from study_09.cli import build_parser, main


def test_greet_prints_name(capsys: pytest.CaptureFixture[str]) -> None:
    exit_code = main(["greet", "World"])
    captured = capsys.readouterr()

    assert exit_code == 0
    assert captured.out.strip() == "Hello, World!"


def test_missing_command_errors(capsys: pytest.CaptureFixture[str]) -> None:
    with pytest.raises(SystemExit):
        main([])


def test_serve_subcommand_registered() -> None:
    parser = build_parser()
    args = parser.parse_args(["serve", "--host", "0.0.0.0", "--port", "9000"])
    assert args.command == "serve"
    assert args.host == "0.0.0.0"
    assert args.port == 9000
    assert args.reload is False
