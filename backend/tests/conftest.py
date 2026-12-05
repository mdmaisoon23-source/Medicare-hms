# Pytest configuration — placeholder skeleton.
# Per AGENTS.md: Write pytest tests for APIs.
# Never hardcode secrets in tests.
import os

# Settings are validated at import time; provide safe test values before any
# application module (and therefore ``Settings``) is imported.
os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("SECRET_KEY", "test-secret")
os.environ.setdefault("API_TITLE", "HMS API")
