import { useState } from "react";
import DataNotice from "./DataNotice.jsx";

function formatInr(amount) {
  if (typeof amount !== "number" || Number.isNaN(amount)) {
    return null;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ProductDetails({ product }) {
  const [imageFailed, setImageFailed] = useState(false);
  const price = formatInr(product.price);
  const mrp = formatInr(product.mrp);
  const hasDiscount =
    typeof product.price === "number" &&
    typeof product.mrp === "number" &&
    product.mrp > product.price;
  const saved = hasDiscount ? formatInr(product.mrp - product.price) : null;
  const percentOff = hasDiscount
    ? Math.round((1 - product.price / product.mrp) * 100)
    : null;

  return (
    <section className="product-hero" aria-labelledby="product-name">
      <div className="product-visual">
        {product.image && !imageFailed ? (
          <img
            src={product.image}
            alt={product.imageAlt || product.name || "Product image"}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="image-fallback" role="img" aria-label={product.imageAlt || "Product image unavailable"}>
            <span>{product.name || "Daily Brew"}</span>
          </div>
        )}
      </div>

      <div className="product-summary">
        <p className="eyebrow">Daily Brew</p>
        <h1 id="product-name">{product.name || "Product name unavailable"}</h1>
        {product.size ? <p className="product-size">{product.size}</p> : <DataNotice message="Product size is missing." />}
        {product.summary ? <p className="product-lead">{product.summary}</p> : null}

        <div className="price-row">
          {price ? (
            <p className="price">
              <span className="visually-hidden">Selling price </span>
              {price}
            </p>
          ) : (
            <DataNotice message="Selling price is missing." />
          )}
          {hasDiscount ? (
            <p className="mrp">
              <span className="visually-hidden">Original MRP </span>
              <s>{mrp}</s>
            </p>
          ) : null}
          {hasDiscount ? (
            <p className="discount-note">
              Save {saved} ({percentOff}% off MRP)
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
