"""ASGI entry point: `uvicorn nisha_assistant.main:app --port 8001`."""

import logging

from .api import create_app

# Only categories of events are logged, never learner messages or answers.
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
app = create_app()
