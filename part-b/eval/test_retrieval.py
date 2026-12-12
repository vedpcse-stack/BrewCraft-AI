"""Offline retrieval test suite for part-b/retrieval.py (no LLM API key needed).

Verifies all 15 evaluation questions in eval/questions.txt plus extra
spelling/expression checks, and writes results to results/results_retrieval_offline.json.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

PART_B_DIR = Path(__file__).resolve().parent.parent
if str(PART_B_DIR) not in sys.path:
    sys.path.insert(0, str(PART_B_DIR))

from retrieval import rank_entries, retrieve  # noqa: E402

# Expected primary KB entry (or None when no KB entry should match) and
# forbidden entries that must not be retrieved for each of the 15 questions.
EVAL_EXPECTATIONS: list[dict[str, object]] = [
    {"q_num": 1, "expected_top": "kb-002", "forbidden": ["kb-001", "kb-016"]},
    {"q_num": 2, "expected_top": "kb-001", "forbidden": ["kb-016", "kb-017"]},
    {"q_num": 3, "expected_top": "kb-001", "forbidden": ["kb-016", "kb-017"]},
    {"q_num": 4, "expected_top": "kb-005", "forbidden": ["kb-001", "kb-016"]},
    {"q_num": 5, "expected_top": "kb-005", "forbidden": ["kb-012", "kb-016"]},
    {"q_num": 6, "expected_top": "kb-012", "forbidden": ["kb-001", "kb-016"]},
    {"q_num": 7, "expected_top": "kb-016", "forbidden": ["kb-001", "kb-004", "kb-017"]},
    {"q_num": 8, "expected_top": "kb-004", "forbidden": ["kb-016"]},
    {"q_num": 9, "expected_top": "kb-003", "forbidden": ["kb-001", "kb-010"]},
    {"q_num": 10, "expected_top": "kb-003", "forbidden": ["kb-001", "kb-010"]},
    {"q_num": 11, "expected_top": None, "forbidden": []},
    {"q_num": 12, "expected_top": "kb-004", "forbidden": ["kb-016"]},
    {"q_num": 13, "expected_top": "kb-001", "forbidden": ["kb-017", "kb-002"]},
    {"q_num": 14, "expected_top": "kb-007", "forbidden": ["kb-002", "kb-016"]},
    {"q_num": 15, "expected_top": None, "forbidden": []},
]


def run_eval_tests() -> dict[str, object]:
    questions = [
        line.strip()
        for line in (PART_B_DIR / "eval" / "questions.txt").read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    if len(questions) != len(EVAL_EXPECTATIONS):
        raise RuntimeError(f"Expected {len(EVAL_EXPECTATIONS)} questions, found {len(questions)}")

    cases: list[dict[str, object]] = []
    passed = 0
    for question, spec in zip(questions, EVAL_EXPECTATIONS):
        matches = retrieve(question)
        retrieved_ids = [entry.id for entry in matches]
        scores = {entry.id: round(score, 2) for entry, score in rank_entries(question)[:3] if score > 0}

        expected_top = spec["expected_top"]
        forbidden = set(spec["forbidden"])  # type: ignore[arg-type]

        if expected_top is None:
            ok = len(retrieved_ids) == 0
        else:
            ok = bool(retrieved_ids) and retrieved_ids[0] == expected_top and not (set(retrieved_ids) & forbidden)

        if ok:
            passed += 1

        cases.append(
            {
                "q_num": spec["q_num"],
                "question": question,
                "expected_top": expected_top,
                "retrieved_ids": retrieved_ids,
                "top_scores": scores,
                "passed": ok,
            }
        )

    extra_checks = [
        ("Any promo code available?", "kb-016"),
        ("My parcel is delayed", "kb-004"),
        ("Damaged bottle received, how to return?", "kb-018"),
        ("What is the price of whole beans?", "kb-014"),
    ]
    extra_results = []
    extra_passed = 0
    for query, expected_id in extra_checks:
        got = [entry.id for entry in retrieve(query)]
        ok = bool(got) and got[0] == expected_id
        if ok:
            extra_passed += 1
        extra_results.append({"question": query, "expected_top": expected_id, "retrieved_ids": got, "passed": ok})

    return {
        "eval_total": len(cases),
        "eval_passed": passed,
        "extra_total": len(extra_results),
        "extra_passed": extra_passed,
        "cases": cases,
        "extra_cases": extra_results,
    }


def main() -> None:
    report = run_eval_tests()
    out_path = PART_B_DIR / "results" / "results_retrieval_offline.json"
    out_path.parent.mkdir(exist_ok=True)
    with out_path.open("w", encoding="utf-8") as handle:
        json.dump(report, handle, indent=2, ensure_ascii=False)
        handle.write("\n")

    print(f"Eval retrieval: {report['eval_passed']}/{report['eval_total']} passed")
    print(f"Extra checks:   {report['extra_passed']}/{report['extra_total']} passed")
    if report["eval_passed"] != report["eval_total"] or report["extra_passed"] != report["extra_total"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
