import { motion } from "framer-motion";

export default function ProductSwitcher({ products, activeId, onChange }) {
  if (!Array.isArray(products) || products.length === 0) {
    return null;
  }

  return (
    <div className="container switcher-wrap">
      <div className="product-switcher" role="group" aria-label="Choose a product">
        {products.map((item) => {
          const selected = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              className={selected ? "switch-button is-selected" : "switch-button"}
              aria-pressed={selected}
              onClick={() => onChange(item.id)}
            >
              {selected ? (
                <motion.span
                  layoutId="switch-pill"
                  className="switch-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              ) : null}
              <span className="switch-label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
