"""The only module that calls a model or reads LLM_API_KEY.

The provider must speak the OpenAI chat-completions format
(OpenAI, Groq, and OpenRouter all do). No SDK is required.
"""

from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

SAFE_REPLY = (
    "I'm not sure right now and I don't want to guess. "
    "Please try again, or I can connect you to the Daily Brew support team."
)

_TIMEOUT_S = 45
_TRANSIENT_STATUS = {408, 429, 500, 502, 503, 504}
# AGENTS.md limits retries to at most 1; sequential pacing in baseline.py/improved.py handles Groq TPM.
_MAX_RETRIES = 1
_BASE_BACKOFF_S = 2.0
_MAX_WAIT_S = 60.0
_RATE_LIMIT_HEADERS = (
    "retry-after",
    "x-ratelimit-limit-requests",
    "x-ratelimit-remaining-requests",
    "x-ratelimit-reset-requests",
    "x-ratelimit-limit-tokens",
    "x-ratelimit-remaining-tokens",
    "x-ratelimit-reset-tokens",
)


class ConfigError(RuntimeError):
    """Raised when a required setting is missing. The message never includes a secret."""


def require_config() -> None:
    """Stop before any request when the local settings are incomplete."""
    missing = [
        name
        for name in ("LLM_API_KEY", "LLM_MODEL", "LLM_BASE_URL")
        if not os.environ.get(name, "").strip()
    ]
    if missing:
        raise ConfigError(f"{', '.join(missing)} is not set")


def complete(system: str, user: str) -> tuple[str, int, int]:
    """Return answer text, input tokens, and output tokens from one chat call.

    Token counts come from the provider usage field. A missing key, timeout,
    or HTTP error returns a short safe reply and zero tokens. Retry policy:
    at most 1 retry on transient HTTP/network errors, using Retry-After or
    2s backoff capped at 60s (per AGENTS.md).
    """
    try:
        require_config()
    except ConfigError as exc:
        _log_failure(status="config", error_type=type(exc).__name__)
        return SAFE_REPLY, 0, 0

    last_exc: _TransientError | None = None
    for attempt in range(_MAX_RETRIES + 1):
        try:
            return _request(system, user)
        except _TransientError as exc:
            last_exc = exc
            if attempt >= _MAX_RETRIES:
                break
            backoff = _BASE_BACKOFF_S * (2**attempt)
            wait_s = min(max(backoff, exc.retry_after or 0.0), _MAX_WAIT_S)
            _log_failure(
                status=str(exc.status),
                error_type="RateLimitRetry" if exc.status == 429 else type(exc).__name__,
                detail=f"retrying in {wait_s:.1f}s ({attempt + 1}/{_MAX_RETRIES}); {exc.detail}".strip("; "),
                headers_info=exc.headers_info,
            )
            time.sleep(wait_s)
        except Exception as exc:
            _log_failure(status="request", error_type=type(exc).__name__)
            return SAFE_REPLY, 0, 0

    assert last_exc is not None
    _log_failure(
        status=str(last_exc.status),
        error_type=type(last_exc).__name__,
        detail=last_exc.detail,
        headers_info=last_exc.headers_info,
    )
    return SAFE_REPLY, 0, 0


class _TransientError(Exception):
    def __init__(
        self,
        status: int | str,
        detail: str = "",
        retry_after: float | None = None,
        headers_info: str = "",
    ) -> None:
        super().__init__(status)
        self.status = status
        self.detail = detail
        self.retry_after = retry_after
        self.headers_info = headers_info


