"""Single-request API connectivity check for part-b/llm.py.

Verifies LLM_BASE_URL, LLM_MODEL, and key presence (without ever printing
LLM_API_KEY), then sends ONE minimal chat-completion request.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

PART_B_DIR = Path(__file__).resolve().parent.parent
if str(PART_B_DIR) not in sys.path:
    sys.path.insert(0, str(PART_B_DIR))

from llm import SAFE_REPLY, ConfigError, complete, require_config  # noqa: E402


def main() -> None:
    try:
        require_config()
    except ConfigError as exc:
        raise SystemExit(str(exc)) from None

    base_url = os.environ["LLM_BASE_URL"].strip().rstrip("/")
    model = os.environ["LLM_MODEL"].strip()
    print(f"Endpoint: {base_url}/chat/completions")
    print(f"Model:    {model}")
    print("API Key:  [SET]")

    text, tokens_in, tokens_out = complete("Reply with OK.", "ping")
    if text == SAFE_REPLY and tokens_in == 0 and tokens_out == 0:
        print("Result:   FAILED (see stderr for status and provider error detail)")
        raise SystemExit(1)

    print(f"Result:   SUCCESS")
    print(f"Answer:   {text}")
    print(f"Tokens:   in={tokens_in}, out={tokens_out}")


if __name__ == "__main__":
    main()
