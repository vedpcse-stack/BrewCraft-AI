import Benefits from "./Benefits.jsx";
import DataNotice from "./DataNotice.jsx";
import FAQs from "./FAQs.jsx";
import Ingredients from "./Ingredients.jsx";
import ProductDetails from "./ProductDetails.jsx";
import Reviews from "./Reviews.jsx";
import ServingInstructions from "./ServingInstructions.jsx";

export default function ProductPage({ product }) {
  if (!product || typeof product !== "object") {
    return <DataNotice message="Product data could not be loaded." />;
  }

  return (
    <article id="product" className="product-page">
      <div className="container">
        <ProductDetails key={product.id || product.name} product={product} />
      </div>
      <Benefits benefits={product.benefits} />
      <section id="ingredients" className="section section-dark" aria-label="Ingredients and serving">
        <div className="container detail-grid">
          <Ingredients ingredients={product.ingredients} />
          <ServingInstructions steps={product.serving} />
        </div>
      </section>
      <Reviews reviews={product.reviews} />
      <FAQs faqs={product.faqs} />
    </article>
  );
}