def _request(system: str, user: str) -> tuple[str, int, int]:
    base = os.environ["LLM_BASE_URL"].strip().rstrip("/")
    url = f"{base}/chat/completions"
    payload = {
        "model": os.environ["LLM_MODEL"].strip(),
        "temperature": 0.2,
        "max_tokens": 500,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    }
    raw = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=raw,
        headers={
            "Authorization": f"Bearer {os.environ['LLM_API_KEY'].strip()}",
            "Content-Type": "application/json",
            "User-Agent": "BrewCraft-AI/1.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=_TIMEOUT_S) as response:
            status = response.status
            body = response.read()
    except urllib.error.HTTPError as exc:
        err_body = exc.read()
        detail = _extract_error_detail(err_body)
        headers_info = _extract_rate_limit_headers(exc.headers)
        retry_after = _parse_retry_after(exc.headers)
        if exc.code in _TRANSIENT_STATUS:
            raise _TransientError(
                exc.code,
                detail=detail,
                retry_after=retry_after,
                headers_info=headers_info,
            ) from None
        _log_failure(
            status=str(exc.code),
            error_type=type(exc).__name__,
            detail=detail,
            headers_info=headers_info,
        )
        return SAFE_REPLY, 0, 0
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        raise _TransientError(getattr(exc, "errno", None) or "network") from None

    if status != 200:
        raise _TransientError(status)

    try:
        parsed = json.loads(body.decode("utf-8"))
        text = parsed["choices"][0]["message"]["content"].strip()
        usage = parsed.get("usage") or {}
        tokens_in = usage.get("prompt_tokens", usage.get("input_tokens"))
        tokens_out = usage.get("completion_tokens", usage.get("output_tokens"))
        if not text or tokens_in is None or tokens_out is None:
            _log_failure(status="usage", error_type="MissingUsage")
            return SAFE_REPLY, 0, 0
        return text, int(tokens_in), int(tokens_out)
    except (KeyError, IndexError, TypeError, ValueError, json.JSONDecodeError, AttributeError) as exc:
        _log_failure(status=str(status), error_type=type(exc).__name__)
        return SAFE_REPLY, 0, 0


def _extract_error_detail(raw_body: bytes) -> str:
    """Extract a short, safe provider error message from an HTTP error body."""
    if not raw_body:
        return ""
    text = raw_body.decode("utf-8", errors="replace").strip()
    try:
        parsed = json.loads(text)
        if isinstance(parsed, dict):
            err = parsed.get("error")
            if isinstance(err, dict):
                msg = err.get("message") or err.get("code") or ""
                if msg:
                    text = str(msg)
            elif err:
                text = str(err)
            elif parsed.get("message"):
                text = str(parsed["message"])
            elif parsed.get("detail"):
                text = str(parsed["detail"])
    except (json.JSONDecodeError, TypeError, ValueError):
        pass
    api_key = os.environ.get("LLM_API_KEY", "").strip()
    if api_key and api_key in text:
        text = text.replace(api_key, "[REDACTED]")
    return " ".join(text.split())[:300]


def _parse_retry_after(headers: object) -> float | None:
    if not headers or not hasattr(headers, "get"):
        return None
    raw = headers.get("retry-after")  # type: ignore[call-arg]
    if not raw:
        return None
    try:
        return max(0.0, float(str(raw).strip()))
    except ValueError:
        return None


def _extract_rate_limit_headers(headers: object) -> str:
    if not headers or not hasattr(headers, "get"):
        return ""
    parts = []
    for name in _RATE_LIMIT_HEADERS:
        val = headers.get(name)  # type: ignore[call-arg]
        if val is not None and str(val).strip():
            parts.append(f"{name}={str(val).strip()}")
    return " ".join(parts)


def _log_failure(
    status: str,
    error_type: str,
    detail: str = "",
    headers_info: str = "",
) -> None:
    msg = f"llm error status={status} type={error_type}"
    if headers_info:
        msg += f" headers=[{headers_info}]"
    if detail:
        msg += f" detail={detail}"
    print(msg, file=sys.stderr)


def main() -> None:
    try:
        require_config()
    except ConfigError as exc:
        raise SystemExit(str(exc)) from None
    print("LLM settings are present. No test call was made.")


if __name__ == "__main__":
    main()
