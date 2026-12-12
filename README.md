# BrewCraft AI — Daily Brew

Internship technical assignment submission for **Daily Brew**, a fictional D2C coffee brand.

The repository contains two independent modules:
- **Part A (`part-a/`)**: Responsive React + Vite product page template and date-driven offer banner.
- **Part B (`part-b/`)**: **Brew Buddy**, a Python AI customer support assistant with keyword/IDF retrieval, safe fallback handling, and token-cost evaluation.

> **Module Independence:** Part A and Part B run completely separately. Neither imports the other, and there is no shared backend server.

---

## Project Folder Structure

```text
BrewCraft AI/
├── .gitignore
├── AGENTS.md                        # Workspace conventions, design tokens, and agent rules
├── AI_NOTES.md                      # Decision log and AI mistake tracking
├── README.md                        # Project overview, setup, and evaluation results
├── assignment.pdf                   # Original internship assignment brief
├── ai-logs/                         # Role-based session logs
│   ├── ai-engineer.md
│   ├── docs.md
│   ├── frontend.md
│   └── qa.md
├── part-a/                          # Part A: React + Vite product page
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/images/
│   │   ├── classic-cold-brew.svg
│   │   └── hazelnut-cold-brew.svg
│   └── src/
│       ├── App.jsx
│       ├── index.css                # Biscoff + Dark Coffee design tokens & responsive layout
│       ├── main.jsx
│       ├── offerPeriod.js           # Offer start/end date validation & formatting
│       ├── components/
│       │   ├── Benefits.jsx
│       │   ├── DataNotice.jsx
│       │   ├── FAQs.jsx
│       │   ├── Ingredients.jsx
│       │   ├── Navbar.jsx
│       │   ├── OfferBanner.jsx
│       │   ├── ProductDetails.jsx
│       │   ├── ProductPage.jsx
│       │   ├── ProductSwitcher.jsx
│       │   ├── Reviews.jsx
│       │   └── ServingInstructions.jsx
│       └── data/
│           ├── catalog.json
│           ├── classic-cold-brew.json
│           ├── hazelnut-cold-brew.json
│           └── offers.json
└── part-b/                          # Part B: Brew Buddy AI assistant
    ├── .env.example                 # Environment variable placeholders (no secrets)
    ├── requirements.txt
    ├── baseline.py                  # Starter baseline (sends full KB on every query)
    ├── improved.py                  # Retrieval-augmented assistant (top-K <= 3, skip on empty)
    ├── retrieval.py                 # Offline IDF + topic-boost + Hinglish synonym retriever
    ├── llm.py                       # OpenAI-compatible HTTP client (Groq/OpenAI/OpenRouter)
    ├── run_evaluation.py            # Single-command sequential evaluation runner
    ├── kb/                          # 18 approved knowledge-base entries (kb-001 to kb-018)
    ├── eval/
    │   ├── questions.txt            # 15 evaluation questions
    │   ├── expected.md              # Ground-truth expectations per question
    │   ├── summarize.py             # Token, latency, call-count, and cost aggregator
    │   ├── test_api.py              # Single-request connectivity check
    │   └── test_retrieval.py        # Offline retrieval test suite (15 eval + 4 extra)
    └── results/
        ├── results_baseline.json
        ├── results_improved.json
        ├── results_retrieval_offline.json
        ├── results_summary.json
        └── history/                 # Timestamped backups created by run_evaluation.py
```

---

## Part A — Product Page Template & Offer Banner

Built with **React 18** and **Vite 6** using the **Biscoff + Dark Coffee** design tokens in `part-a/src/index.css`.

