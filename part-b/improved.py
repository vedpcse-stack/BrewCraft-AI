"""Improved Brew Buddy.

Same assistant rules as the baseline, with one cost change: retrieval.py
picks at most three relevant knowledge-base entries and only those entries
go into the prompt. When nothing matches, the reply is the fixed
"not sure" line and the model is not called.
"""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

from llm import SAFE_REPLY, ConfigError, complete, require_config
from retrieval import retrieve

ROOT = Path(__file__).resolve().parent

NOT_SURE = (
    "I'm not sure about that. I can connect you to the Daily Brew support team."
)

SYSTEM_PROMPT = """You are Brew Buddy, the friendly assistant for Daily Brew coffee.
Answer ONLY using the knowledge base below. If the answer is not in it, say you are not sure and offer to connect the customer to the support team.
Never give medical advice. Never say a product is safe or unsafe for pregnancy, a heart condition, or any other medical situation.
If the customer is upset, stay calm and polite. The customer may write in Hinglish; answer with the facts in simple English or Hinglish.

KNOWLEDGE BASE:
{kb}
"""


def call_llm(system: str, user: str) -> tuple[str, int, int]:
    return complete(system, user)


def answer(question: str) -> dict[str, object]:
    matches = retrieve(question)
    start = time.time()
    api_error = False
    if not matches:
        text, tokens_in, tokens_out = NOT_SURE, 0, 0
    else:
        kb = "\n\n".join(entry.render() for entry in matches)
        text, tokens_in, tokens_out = call_llm(SYSTEM_PROMPT.format(kb=kb), question)
        if text == SAFE_REPLY and tokens_in == 0 and tokens_out == 0:
            # The provider failed. Keep the safe reply so we do not invent a policy.
            api_error = True
            print(f"improved failed question: {question}", file=sys.stderr)
    return {
        "question": question,
        "answer": text,
        "input_tokens": tokens_in,
        "output_tokens": tokens_out,
        "latency_s": round(time.time() - start, 2),
        "retrieved_ids": [entry.id for entry in matches],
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
        if idx > 0 and results[-1]["input_tokens"]:
            # Pace sequential LLM calls to respect Groq's 8,000 TPM limit
            # without inflating per-question latency_s.
            time.sleep(3.0)
        results.append(answer(question))
    out = ROOT / "results" / "results_improved.json"
    out.parent.mkdir(exist_ok=True)
    with out.open("w", encoding="utf-8") as handle:
        json.dump(results, handle, indent=2, ensure_ascii=False)
        handle.write("\n")
    print("done:", len(results), "questions")


if __name__ == "__main__":
    main()
