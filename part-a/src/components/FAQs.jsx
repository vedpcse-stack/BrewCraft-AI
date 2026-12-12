import DataNotice from "./DataNotice.jsx";

export default function FAQs({ faqs }) {
  const items = Array.isArray(faqs) ? faqs : [];

  return (
    <section className="section-block" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Questions</h2>
      {items.length === 0 ? <DataNotice message="FAQs are missing." /> : null}
      {items.length > 0 && items.length !== 4 ? (
        <DataNotice message="This product does not list four FAQs." />
      ) : null}
      <div className="faq-list">
        {items.map((faq) => (
          <details key={faq.question} className="faq-item">
            <summary>{faq.question}</summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
