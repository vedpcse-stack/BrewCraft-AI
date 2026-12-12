import DataNotice from "./DataNotice.jsx";

export default function Benefits({ benefits }) {
  if (!Array.isArray(benefits) || benefits.length === 0) {
    return (
      <section className="section-block" aria-labelledby="benefits-heading">
        <h2 id="benefits-heading">Benefits</h2>
        <DataNotice message="Product benefits are missing." />
      </section>
    );
  }

  return (
    <section className="section-block" aria-labelledby="benefits-heading">
      <h2 id="benefits-heading">Benefits</h2>
      {benefits.length !== 3 ? (
        <DataNotice message="This product does not list three benefits." />
      ) : null}
      <ul className="benefit-list">
        {benefits.map((benefit) => (
          <li className="benefit-card" key={benefit.title}>
            <h3>{benefit.title}</h3>
            <p>{benefit.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
