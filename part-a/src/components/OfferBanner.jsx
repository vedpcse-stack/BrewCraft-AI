import { useState } from "react";
import { motion } from "framer-motion";
import DataNotice from "./DataNotice.jsx";
import { CheckIcon, CopyIcon } from "./Icons.jsx";
import { formatOfferDate, isOfferActive, parseDateOnly } from "../offerPeriod.js";

function CodeButton({ code }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="offer-code" onClick={copy}>
      <span className="offer-code-label">Code</span>
      <strong>{code}</strong>
      {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
      <span className="visually-hidden" role="status">
        {copied ? "Code copied" : "Copy code"}
      </span>
    </button>
  );
}

export default function OfferBanner({ offer, today = new Date() }) {
  if (!offer || typeof offer !== "object") {
    return <DataNotice message="Offer details could not be loaded." />;
  }

  const start = parseDateOnly(offer.startDate);
  const end = parseDateOnly(offer.endDate);

  if (!start || !end || start > end) {
    return <DataNotice message="Offer dates are missing or not valid." />;
  }

  if (!isOfferActive(offer, today)) {
    return null;
  }

  const missing = [];
  if (!offer.title) missing.push("title");
  if (!offer.description) missing.push("description");
  if (!offer.code) missing.push("code");

  if (missing.length > 0) {
    return (
      <DataNotice message={`Offer is missing: ${missing.join(", ")}.`} />
    );
  }

  return (
    <motion.aside
      className="offer-banner"
      aria-label="Current offer"
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="container offer-banner-inner">
        <p className="offer-kicker">Current offer</p>
        <p className="offer-copy">
          <strong className="offer-title">{offer.title}</strong>
          <span className="offer-description">{offer.description}</span>
        </p>
        <CodeButton code={offer.code} />
        <p className="offer-dates">
          {formatOfferDate(offer.startDate)} – {formatOfferDate(offer.endDate)}
        </p>
      </div>
    </motion.aside>
  );
}