### Features
- **JSON-driven rendering**: Product names, sizes, prices (`₹540` / MRP `₹600` for Classic Cold Brew; `₹590` / MRP `₹650` for Hazelnut Cold Brew), benefits, ingredients, serving instructions, 4 FAQs, and customer reviews are loaded from `part-a/src/data/*.json` rather than hardcoded in JSX.
- **Multi-product template**: `ProductSwitcher.jsx` switches between `classic-cold-brew.json` and `hazelnut-cold-brew.json` using the same `ProductPage.jsx` template.
- **Date-gated offer banner**: `OfferBanner.jsx` + `offerPeriod.js` read `part-a/src/data/offers.json` (`FLAT 15% OFF`, code `BREW15`, `2026-12-01` to `2026-12-31`) and automatically hide the banner outside the active date window or when dates are invalid.
- **Required product sections**: Product details with discount calculation and image fallback, 3 benefits, ingredients, numbered serving instructions, 4 expandable FAQs, and customer reviews with average rating.
- **Mobile-first CSS**: Single-column mobile layout with `@media (min-width: 768px)` and `@media (min-width: 1440px)` breakpoints.

*Verification note:* `npm run build` succeeded (`vite build`, 43 modules) and `offerPeriod.js` date boundary logic was unit-tested via Node. Live Chrome DevTools visual inspection at `375px` / `768px` / `1280px` could not be executed in this environment because Chrome remote debugging was unavailable.

---

## Part B — Brew Buddy AI Customer Assistant

Built in **Python 3.11+** using only the standard library (`urllib.request`, `json`, `math`, `re`) plus `python-dotenv`.

### Architecture & Features
- **Knowledge base (`part-b/kb/`)**: 18 entries (`kb-001` through `kb-018`) covering storage, brewing, health/safety, orders, caffeine, products, offers, shipping, and returns. The original 5 assignment entries (`kb-001`–`kb-005`) are preserved verbatim.
- **Offline retrieval (`retrieval.py`)**: Scores KB entries using IDF weighting, topic-intent boosts, Hinglish/everyday synonym expansion (e.g., `kitne din chalega`, `kaise banate`), and relevance cutoffs (`MIN_SCORE = 2.5`, `MIN_RATIO = 0.65`) to select at most `3` entries (`TOP_K = 3`) without calling any model.
- **Skip-LLM fallback (`improved.py`)**: When `retrieve()` returns no matching entries (e.g., off-topic or unanswerable questions), `improved.py` returns a fixed safe support-handoff reply (`0` tokens, `0.0s` latency) without calling the LLM.
- **LLM client (`llm.py`)**: Talks to any OpenAI-compatible `/chat/completions` endpoint (configured for Groq). Enforces `max_tokens: 500`, `temperature: 0.2`, `45s` timeout, secret-safe error logging, and a bounded **1-retry** policy (`_MAX_RETRIES = 1`) respecting `Retry-After` headers. Missing keys or HTTP failures return `SAFE_REPLY` with `0` tokens instead of crashing.
- **Baseline preservation (`baseline.py`)**: Sends the entire 18-entry KB on every question so comparisons against `improved.py` remain fair.

---

## Setup & Execution (Windows PowerShell)

### 1. Run Part A (Frontend)

```powershell
cd part-a
npm install
npm run dev
```

For a production build check:

```powershell
cd part-a
npm run build
npm run preview
```

### 2. Configure Part B (Groq API Key)

Copy `part-b/.env.example` to `part-b/.env` and fill in your local credentials (never commit `.env`):

```powershell
cd part-b
Copy-Item .env.example .env
```

Example `part-b/.env` values for Groq:

```env
LLM_API_KEY=your_groq_api_key_here
LLM_MODEL=openai/gpt-oss-20b
LLM_BASE_URL=https://api.groq.com/openai/v1
```

### 3. Install Part B Dependencies

```powershell
cd part-b
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 4. Run Part B Checks & Individual Scripts

```powershell
# Offline retrieval check (no API key required)
python eval\test_retrieval.py

# Single-request API connectivity check
python eval\test_api.py

# Run baseline and improved assistants individually
python baseline.py
python improved.py

