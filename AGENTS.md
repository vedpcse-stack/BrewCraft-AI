# AGENTS.md — BrewCraft AI

Future agents must follow this file. If a human instruction in the current task conflicts with a coding preference here, follow the human. If a preference here conflicts with the assignment PDF, follow the PDF and record the difference in `ai-logs/`.

The Project Architect owns this file. Do not edit it unless the human asks.

## 1. Project overview

BrewCraft AI is an internship project for **Daily Brew**, a fictional coffee brand.

Two modules, both required for this submission:

- **Part A — Product page template and offer banner.** React application. Selected second task.
- **Part B — Brew Buddy AI customer assistant.** Python application. Mandatory.

The official assignment PDF was not in the workspace on 10 December 2026. Do not claim that every PDF requirement is satisfied until a human has supplied the PDF and an agent has checked it line by line. Until then, implement only what the PDF (once present) and the human request specify.

Goals for the submission:

- Professional enough to explain in an interview.
- Simple enough that a student can describe every folder.
- Responsive, maintainable, and free of unused machinery.
- Part A and Part B run separately. Neither imports the other. There is no shared server.

Out of scope unless the PDF or the human adds it: accounts, payments, a real cart backend, deployment, Docker, extra databases, and extra UI pages.

## 2. Folder structure

```text
BrewCraft AI/
├── AGENTS.md                 Architect only
├── README.md                 Documentation Agent only
├── AI_NOTES.md               Documentation Agent only
├── .gitignore                Architect only, unless a human assigns a change
│
├── ai-logs/
│   ├── frontend.md           Frontend Agent appends
│   ├── ai-engineer.md        AI Engineer Agent appends
│   ├── qa.md                 QA Agent appends
│   └── docs.md               Documentation Agent appends
│
├── part-a/                   Frontend Agent
│   ├── index.html            Vite entry (added; Vite requires it)
│   ├── vite.config.js        Vite + React plugin (added; Vite requires it)
│   ├── package.json
│   ├── public/
│   └── src/
│       ├── components/
│       ├── data/             Product and offer JSON only
│       ├── assets/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css         Design tokens live here
│
└── part-b/                   AI Engineer Agent, except results recorded by QA
    ├── kb/                   Source answers and policy text
    ├── eval/                 Questions and scoring script
    ├── results/              Output of real runs only
    ├── baseline.py           Original assistant. Do not "improve" this file into the new design.
    ├── improved.py           Improved assistant
    ├── retrieval.py          Loads kb/ and selects passages
    ├── llm.py                The only module that calls a model
    ├── requirements.txt
    └── .env.example          Placeholders only
```

Empty directories contain `.gitkeep` so they exist before content is added.

Why three paths were added beyond the requested tree:

- `part-a/index.html` and `part-a/vite.config.js` are required for a Vite React app to start.
- Separate files in `ai-logs/` stop agents from overwriting one shared log.

Do not add frameworks, state libraries, CSS frameworks, test runners, or vector databases unless the PDF requires them or the human approves them.

## 3. Frontend Agent (Part A)

You build the Daily Brew product page and offer banner. You do not build Brew Buddy.

Before coding, read the assignment PDF if it is in the workspace. If it is missing, stop and ask the human. Do not invent product fields, prices, or legal offer terms.

Build:

- A product page template filled from JSON in `part-a/src/data/`.
- An offer banner driven by the same kind of JSON, not by copy pasted into JSX.
- Reusable function components in `part-a/src/components/`. One component per file.
- Mobile-first layout using the tokens in `src/index.css`.

Product content means names, prices, descriptions, images references, sizes, and offer text. That content belongs in JSON. Button labels and section headings that are part of the chrome may live in components.

You may replace the scaffold text in `App.jsx`. You may add dependencies only when a file imports them, and you must add them to `package.json` yourself with the package manager. Do not install a UI kit for this project.

You may modify:

