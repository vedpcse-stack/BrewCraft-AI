import { useState } from "react";
import catalog from "./data/catalog.json";
import classicColdBrew from "./data/classic-cold-brew.json";
import hazelnutColdBrew from "./data/hazelnut-cold-brew.json";
import offer from "./data/offers.json";
import DataNotice from "./components/DataNotice.jsx";
import Navbar from "./components/Navbar.jsx";
import OfferBanner from "./components/OfferBanner.jsx";
import ProductPage from "./components/ProductPage.jsx";
import ProductSwitcher from "./components/ProductSwitcher.jsx";

const productsById = {
  [classicColdBrew.id]: classicColdBrew,
  [hazelnutColdBrew.id]: hazelnutColdBrew,
};

export default function App() {
  const listed = Array.isArray(catalog.products) ? catalog.products : [];
  const initialId = productsById[catalog.defaultProductId]
    ? catalog.defaultProductId
    : listed.find((item) => productsById[item.id])?.id;
  const [productId, setProductId] = useState(initialId);
  const product = productsById[productId];

  return (
    <div className="site">
      <Navbar />
      <OfferBanner offer={offer} />
      <main className="page">
        <ProductSwitcher
          products={listed.map((item) => ({
            id: item.id,
            label: productsById[item.id]?.name || item.label,
          }))}
          activeId={productId}
          onChange={setProductId}
        />
        {product ? (
          <ProductPage product={product} />
        ) : (
          <DataNotice message="No product file is available for this selection." />
        )}
      </main>
    </div>
  );
}
