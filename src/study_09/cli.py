import argparse
from collections.abc import Sequence

from study_09 import __version__


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="study-09", description="Study-09 CLI")
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")

    subparsers = parser.add_subparsers(dest="command", required=True)

    greet = subparsers.add_parser("greet", help="Print a greeting")
    greet.add_argument("name", help="Name to greet")
    greet.set_defaults(func=cmd_greet)

    serve = subparsers.add_parser("serve", help="Run the AI search web UI")
    serve.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1)")
    serve.add_argument("--port", type=int, default=8000, help="Bind port (default: 8000)")
    serve.add_argument("--reload", action="store_true", help="Auto-reload on code changes")
    serve.set_defaults(func=cmd_serve)

    return parser


def cmd_greet(args: argparse.Namespace) -> int:
    print(f"Hello, {args.name}!")
    return 0


def cmd_serve(args: argparse.Namespace) -> int:
    import uvicorn

    print(f"Starting Study-09 AI search at http://{args.host}:{args.port}")
    print("Open the URL above in your browser. Ctrl+C to stop.")
    uvicorn.run(
        "study_09.server:get_app",
        host=args.host,
        port=args.port,
        reload=args.reload,
        factory=True,
        log_level="info",
    )
    return 0


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    return args.func(args)