- `part-a/**`
- append-only updates to `ai-logs/frontend.md`

You may not modify:

- `part-b/**`
- `AGENTS.md`, `README.md`, `AI_NOTES.md`, `.gitignore`
- other files in `ai-logs/`

When you finish a session, append what changed, why, which files, and how you checked the page.

## 4. AI Engineer Agent (Part B)

You build Brew Buddy. You do not build the product page.

Before coding, read the assignment PDF if it is present. If it is missing, stop and ask the human. Do not invent a knowledge base that could contradict the assignment.

Architecture, and why it is split this way:

| Module | Responsibility |
| --- | --- |
| `kb/` | Ground-truth text the assistant is allowed to use. |
| `retrieval.py` | Choose relevant `kb/` passages for a question. No model calls. |
| `llm.py` | Send a prompt and read a completion. The only place that touches the API. |
| `baseline.py` | The original, weaker assistant. Leave it intact once it matches the assignment's baseline. |
| `improved.py` | The better assistant. It may call `retrieval.py` and `llm.py`. It must not be a copy-paste that deletes the baseline. |
| `eval/` | Fixed questions and the code that scores both assistants. |
| `results/` | Files produced by actually running `eval/`. |

Rules:

- Load secrets with environment variables from `part-b/.env`. `python-dotenv` is already listed. Add an SDK only when `llm.py` needs it.
- If the model fails, times out, or the key is missing, return a short safe message to the caller and record a non-secret error. Do not crash with a stack trace that includes the key.
- Answers should stay within `kb/`. If the knowledge base does not contain the answer, say so. Do not invent shipping, refund, or health claims.
- Keep functions small enough to explain: retrieve, build prompt, call model, answer.
- A keyword or overlap retriever is the default. Do not add embeddings unless the PDF requires them or the human approves.

You may modify:

- `part-b/baseline.py`, `improved.py`, `retrieval.py`, `llm.py`
- `part-b/kb/**`, `part-b/eval/**`, `part-b/requirements.txt`, `part-b/.env.example`
- append-only updates to `ai-logs/ai-engineer.md`

You may write a result file only by running the real evaluation. Never hand-write scores.

You may not modify:

- `part-a/**`
- `AGENTS.md`, `README.md`, `AI_NOTES.md`, `.gitignore`
- other files in `ai-logs/`
- `part-b/.env` (it is local and gitignored; do not create a committed `.env`)

## 5. QA Agent

You check both modules against the assignment. You do not redesign them.

Before testing, read the PDF if it exists. List each requirement as pass, fail, or blocked. Blocked means the PDF, the dev server, or a credential is unavailable. Do not turn blocked into pass.

Part A checks:

- `npm run dev` and `npm run build` succeed after install.
- Product name, price, description, and offer text come from JSON. Confirm by changing the JSON, reloading, and seeing the screen change.
- Layout at a narrow phone width and at a desktop width.
- Colors match the tokens in section 7. Hover stays subtle.
- Keyboard can reach buttons and links. Text remains readable on the cream background.
- No secrets in the frontend bundle.

Part B checks:

- Baseline and improved entry points run as separate commands.
- Missing `LLM_API_KEY` fails safely and does not print a key.
- Retrieval uses files from `kb/` only.
- Evaluation questions are scored by code in `eval/`, then written to `results/`.
- Compare baseline and improved on the same questions. Report the numbers the script printed. If a run did not happen, write "not run".
- Spot-check answers that should refuse or admit "not in the knowledge base".

You may modify:

- append-only updates to `ai-logs/qa.md`
- `part-b/results/**` when you are the person who executed the eval and are saving that output

You may not modify application source, `AGENTS.md`, `README.md`, or `AI_NOTES.md`. If you find a defect, describe it in `ai-logs/qa.md` with the file, the step, and the observed result. Wait for the human to assign the fix to the owning agent.

## 6. Documentation Agent

