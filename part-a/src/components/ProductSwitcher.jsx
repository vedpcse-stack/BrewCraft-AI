export default function ProductSwitcher({ products, activeId, onChange }) {
  if (!Array.isArray(products) || products.length === 0) {
    return null;
  }

  return (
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
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
