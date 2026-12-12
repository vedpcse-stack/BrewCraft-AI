# AI notes

Shared decision log for BrewCraft AI. The Documentation Agent is the only role that edits this file. Other agents write their own file under `ai-logs/` and ask for a note to be consolidated here.

Do not put API keys, customer data, or invented evaluation numbers in this file.

## Template

### YYYY-MM-DD — short title

- Agent:
- Decision:
- Why:
- Files:
- Requirement covered:
- Still open:

---

## 2026-12-10 — Architecture scaffold only

- Agent: Project Architect
- Decision: Create the two-module workspace and agent rules. Do not build the product page or Brew Buddy.
- Why: The human asked for architecture and handoff first, and for approval before development.
- Files: root docs, `part-a` Vite scaffold, `part-b` Python stubs, `ai-logs`.
- Requirement covered: workspace shape, design tokens, independent modules, secret handling, agent ownership. Official PDF requirements are not verified.
- Still open:
  - Assignment PDF is missing from the workspace. Exact page sections, offer rules, knowledge-base text, model provider, and evaluation rubric are unknown.
  - No dependencies have been installed.
  - No evaluation has been run.

## 2026-12-10 — Structure choices

- Agent: Project Architect
- Decision: Use the existing workspace folder as the project root. Do not add a nested `BrewCraft-AI/` directory.
- Why: The workspace is already `BrewCraft AI`. A second root would split paths and confuse later agents.
- Files: repository root.
- Requirement covered: requested tree, adapted to the real folder name.
- Still open: none for this decision.

- Decision: Add `part-a/index.html` and `part-a/vite.config.js`, which were not in the requested tree.
- Why: Vite needs an HTML entry, and the React plugin needs a config file. Without them Part A cannot run.
- Files: `part-a/index.html`, `part-a/vite.config.js`.
- Requirement covered: Part A runs with React and Vite.
- Still open: none for this decision.

- Decision: Give each agent a separate log in `ai-logs/`. Only the Documentation Agent edits `README.md` and `AI_NOTES.md`.
- Why: Shared markdown files are where parallel agents overwrite each other.
- Files: `ai-logs/*.md`, `README.md`, `AI_NOTES.md`.
- Requirement covered: non-overlapping handoff.
- Still open: none for this decision.

- Decision: Declare React 18 and Vite 6 in `package.json`, and only `python-dotenv` in `requirements.txt`. Do not install them in this step.
- Why: The stack has to be explicit, and extra libraries should wait until a file actually imports them. The LLM provider is still unknown.
- Files: `part-a/package.json`, `part-b/requirements.txt`, `part-b/.env.example`.
- Requirement covered: environment variables, no hardcoded keys, no unused dependencies installed.
- Still open: provider package name, once the PDF or the human names it.

- Decision: Leave `kb/`, `eval/`, `results/`, and `src/data/` empty apart from `.gitkeep`.
- Why: Product copy, offer rules, and support answers must come from the assignment. Inventing them now would conflict with the PDF.
- Files: those directories.
- Requirement covered: data stays out of components; baseline stays separate from the improved assistant.
- Still open: PDF content for products, offers, and the knowledge base.

## 2026-12-10 — Assignment PDF read

- Agent: Project Architect
- Decision: Record a full requirement checklist in `README.md`. Do not implement Part A or Part B. Do not change `AGENTS.md` until the human approves the rule fixes.
- Why: `assignment.pdf` is now in the workspace. Several current agent rules contradict it. Coding against those rules would miss the starter baseline, the eval filenames, and the two product JSON files.
- Files: `README.md`, this note.
- Requirement covered: PDF verification only. No feature is done.
- Still open: approval to update `AGENTS.md` and the handoff prompts. Choice of the one Part B cost strategy. Choice of `results_baseline.json` location. LLM provider is still unnamed, which the PDF allows.

The earlier note that says the PDF is missing is out of date. Use the README checklist as the requirement list.

### Submission sections

#### Three AI mistakes that were caught and fixed

