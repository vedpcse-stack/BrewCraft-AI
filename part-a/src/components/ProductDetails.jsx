import { useState } from "react";
import { motion } from "framer-motion";
import DataNotice from "./DataNotice.jsx";
import HeroStage from "./HeroStage.jsx";
import { ArrowIcon } from "./Icons.jsx";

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

const ease = [0.22, 1, 0.36, 1];

const copy = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};

const line = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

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
      <HeroStage
        image={product.image}
        alt={product.imageAlt}
        name={product.name}
        imageFailed={imageFailed}
        onImageError={() => setImageFailed(true)}
      />

      <motion.div className="product-summary" variants={copy} initial="hidden" animate="show">
        <motion.p className="eyebrow" variants={line}>
          Daily Brew
        </motion.p>
        <motion.h1 id="product-name" variants={line}>
          {product.name || "Product name unavailable"}
        </motion.h1>
        {product.size ? (
          <motion.p className="product-size" variants={line}>
            {product.size}
          </motion.p>
        ) : (
          <DataNotice message="Product size is missing." />
        )}
        {product.summary ? (
          <motion.p className="product-lead" variants={line}>
            {product.summary}
          </motion.p>
        ) : null}

        <motion.div className="price-row" variants={line}>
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
        </motion.div>

        <motion.div className="cta-row" variants={line}>
          <a className="btn btn-primary" href="#benefits">
            Discover this brew
            <ArrowIcon size={18} />
          </a>
          <a className="btn btn-ghost" href="#reviews">
            Read reviews
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
