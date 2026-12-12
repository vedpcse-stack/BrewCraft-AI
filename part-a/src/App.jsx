import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import catalog from "./data/catalog.json";
import classicColdBrew from "./data/classic-cold-brew.json";
import hazelnutColdBrew from "./data/hazelnut-cold-brew.json";
import offer from "./data/offers.json";
import DataNotice from "./components/DataNotice.jsx";
import Footer from "./components/Footer.jsx";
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
    <MotionConfig reducedMotion="user">
      <div className="site">
        <OfferBanner offer={offer} />
        <Navbar />
        <main className="page">
          <ProductSwitcher
            products={listed.map((item) => ({
              id: item.id,
              label: productsById[item.id]?.name || item.label,
            }))}
            activeId={productId}
            onChange={setProductId}
          />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={productId}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {product ? (
                <ProductPage product={product} />
              ) : (
                <div className="container">
                  <DataNotice message="No product file is available for this selection." />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
