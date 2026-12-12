"""Keyword retrieval over kb/. This module does not call a model.

Each entry is scored with inverse document frequency (IDF) plus a lightweight
topic-intent boost so rare domain words (such as "pregnancy" or "BREW15")
outweigh common words. Relevance thresholds ensure we return 0 to 3 genuinely
relevant entries rather than padding with unrelated notes.
"""

from __future__ import annotations

import math
import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent
KB_DIR = ROOT / "kb"
TOP_K = 3
MIN_SCORE = 2.5
MIN_RATIO = 0.65

# Whole-word swaps so Hinglish, spelling variations, and everyday expressions
# match the English knowledge base without needing an LLM or embeddings.
_SYNONYMS = {
    "kitne": "how many",
    "kitna": "how many",
    "kitni": "how many",
    "din": "days",
    "chalega": "finish",
    "chalegi": "finish",
    "tikega": "finish",
    "tikegi": "finish",
    "last": "finish",
    "lasts": "finish",
    "fridge": "refrigerated",
    "refrigerator": "refrigerated",
    "frij": "refrigerated",
    "kaise": "how",
    "kesa": "how",
    "kese": "how",
    "banate": "make",
    "banaye": "make",
    "banaun": "make",
    "banau": "make",
    "banana": "make",
    "banta": "make",
    "banti": "make",
    "thanda": "cold",
    "thandi": "cold",
    "garam": "hot",
    "garm": "hot",
    "paani": "water",
    "pani": "water",
    "dudh": "milk",
    "doodh": "milk",
    "nahi": "not",
    "nahin": "not",
    "nhi": "not",
    "aaya": "delivery status",
    "aayi": "delivery status",
    "pahuncha": "delivery status",
    "daam": "price",
    "kimat": "price",
    "keemat": "price",
    "cost": "price",
    "costs": "price",
    "pricing": "price",
    "promo": "discount offer code",
    "promocode": "discount offer code",
    "coupon": "discount offer code",
    "voucher": "discount offer code",
    "deal": "discount offer",
    "late": "delivery status",
    "delayed": "delivery status",
    "delay": "delivery status",
    "missing": "delivery status",
    "pending": "delivery status",
    "tracking": "delivery status",
    "track": "delivery status",
    "pregnant": "pregnancy",
    "medical": "health",
    "medicine": "medication",
    "cafe": "cafe",
    "café": "cafe",
}

_STOPWORDS = {
    "a",
    "an",
    "the",
    "of",
    "to",
    "and",
    "or",
    "for",
    "in",
    "on",
    "my",
    "your",
    "you",
    "is",
    "it",
    "this",
    "that",
    "with",
    "from",
    "at",
    "be",
    "do",
    "does",
    "did",
    "what",
    "how",
    "should",
    "can",
    "i",
    "we",
    "our",
    "me",
    "if",
    "about",
    "please",
    "there",
    "have",
    "has",
    "had",
    "after",
    "before",
    "much",
    "many",
    "use",
    "used",
    "using",
    "drink",
    "drinking",
    "want",
    "need",
    "help",
    "helping",
    "nobody",
    "someone",
    "anyone",
    "ridiculous",
    "okay",
    "ok",
    "days",
    "day",
    "daily",
    "not",
    "hasn",
    "t",
    "ho",
    "hai",
    "ka",
    "ki",
    "ke",
    "ko",
    "se",
    "mein",
    "kya",
    "yeh",
    "ye",
    "bhi",
}

# Topic signals give priority to the matching KB category when the customer
# asks about a clear intent such as discounts, delivery/orders, or health.
_TOPIC_SIGNALS: dict[str, set[str]] = {
    "offers": {"discount", "offer", "code", "brew15"},
    "orders": {"order", "delivery", "ship", "status", "return", "damaged", "refund"},
    "health-safety": {"pregnancy", "heart", "condition", "doctor", "medication", "health"},
    "caffeine": {"caffeine", "mg"},
    "storage": {"store", "refrigerated", "freeze", "unopened", "airtight", "sunlight", "finish"},
    "brewing": {"make", "brew", "steep", "strain", "serve", "boil", "teaspoon"},
    "products": {"price", "mrp", "pack", "bag", "pouch"},
}

_DELIVERY_TERMS = {"delivery", "ship", "status"}
_RETURN_TERMS = {"return", "damaged", "wrong", "photo", "refund"}

_TOKEN = re.compile(r"[a-z0-9]+")