1. **Noisy keyword retrieval returning unrelated KB entries (`part-b/retrieval.py`)**
   - **What the AI generated:** The initial retriever forced up to 3 entries without minimum score cutoffs or domain stopwords, and ranked `kb-018` (returns) ahead of `kb-004` (orders) on late-order queries. As recorded in `ai-logs/ai-engineer.md` (2026-12-12), this pulled `kb-001` into discount/price queries, `kb-016` into late-order queries, `kb-010` into pregnancy/heart queries, and `kb-017` into Hinglish cold-brew storage queries.
   - **How it was identified:** Local ranking checks across all 15 questions in `part-b/eval/questions.txt` and explicit `expected_top` / `forbidden` assertions in `part-b/eval/test_retrieval.py`.
   - **Correction made:** Added `MIN_SCORE = 2.5` and `MIN_RATIO = 0.65` thresholds, expanded stopwords (`use`, `drink`, `daily`, `days`), added Hinglish/expression `_SYNONYMS` and multi-word `"hasn't/not arrived"` normalization, and added `_TOPIC_SIGNALS` boosts plus delivery-over-returns prioritization.
   - **How it was verified:** Ran `.\.venv\Scripts\python.exe eval\test_retrieval.py` — `15/15` evaluation questions and `4/4` extra checks passed (`part-b/results/results_retrieval_offline.json`).

2. **Baseline responses truncated mid-sentence by `max_tokens: 250` (`part-b/llm.py`)**
   - **What the AI generated:** `part-b/llm.py` hardcoded `"max_tokens": 250` in `_request()`.
   - **How it was identified:** During the QA audit and `ai-logs/ai-engineer.md` (2026-12-12 live evaluation), `part-b/results/results_baseline.json` showed Q1 ending mid-step (`"3. **"`) and Q3 ending mid-word (`"within about **four"`), omitting the 12–16 hour steep/strain instructions and 4-week storage rule.
   - **Correction made:** Increased `"max_tokens"` from `250` to `500` in `part-b/llm.py` while preserving provider token accounting and `latency_s` measurement.
   - **How it was verified:** After re-running `python run_evaluation.py`, `part-b/results/results_baseline.json` shows complete Q1 (`366` output tokens) and Q3 (`234` output tokens) answers with all expected facts, and `part-b/results/results_summary.json` reports `0` failed API calls.

3. **Cross-module Hazelnut Cold Brew price mismatch (`part-a/` vs `part-b/kb/`)**
   - **What the AI generated:** `part-a/src/data/hazelnut-cold-brew.json` listed Hazelnut Cold Brew (6-pack) at `price: 590, mrp: 650`, whereas `part-b/kb/kb-013-hazelnut-product.txt` listed `₹580, MRP ₹640`.
   - **How it was identified:** Independent QA audit cross-checked Part A product JSON files against Part B knowledge-base entries.
   - **Correction made:** Standardized `part-b/kb/kb-013-hazelnut-product.txt` to `₹590, MRP ₹650` to match `part-a/src/data/hazelnut-cold-brew.json`, preserving all other product details.
   - **How it was verified:** Re-ran `eval/test_retrieval.py` (`15/15` + `4/4` passed) and `npm run build` in `part-a/` (succeeded in `861ms`), and confirmed consistent `590/650` values across both modules.

#### One decision made against the AI's suggestion

- **Enforcing a 1-retry maximum (`_MAX_RETRIES = 1`) instead of `_MAX_RETRIES = 3` in `part-b/llm.py`**
  - **AI suggestion:** To work around Groq's 8,000 TPM limit (`HTTP 429`), the AI implemented `_MAX_RETRIES = 3` with exponential backoff inside `part-b/llm.py` (`ai-logs/ai-engineer.md`, 2026-12-12).
  - **Human decision & rationale:** Overrode the 3-retry loop and enforced `AGENTS.md` §10 ("One retry is the maximum if you add retries at all") by setting `_MAX_RETRIES = 1` in `part-b/llm.py`. Keeping retries bounded to 1 prevents silent latency spikes and masked failures inside `complete()`, while sequential pacing (`9.0s` in `baseline.py`, `3.0s` in `improved.py`, and sequential stages in `run_evaluation.py`) handles Groq's TPM limit cleanly at the caller level.
