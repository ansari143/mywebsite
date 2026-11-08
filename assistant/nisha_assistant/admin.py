"""Administrator commands. Run on the server that holds the database:

    python -m nisha_assistant.admin status
    python -m nisha_assistant.admin add-allowance 2.00 --note "Bought $5 credit, allocating $2"
    python -m nisha_assistant.admin ai off      # kill switch (no redeploy needed)
    python -m nisha_assistant.admin ai on
    python -m nisha_assistant.admin reset-breaker
    python -m nisha_assistant.admin purge-sessions

Every change is recorded in the audit table. Nothing here contacts OpenAI.
"""

from __future__ import annotations

import argparse
import getpass
import json
import sys

from .api import admin_status_data
from .config import load_settings
from .storage import Storage


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="nisha_assistant.admin")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("status", help="budget, breaker and switch state")
    add = sub.add_parser("add-allowance", help="add USD to the non-renewing total allowance")
    add.add_argument("amount", type=float)
    add.add_argument("--note", default="")
    ai = sub.add_parser("ai", help="turn AI mode on or off for every visitor")
    ai.add_argument("state", choices=["on", "off"])
    sub.add_parser("reset-breaker", help="re-enable AI after a billing, key or model failure")
    sub.add_parser("purge-sessions", help="delete expired chat sessions now")
    args = parser.parse_args(argv)

    settings = load_settings()
    storage = Storage(settings.db_path)
    storage.seed_initial_allowance(settings.initial_total_allowance_usd)
    actor = f"cli:{getpass.getuser()}"

    if args.command == "status":
        print(json.dumps(admin_status_data(settings, storage), indent=2, default=str))
    elif args.command == "add-allowance":
        total = storage.add_allowance(args.amount, args.note, actor)
        print(f"Added ${args.amount:.2f}. Total allowance ever added: ${total:.2f}.")
    elif args.command == "ai":
        storage.set_ai_admin_enabled(args.state == "on", actor)
        print(f"AI mode switched {args.state}.")
    elif args.command == "reset-breaker":
        changed = storage.reset_breaker(actor)
        print("Circuit breaker reset; the next AI request will try OpenAI again." if changed else "The circuit breaker was not open.")
    elif args.command == "purge-sessions":
        print(f"Deleted {storage.purge_expired_sessions()} expired sessions.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