@dataclass(frozen=True)
class Entry:
    id: str
    topic: str
    text: str

    def render(self) -> str:
        return f"id: {self.id}\ntopic: {self.topic}\ntext: {self.text}"


def load_entries() -> list[Entry]:
    """Read every knowledge-base file. Files without an id line are skipped."""
    if not KB_DIR.is_dir():
        return []
    entries: list[Entry] = []
    for path in sorted(KB_DIR.glob("kb-*")):
        if not path.is_file():
            continue
        fields = _parse_fields(path.read_text(encoding="utf-8"))
        if "id" not in fields or "text" not in fields:
            continue
        entries.append(
            Entry(
                id=fields["id"],
                topic=fields.get("topic", ""),
                text=fields["text"],
            )
        )
    return entries


def retrieve(question: str, limit: int = TOP_K) -> list[Entry]:
    """Return up to `limit` genuinely relevant entries above score thresholds."""
    ranked = rank_entries(question)
    if not ranked or ranked[0][1] < MIN_SCORE:
        return []
    cutoff = max(MIN_SCORE, ranked[0][1] * MIN_RATIO)
    return [entry for entry, score in ranked[:limit] if score >= cutoff]


def rank_entries(question: str) -> list[tuple[Entry, float]]:
    """Score every entry. Exposed so a retrieval check can show why a row won."""
    entries = load_entries()
    if not entries:
        return []
    documents = [_terms(f"{entry.topic} {entry.text}") for entry in entries]
    document_frequency: dict[str, int] = {}
    for terms in documents:
        for term in terms:
            document_frequency[term] = document_frequency.get(term, 0) + 1
    total = len(entries)
    idf = {
        term: math.log((1 + total) / (1 + count)) + 1
        for term, count in document_frequency.items()
    }
    query = _terms(question)
    active_topics = {
        topic
        for topic, signals in _TOPIC_SIGNALS.items()
        if any(_stem(sig) in query or sig in query for sig in signals)
    }
    is_delivery_query = bool(query & _DELIVERY_TERMS) and not bool(query & _RETURN_TERMS)
    if "not arrived" in question.lower() or "hasn't arrived" in question.lower():
        is_delivery_query = True
        active_topics.add("orders")

    ranked: list[tuple[Entry, float]] = []
    for entry, terms in zip(entries, documents):
        score = sum(idf[term] for term in query if term in terms)
        if score > 0 and entry.topic in active_topics:
            score += 2.0
        if is_delivery_query and entry.topic == "orders":
            # Prioritize shipping/order-status notes over return-policy notes
            # when the customer is asking about a late or unarrived order.
            if "damaged" in terms and "status" not in terms:
                score -= 3.5
            else:
                score += 2.0
        ranked.append((entry, max(score, 0.0)))
    ranked.sort(key=lambda item: (-item[1], item[0].id))
    return ranked


def _parse_fields(raw: str) -> dict[str, str]:
    fields: dict[str, str] = {}
    for line in raw.splitlines():
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        fields[key.strip()] = value.strip()
    return fields


def _terms(text: str) -> set[str]:
    folded = unicodedata.normalize("NFKD", text)
    folded = "".join(char for char in folded if not unicodedata.combining(char))
    folded = folded.lower()
    # Handle multi-word delivery expressions before single-word swaps.
    folded = re.sub(r"\b(hasn't|hasnt|not)\s+arrived\b", "delivery status", folded)
    for source, target in _SYNONYMS.items():
        folded = re.sub(rf"\b{source}\b", target, folded)
    terms: set[str] = set()
    for token in _TOKEN.findall(folded):
        if token in _STOPWORDS:
            continue
        stemmed = _stem(token)
        if stemmed and stemmed not in _STOPWORDS:
            terms.add(stemmed)
    return terms


def _stem(word: str) -> str:
    """Strip a trailing plural or tense marker so 'opened' can match 'opening'."""
    for suffix in ("ing", "ed", "es"):
        if word.endswith(suffix) and len(word) - len(suffix) >= 4:
            return word[: -len(suffix)]
    if word.endswith("s") and not word.endswith("ss") and len(word) > 4:
        return word[:-1]
    return word


def main() -> None:
    question = "How do I make cold brew at home?"
    print(question)
    for entry, score in rank_entries(question)[:5]:
        print(f"{score:.2f} {entry.id} {entry.topic}")


if __name__ == "__main__":
    main()
