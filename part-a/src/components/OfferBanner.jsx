import DataNotice from "./DataNotice.jsx";
import { formatOfferDate, isOfferActive, parseDateOnly } from "../offerPeriod.js";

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
    <aside className="offer-banner" aria-label="Current offer">
      <div className="offer-banner-inner">
        <p className="offer-kicker">Current offer</p>
        <h2 className="offer-title">{offer.title}</h2>
        <p className="offer-description">{offer.description}</p>
        <p className="offer-code">
          Code <strong>{offer.code}</strong>
        </p>
        <p className="offer-dates">
          {formatOfferDate(offer.startDate)} – {formatOfferDate(offer.endDate)}
        </p>
      </div>
    </aside>
  );
}
