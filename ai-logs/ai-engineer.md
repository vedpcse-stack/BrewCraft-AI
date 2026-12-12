# AI Engineer Agent log

Append one entry per work session. Do not edit other agents' logs.

## Template

### YYYY-MM-DD

- What changed:
- Why:
- Files:
- How it was checked:
- Open questions:

### 2026-12-11

- What changed: Part B now has the five assignment knowledge-base entries plus 13 more, 15 evaluation questions with expected answers, a runnable baseline that still sends the whole knowledge base, and an improved assistant that sends at most three retrieved entries. `llm.py` is the only module that reads `LLM_API_KEY` or calls the model. Everyday words such as "fridge" and "last" are expanded so they can match "refrigerated" and "finish".
- Why: The assignment asks for a preserved full-knowledge-base baseline and one cost reduction. Retrieval of the top three entries is that reduction. Questions with no matching entry skip the model and use a fixed "not sure" reply. Results go to `part-b/results/` instead of a JSON file beside the script, so measured runs stay in the results folder.
- Files: `part-b/baseline.py`, `part-b/improved.py`, `part-b/retrieval.py`, `part-b/llm.py`, `part-b/kb/kb-001` through `kb-018`, `part-b/eval/questions.txt`, `part-b/eval/expected.md`, `part-b/.env.example`, `part-b/requirements.txt`.
- How it was checked: The five original entries match the PDF text exactly. All 15 questions were ranked locally. The expected entry is in the top three for every answerable question. "Who won the IPL?" and the Bangalore café question retrieve nothing. With no `.env`, `python baseline.py` and `python improved.py` both exit with `LLM_API_KEY, LLM_MODEL, LLM_BASE_URL is not set` and do not write a results file. No model call was made.
- Open questions: No API key, model, or base URL is configured, so token counts, latency, cost, and good-answer marks are not run. Do not treat any number as a model result until both scripts have been run against a real provider.

### 2026-12-12

- What changed: Improved `part-b/retrieval.py` with relevance thresholds (`MIN_SCORE = 2.5`, `MIN_RATIO = 0.65`) so 0–3 genuinely relevant entries are returned instead of forcing 3; expanded stopwords (generic filler words and brand noise like `use`, `drink`, `daily`, `days`); expanded Hinglish/spelling/expression normalization (`_SYNONYMS` + multi-word `"hasn't/not arrived"` handling); added `_TOPIC_SIGNALS` topic-intent boosts and delivery-over-returns prioritization for late/unarrived order queries. Hardened `llm.py` (`ValueError` handling on token parsing), `baseline.py` (context-safe `load_kb()` and missing `questions.txt` guard), and `improved.py` (missing `questions.txt` guard). Added `part-b/eval/test_retrieval.py` and `part-b/eval/summarize.py`.
- Why: Previous retrieval dragged in unrelated notes (e.g., `kb-001` on discount/price questions, `kb-016` on late-order questions, `kb-010` on pregnancy/heart questions, `kb-017` on Hinglish cold-brew storage), and ranked `kb-018` (returns) above `kb-004` (orders) for unarrived orders.
- Files: `part-b/retrieval.py`, `part-b/llm.py`, `part-b/baseline.py`, `part-b/improved.py`, `part-b/eval/test_retrieval.py`, `part-b/eval/summarize.py`, `part-b/results/results_retrieval_offline.json`, `ai-logs/ai-engineer.md`.
- How it was checked: Ran `.\.venv\Scripts\python.exe eval\test_retrieval.py` (15/15 eval questions + 4/4 extra checks passed, saved to `part-b/results/results_retrieval_offline.json`). Verified `improved.answer()` returns `NOT_SURE` with 0 tokens for Q11 and Q15. Verified `llm.py`, `baseline.py`, and `improved.py` exit safely with `LLM_API_KEY, LLM_MODEL, LLM_BASE_URL is not set` when `.env` is absent. Verified `eval\summarize.py` exits cleanly when no real LLM result files exist.
- Open questions: `part-b/.env` is not present and `LLM_API_KEY` is not set, so live LLM runs (`baseline.py`, `improved.py`, token counts, latency, cost, and good-answer scoring) could not be executed.

### 2026-12-12 (Live Evaluation & Rate-Limit Fix)

- What changed: Fixed Cloudflare 403 (`error code: 1010`) in `part-b/llm.py` by adding a `User-Agent` header and logging HTTP error bodies/rate-limit headers safely. Added bounded exponential backoff (`_MAX_RETRIES = 3`, respecting `Retry-After`) for HTTP 429 (`8,000 TPM` Groq limit on `openai/gpt-oss-20b`), inter-question pacing in `baseline.py` (`9s`) and `improved.py` (`3s` on LLM calls), and `api_error` tracking in `eval/summarize.py`. Added `part-b/eval/test_api.py`.
- Why: Groq's `openai/gpt-oss-20b` endpoint blocks default `Python-urllib` User-Agent (403/1010) and enforces an 8,000 TPM limit, which caused back-to-back baseline calls to fail with 429.
- Files: `part-b/llm.py`, `part-b/baseline.py`, `part-b/improved.py`, `part-b/eval/test_api.py`, `part-b/eval/summarize.py`, `part-b/results/results_baseline.json`, `part-b/results/results_improved.json`, `part-b/results/results_summary.json`.
- How it was checked: Ran `eval\test_api.py` (1 request, succeeded). Ran `baseline.py` (15/15 successful API calls, 0 failed) and `improved.py` (13 LLM calls + 2 skipped unknown-question fallbacks, 0 failed). Ran `eval\summarize.py --input-price-per-1m 0.17 --output-price-per-1m 0.36`: Baseline avg 1127.73 in / 164.87 out tokens, 0.79s latency, $0.2511 (₹21.34) per 1k, 13/15 good (Q1 and Q3 truncated at 250 max_tokens); Improved avg 272.13 in / 114.67 out tokens, 0.47s latency, $0.0875 (₹7.44) per 1k, 15/15 good.
- Open questions: None for Part B. Ready for QA verification and Documentation Agent README update.
