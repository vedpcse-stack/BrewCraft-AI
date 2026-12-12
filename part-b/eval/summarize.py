"""Compute summary metrics from real baseline and improved evaluation runs.

Reads results/results_baseline.json and results/results_improved.json and
computes average input tokens, average output tokens, average latency, and
optional estimated cost per 1,000 questions when token prices are provided.
Never fabricates metrics when result files are missing.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

PART_B_DIR = Path(__file__).resolve().parent.parent
RESULTS_DIR = PART_B_DIR / "results"


def summarize_file(
    path: Path,
    input_price_per_1m: float | None,
    output_price_per_1m: float | None,
    usd_to_inr: float,
) -> dict[str, object]:
    rows = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(rows, list) or not rows:
        raise ValueError(f"Result file is empty or invalid: {path}")

    count = len(rows)
    failed_api = sum(1 for row in rows if row.get("api_error"))
    llm_calls_skipped = sum(
        1
        for row in rows
        if not row.get("api_error")
        and int(row["input_tokens"]) == 0
        and int(row["output_tokens"]) == 0
    )
    llm_calls_made = count - llm_calls_skipped
    avg_in = sum(int(row["input_tokens"]) for row in rows) / count
    avg_out = sum(int(row["output_tokens"]) for row in rows) / count
    avg_lat = sum(float(row["latency_s"]) for row in rows) / count

    summary: dict[str, object] = {
        "questions": count,
        "llm_calls_made": llm_calls_made,
        "llm_calls_skipped": llm_calls_skipped,
        "failed_api_calls": failed_api,
        "successful_api_calls": llm_calls_made - failed_api,
        "avg_input_tokens": round(avg_in, 2),
        "avg_output_tokens": round(avg_out, 2),
        "avg_latency_s": round(avg_lat, 2),
    }

    if input_price_per_1m is not None and output_price_per_1m is not None:
        cost_usd_per_1k = (
            (avg_in * 1000 / 1_000_000) * input_price_per_1m
            + (avg_out * 1000 / 1_000_000) * output_price_per_1m
        )
        summary["estimated_cost_per_1000_usd"] = round(cost_usd_per_1k, 4)
        summary["estimated_cost_per_1000_inr"] = round(cost_usd_per_1k * usd_to_inr, 2)

    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description="Summarize real Brew Buddy eval runs.")
    parser.add_argument("--input-price-per-1m", type=float, default=None, help="USD per 1M input tokens")
    parser.add_argument("--output-price-per-1m", type=float, default=None, help="USD per 1M output tokens")
    parser.add_argument("--usd-to-inr", type=float, default=85.0, help="USD to INR exchange rate (default: 85.0)")
    args = parser.parse_args()

    targets = {
        "baseline": RESULTS_DIR / "results_baseline.json",
        "improved": RESULTS_DIR / "results_improved.json",
    }
    report: dict[str, object] = {}
    for name, path in targets.items():
        if path.is_file():
            report[name] = summarize_file(
                path,
                args.input_price_per_1m,
                args.output_price_per_1m,
                args.usd_to_inr,
            )

    if not report:
        raise SystemExit(
            "No real run files found (expected results/results_baseline.json and/or results/results_improved.json)."
        )

    out_path = RESULTS_DIR / "results_summary.json"
    with out_path.open("w", encoding="utf-8") as handle:
        json.dump(report, handle, indent=2, ensure_ascii=False)
        handle.write("\n")

    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
