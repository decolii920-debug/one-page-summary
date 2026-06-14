# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Study-09 is a Python 3.11+ CLI tool. Dependencies and the virtual environment are managed with **uv**; the build backend is **hatchling**. Project metadata, dev dependencies, pytest, and ruff are all configured in `pyproject.toml` — there is no `requirements.txt` or `setup.py`.

## Commands

All commands assume `uv` is installed and run from the repo root.

- Install / sync the environment (creates `.venv/`, installs the package editable, installs dev deps):
  `uv sync`
- Run the CLI:
  `uv run study-09 <subcommand> [...]`  (e.g. `uv run study-09 greet World`)
- Run the CLI as a module:
  `uv run python -m study_09 <subcommand>`
- Run all tests: `uv run pytest`
- Run a single test: `uv run pytest tests/test_cli.py::test_greet_prints_name`
- Lint: `uv run ruff check .`
- Format: `uv run ruff format .`
- Add a runtime dependency: `uv add <package>`
- Add a dev dependency: `uv add --dev <package>`

## Architecture

The package uses a **src layout** (`src/study_09/`) so the installed package — not the working tree — is what `import study_09` resolves to. This prevents accidentally importing un-installed code during tests.

The CLI is built around `argparse` subparsers and a `func`-dispatch pattern:

- `cli.build_parser()` constructs the parser and attaches each subcommand's handler via `set_defaults(func=...)`.
- `cli.main(argv)` parses args, then dispatches to `args.func(args)` and returns its int exit code.
- `__main__.py` lets `python -m study_09` work; the `study-09` console script (declared under `[project.scripts]` in `pyproject.toml`) points at `cli:main`.

To add a new subcommand: write a `cmd_<name>(args) -> int` handler, register it inside `build_parser()` with its own subparser, and add a test in `tests/`. Keep handlers returning an int — `main` propagates that as the process exit code.
