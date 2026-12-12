"""Single-command sequential evaluation runner for Brew Buddy (Part B).

Runs baseline.py, improved.py, and eval/summarize.py one after another to
respect Groq's TPM limit, archives any existing results before overwriting,
and stops immediately if any stage fails.
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RESULTS_DIR = ROOT / "results"
RESULT_FILES = (
    "results_baseline.json",
    "results_improved.json",
    "results_summary.json",
)

INPUT_PRICE_PER_1M = "0.15"
OUTPUT_PRICE_PER_1M = "0.60"


def archive_existing_results(results_dir: Path = RESULTS_DIR) -> Path | None:
    """Copy existing result JSON files into results/history/<timestamp>/ before a new run."""
    existing = [results_dir / name for name in RESULT_FILES if (results_dir / name).is_file()]
    if not existing:
        return None

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_dir = results_dir / "history" / timestamp
    suffix = 1
    while backup_dir.exists():
        backup_dir = results_dir / "history" / f"{timestamp}_{suffix}"
        suffix += 1

    backup_dir.mkdir(parents=True, exist_ok=True)
    for src in existing:
        shutil.copy2(src, backup_dir / src.name)
    return backup_dir


def build_stages() -> list[tuple[str, list[str]]]:
    """Return the ordered list of (stage_label, command) tuples."""
    return [
        ("Stage 1/3: Running baseline.py", [sys.executable, str(ROOT / "baseline.py")]),
        ("Stage 2/3: Running improved.py", [sys.executable, str(ROOT / "improved.py")]),
        (
            "Stage 3/3: Running eval/summarize.py",
            [
                sys.executable,
                str(ROOT / "eval" / "summarize.py"),
                "--input-price-per-1m",
                INPUT_PRICE_PER_1M,
                "--output-price-per-1m",
                OUTPUT_PRICE_PER_1M,
            ],
        ),
    ]


def run_stage(label: str, command: list[str], dry_run: bool = False) -> None:
    """Execute one stage sequentially and raise SystemExit on failure."""
    print(f"\n==> {label}")
    print(f"    Command: {' '.join(command)}")
    if dry_run:
        print("    [dry-run] Skipped execution.")
        return

    completed = subprocess.run(command, cwd=ROOT, check=False)
    if completed.returncode != 0:
        raise SystemExit(
            f"Evaluation stopped: '{label}' failed with exit code {completed.returncode}."
        )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Run baseline, improved, and summary evaluation sequentially."
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate scripts and print the execution plan without calling the LLM API.",
    )
    args = parser.parse_args()

    stages = build_stages()
    for _, cmd in stages:
        script_path = Path(cmd[1])
        if not script_path.is_file():
            raise SystemExit(f"Missing required script: {script_path}")

    if args.dry_run:
        existing = [RESULTS_DIR / name for name in RESULT_FILES if (RESULTS_DIR / name).is_file()]
        if existing:
            print(
                f"Historical results detected ({len(existing)} file(s)); "
                "a live run will archive them under results/history/<timestamp>/ first."
            )
    else:
        backup_dir = archive_existing_results()
        if backup_dir is not None:
            print(f"Archived previous results to: {backup_dir}")

    for label, command in stages:
        run_stage(label, command, dry_run=args.dry_run)

    print("\nEvaluation complete.")
    print("Results files:")
    for name in RESULT_FILES:
        print(f"  - {RESULTS_DIR / name}")


if __name__ == "__main__":
    main()