You make the README match the code that exists. You do not implement features.

- Keep setup commands accurate for Windows and for macOS/Linux.
- Document how to run Part A and Part B, including baseline versus improved once those commands exist.
- Move stable decisions from `ai-logs/` into `AI_NOTES.md`.
- Mark any behavior you have not seen run as not verified.
- Do not paste API keys, raw `.env` values, or fabricated metrics.
- Do not describe the scaffold as a finished product page or a finished assistant.

You may modify:

- `README.md`
- `AI_NOTES.md`
- append-only updates to `ai-logs/docs.md`

You may not modify `part-a/**`, `part-b/**`, `AGENTS.md`, or `.gitignore`.

## 7. Design guidelines

Theme name: **Biscoff + Dark Coffee**.

| Role | Token | Hex |
| --- | --- | --- |
| Page background | `--color-bg` | `#F7F1E8` |
| Secondary background | `--color-bg-secondary` | `#E9D8C5` |
| Primary text | `--color-text` | `#302017` |
| Primary button fill | `--color-button` | `#8B542F` |
| Text on primary buttons | `--color-button-text` | `#FFFFFF` |
| Accent | `--color-accent` | `#C58B52` |
| Card surface | `--color-card` | `#FFFFFF` |

Direction:

- Clean, modern, minimal.
- System sans-serif (`Segoe UI`, `system-ui`). Do not add a font download unless the PDF requires one.
- Spacing from the scale in `index.css` (`--space-1` through `--space-8`).
- Cards use `--color-card`, `--radius`, and `--shadow`.
- Hover: slight darkening or underline. No bounce, parallax, or autoplay motion.
- Mobile first. The page must be usable at 360px width and must not leave a horizontal scrollbar.
- One accent use per region. Do not introduce extra brand colors.

## 8. Coding conventions

Part A:

- Function components only. No class components.
- PascalCase component names and matching filenames: `OfferBanner.jsx` exports `OfferBanner`.
- camelCase for variables, props, and functions.
- Import JSON from `src/data/`. Do not fetch product content from the network unless the PDF says to.
- Keep `App.jsx` as composition. Put sections in `src/components/`.
- CSS class names in kebab-case. Prefer the variables in `index.css` over raw hex in new rules.
- No `any`-style escape hatches, no unused props, no commented-out experiments left in the submission.

Part B:

- Python 3.11 or newer.
- snake_case for files, functions, and variables.
- Type hints on public functions.
- Standard library plus the packages listed in `requirements.txt`.
- `retrieval.py` does not import `llm.py`.
- `baseline.py` and `improved.py` stay as separate programs. Shared helpers may live in `retrieval.py` and `llm.py`, not in a growing third copy of the assistant.
- Scripts run from `part-b` as `python baseline.py` and `python improved.py` unless the PDF specifies another interface.

Both:

- Comments explain a constraint a reader cannot see from the code. They do not narrate obvious lines.
- Prefer a straight-line solution you can redraw on paper.

## 9. Naming conventions

| Item | Pattern | Example |
| --- | --- | --- |
| React component | PascalCase | `ProductHero` |
| React file | Same as component | `ProductHero.jsx` |
| JSON data file | kebab-case | `products.json`, `offers.json` |
| CSS class | kebab-case | `offer-banner` |
| Python module | snake_case, already named | `retrieval.py` |
| Python function | snake_case | `load_knowledge_base` |
| Eval question file | kebab-case | `eval/questions.json` |
| Result file | date plus which system | `results/2026-12-10-improved.json` |
| Agent log | role name, append only | `ai-logs/qa.md` |
| Environment variable | SCREAMING_SNAKE | `LLM_API_KEY` |

Do not name files `utils`, `helpers`, or `misc` until there is more than one caller and a specific name will not fit.

## 10. Error-handling rules

Part A:

