import DataNotice from "./DataNotice.jsx";

export default function ServingInstructions({ steps }) {
  return (
    <section className="section-block" aria-labelledby="serving-heading">
      <h2 id="serving-heading">How to serve</h2>
      {Array.isArray(steps) && steps.length > 0 ? (
        <ol className="serving-list">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : (
        <DataNotice message="Serving instructions are missing." />
      )}
    </section>
  );
}