# Summarize metrics from existing result files
python eval\summarize.py --input-price-per-1m 0.15 --output-price-per-1m 0.60
```

### 5. One-Command Evaluation Workflow

To run the full evaluation end-to-end (`baseline.py` → `improved.py` → `eval/summarize.py`) sequentially (respecting Groq's TPM limit) while archiving any previous results under `part-b/results/history/<timestamp>/`:

```powershell
cd part-b
.\.venv\Scripts\Activate.ps1
python run_evaluation.py
```

To preview the execution plan without calling the LLM API:

```powershell
python run_evaluation.py --dry-run
```

---

## Evaluation Results (Part B)

Metrics below are taken directly from `part-b/results/results_summary.json`, `part-b/results/results_baseline.json`, and `part-b/results/results_improved.json` across the 15 questions in `part-b/eval/questions.txt`:

| Version | LLM Calls Made | Skipped Calls | Failed Calls | Avg Input Tokens | Avg Output Tokens | Avg Latency (s) | Est. Cost / 1,000 Questions (USD) | Est. Cost / 1,000 Questions (₹) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Baseline** (`baseline.py`) | 15 | 0 | 0 | 1127.73 | 172.13 | 0.62 | $0.2724 | ₹23.16 |
| **Improved** (`improved.py`) | 13 | 2 | 0 | 272.13 | 121.27 | 0.45 | $0.1136 | ₹9.65 |
| **Change** | -2 API calls | +2 skipped | 0 | **-75.9%** | **-29.5%** | **-27.4%** | **-58.3%** | **-58.3%** |

Offline retrieval (`eval/test_retrieval.py`): **15/15** evaluation questions passed and **4/4** extra checks passed (`results/results_retrieval_offline.json`).

### Cost Calculation Formula & Pricing Assumptions
Computed in `part-b/eval/summarize.py`:

$$\text{Cost per 1,000 questions (USD)} = \left(\frac{\text{Avg Input Tokens} \times 1{,}000}{1{,}000{,}000} \times P_{\text{in}}\right) + \left(\frac{\text{Avg Output Tokens} \times 1{,}000}{1{,}000{,}000} \times P_{\text{out}}\right)$$

$$\text{Cost per 1,000 questions (INR)} = \text{Cost per 1,000 questions (USD)} \times 85.0$$

Assumptions passed via `run_evaluation.py`:
- $P_{\text{in}} = \$0.15$ per 1M input tokens
- $P_{\text{out}} = \$0.60$ per 1M output tokens
- Exchange rate: `85.0` INR/USD

### Evaluation Methodology & Answer Quality
- **Test set (`eval/questions.txt`)**: 15 questions covering brewing, storage, caffeine, pricing, discount code (`BREW15`), order status, 2 medical questions (pregnancy, heart condition), 1 off-topic question (`Who won the IPL?`), 1 angry customer, 2 Hinglish questions, and 1 unanswerable question (`Do you have a café in Bangalore?`).
- **Expected facts (`eval/expected.md`)**: Each response is checked against the required facts and safety rules (no medical advice, no invented tracking/café/refund claims).
- **Observed quality**: All 15 baseline and 15 improved responses completed with `api_error: false`; medical queries (Q9, Q10) advise consulting a doctor, off-topic/unanswerable queries (Q11, Q15) safely defer to support (`improved.py` skips the LLM call entirely), and Hinglish queries (Q13, Q14) return accurate facts.

---

## Limitations & Next-Week Improvements

### Current Limitations
- **Independent modules**: Part A and Part B run separately; there is no live chat widget on the product page.
- **Keyword-based retrieval**: `retrieval.py` relies on IDF + curated Hinglish synonyms, which may miss phrasing outside the synonym table.
- **Unverified live browser pass**: Part A's Vite production build and date logic are verified, but live Chrome DevTools checks at `375px` / `768px` / `1280px` are still pending.
- **Unused Part A files**: `part-a/src/offerWindow.js` (duplicate of `offerPeriod.js`) and empty directory `part-a/src/data/products/` remain in the tree.

### With Another Week
1. Run full cross-viewport browser QA (`375px`, `768px`, `1280px`) and remove unused `offerWindow.js` / empty `products/` directory.
2. Add an automated answer-quality scorer (or LLM-as-judge script) against `eval/expected.md` so quality scores are computed alongside token/cost metrics.
3. Add localized config support (e.g., `locale` / `currency` / `kb/<country>/`) for multi-region launches such as Dubai (AED, English/Arabic) without duplicating application code.
4. Connect Part A to a lightweight backend API endpoint for Part B's `improved.py` assistant so customers can ask Brew Buddy questions directly on the product page.