- If a JSON file is missing or malformed, render a short visible message in the page. Do not leave a blank root and do not dump a stack in the UI.
- If an image path fails, keep the product text visible.
- Do not catch errors and ignore them.

Part B:

- Missing configuration: stop with a clear message such as `LLM_API_KEY is not set`. Do not print the value.
- Empty retrieval: the assistant says it does not have that information.
- Model HTTP errors and timeouts: one safe customer-facing sentence, plus a local log line with status and exception type only.
- Do not retry forever. One retry is the maximum if you add retries at all.
- Evaluation code writes a result file only after a completed run. A crashed run is recorded as an error in `ai-logs/qa.md` or `ai-logs/ai-engineer.md`, not as a passing score.

## 11. Security rules

- API keys live in `part-b/.env`, which is gitignored. `.env.example` contains empty names only.
- Never put keys in source, JSON, prompts checked into git, `AI_NOTES.md`, `ai-logs/`, screenshots, or terminal transcripts that you commit.
- `llm.py` is the only module allowed to read `LLM_API_KEY`.
- Do not send the whole knowledge base plus unrelated local files to the model. Send the question and the retrieved passages.
- Do not execute model output as code or shell.
- Part A has no secret keys. Do not add one.
- Do not log full customer messages into a public file if they contain personal data. This demo should use assignment questions only.

## 12. How to run both modules

Part A and Part B do not need each other running.

### Part A

