"""Baseline Brew Buddy from the assignment starter.

Sends the whole knowledge base on every question. The starter's call_llm
is the only provider hook; the HTTP call itself lives in llm.py so the API
key is read in one place. Paths are anchored to this file, and results are
written under results/, because the starter's relative paths assumed a
specific working directory and a json file beside the script.
"""

from __future__ import annotations

import glob
import json
import sys
import time
from pathlib import Path

from llm import SAFE_REPLY, ConfigError, complete, require_config

ROOT = Path(__file__).resolve().parent

SYSTEM_PROMPT = """You are Brew Buddy, the friendly assistant for Daily Brew coffee.
Answer ONLY using the knowledge base below. If the answer is not in it, say you are not sure and offer to connect the customer to the support team.
Never give medical advice.

KNOWLEDGE BASE:
{kb}
"""


def load_kb() -> str:
    text = ""
    pattern = str(ROOT / "kb" / "*")
    for path in sorted(glob.glob(pattern)):
        file_path = Path(path)
        if file_path.is_file():
            text += file_path.read_text(encoding="utf-8") + "\n"
    return text


def call_llm(system: str, user: str) -> tuple[str, int, int]:
    """Provider hook required by the starter. Returns text, input tokens, output tokens."""
    return complete(system, user)


def answer(question: str) -> dict[str, object]:
    kb = load_kb()
    start = time.time()
    text, tokens_in, tokens_out = call_llm(SYSTEM_PROMPT.format(kb=kb), question)
    api_error = text == SAFE_REPLY and tokens_in == 0 and tokens_out == 0
    if api_error:
        print(f"baseline failed question: {question}", file=sys.stderr)
    return {
        "question": question,
        "answer": text,
        "input_tokens": tokens_in,
        "output_tokens": tokens_out,
        "latency_s": round(time.time() - start, 2),
        "api_error": api_error,
    }


def main() -> None:
    try:
        require_config()
    except ConfigError as exc:
        raise SystemExit(str(exc)) from None
    question_path = ROOT / "eval" / "questions.txt"
    if not question_path.is_file():
        raise SystemExit(f"Missing questions file: {question_path}")
    questions = [
        line.strip()
        for line in question_path.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    results: list[dict[str, object]] = []
    for idx, question in enumerate(questions):
        if idx > 0:
            # Pace sequential requests to stay under Groq's 8,000 TPM limit
            # without inflating per-question latency_s.
            time.sleep(9.0)
        results.append(answer(question))
    out = ROOT / "results" / "results_baseline.json"
    out.parent.mkdir(exist_ok=True)
    with out.open("w", encoding="utf-8") as handle:
        json.dump(results, handle, indent=2, ensure_ascii=False)
        handle.write("\n")
    print("done:", len(results), "questions")


if __name__ == "__main__":
    main()