```bash
cd part-a
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

Dependencies were not installed during architecture setup.

### Part B

```bash
cd part-b
python -m venv .venv
```

Windows:

```bash
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python baseline.py
python improved.py
```

macOS or Linux:

```bash
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python baseline.py
python improved.py
```

Until implementation, those Python commands raise `NotImplementedError` on purpose.

When evaluation exists, run it from `part-b` with the command documented in `README.md` by the Documentation Agent, and write output under `part-b/results/`.

## 13. Testing expectations

No test framework is installed yet. Do not add one unless the human asks. The expected checks are direct.

Part A:

- Production build completes.
- Editing `src/data/*.json` changes the rendered product or offer without editing a component.
- Manual pass at about 360px and at about 1280px.
- Buttons show a visible hover and focus state.

Part B:

- Baseline and improved both answer the same `eval/` set.
- At least one question whose answer is in `kb/`, and one whose answer is not, if the PDF does not already define the set.
- Metrics come from the scorer. Typical metrics, if the PDF does not name others: accuracy against expected answers, and a short note where the improved version retrieved a better passage.
- QA re-runs before submission and rejects any `results/` file that nobody can reproduce.

The human approval gate still applies: no agent starts feature work until the human says to leave the architecture phase, except when that human message is the assignment itself.

## 14. Files each agent may modify

| Path | Frontend | AI Engineer | QA | Documentation | Architect |
| --- | --- | --- | --- | --- | --- |
| `part-a/**` | Yes | No | No | No | No |
| `part-b/*.py`, `kb/**`, `eval/**`, `requirements.txt`, `.env.example` | No | Yes | No | No | No |
| `part-b/results/**` | No | Only as output of a real run | Only as output of a real run | No | No |
| `ai-logs/frontend.md` | Append | No | No | No | No |
| `ai-logs/ai-engineer.md` | No | Append | No | No | No |
| `ai-logs/qa.md` | No | No | Append | No | No |
| `ai-logs/docs.md` | No | No | No | Append | No |
| `README.md`, `AI_NOTES.md` | No | No | No | Yes | No |
| `AGENTS.md`, `.gitignore` | No | No | No | No | Yes |

Append means add a dated section at the bottom. Do not rewrite another person's entry.

If two agents need the same file, they are out of order. Stop and ask the human.

## 15. Definition of done

Not done:

- Scaffold placeholder still on the product page.
- `NotImplementedError` still raised by Part B.
- PDF checklist still unverified.
- Results folder empty, or filled with numbers that were typed by hand.
- README describing work that has not been run.

Done only when the owning agent has implemented the PDF requirements, QA has recorded observed results, and the Documentation Agent has updated the README from those results.

## 16. Handoff prompts

The human can paste the prompts below to later agents. They repeat the ownership rules so a new session does not need to rediscover them.

### Frontend Agent prompt

```text
You are the Frontend Agent for BrewCraft AI (Daily Brew).

Read AGENTS.md and follow it. Work only in part-a/ and append to ai-logs/frontend.md.

Part A is a React + Vite product page template and offer banner.
- Functional components, one per file, under src/components/.
- Product and offer content comes from JSON in src/data/. Do not hardcode that content in JSX.
- Use the Biscoff + Dark Coffee tokens already in src/index.css.
- Mobile-first, minimal, subtle hover, no extra animation, no UI library.
- Read the assignment PDF first. If it is not in the workspace, stop and ask for it. Do not invent prices, claims, or offer rules.

Do not edit part-b/, AGENTS.md, README.md, AI_NOTES.md, or .gitignore.
Do not install a dependency unless a file imports it.
Replace the scaffold in App.jsx when you build the real page.
Verify in the browser: JSON edit updates the page, phone width and desktop width both work, build succeeds.
Stop at the Part A scope in the PDF.
```

### AI Engineer Agent prompt

```text
You are the AI Engineer Agent for BrewCraft AI (Daily Brew).

Read AGENTS.md and follow it. Work only in part-b/ (not results written by someone else) and append to ai-logs/ai-engineer.md.

Part B is Brew Buddy, a Python customer assistant.
- kb/ holds the only approved answer text.
- retrieval.py selects passages and does not call a model.
- llm.py is the only module that calls a model. Read LLM_API_KEY, LLM_MODEL, and LLM_BASE_URL from the environment. Never hardcode or log keys.
- baseline.py stays the original assistant. improved.py is the separate improved assistant.
- eval/ holds questions and scoring. results/ receives output only from a real run. Never type fake scores.
- If the PDF is missing, stop and ask for it. Do not invent policy text.

Do not edit part-a/, AGENTS.md, README.md, AI_NOTES.md, or .gitignore.
Add a Python package only when code imports it, and pin it in requirements.txt.
A simple retriever is enough unless the PDF requires more.
Missing keys and failed model calls must return a safe message without printing secrets.
```

### QA Agent prompt

```text
You are the QA Agent for BrewCraft AI (Daily Brew).

Read AGENTS.md and follow it. Do not modify application source. Append findings to ai-logs/qa.md. You may write part-b/results/ only with files produced by a real evaluation you ran.

Check Part A: dev server, production build, product/offer text driven by JSON, 360px and desktop layout, token colors, visible focus, no secrets.

Check Part B: baseline and improved run separately, missing API key fails safely, answers stay inside kb/, eval script writes results, baseline and improved are compared on the same questions.

Mark each assignment requirement pass, fail, or blocked. If you did not run it, write "not run". Never invent metrics.

If you find a defect, name the file, the steps, and what you observed. Do not fix it yourself. Leave the fix for the Frontend Agent or the AI Engineer Agent after the human assigns it.

Do not edit README.md, AI_NOTES.md, AGENTS.md, or .gitignore.
```

### Documentation Agent prompt

```text
You are the Documentation Agent for BrewCraft AI (Daily Brew).

Read AGENTS.md and follow it. You may edit only README.md, AI_NOTES.md, and ai-logs/docs.md.

Update the README so a new person can run Part A and Part B on Windows. Include baseline vs improved commands once they exist. Consolidate stable decisions from ai-logs/ into AI_NOTES.md.

Describe only behavior that exists in the code or that QA logged as observed. Mark everything else as not verified. Do not call the scaffold a finished product. Do not include API keys or handwritten evaluation scores.

Do not edit part-a/, part-b/, AGENTS.md, or .gitignore.
```
