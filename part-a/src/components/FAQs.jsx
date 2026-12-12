import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import DataNotice from "./DataNotice.jsx";
import { PlusIcon } from "./Icons.jsx";
import { SectionHeading, Stagger, StaggerItem } from "./Reveal.jsx";

export default function FAQs({ faqs }) {
  const items = Array.isArray(faqs) ? faqs : [];
  const [openIndex, setOpenIndex] = useState(0);
  const baseId = useId();

  return (
    <section id="faqs" className="section section-faq" aria-labelledby="faq-heading">
      <div className="container container-narrow">
        <SectionHeading id="faq-heading" eyebrow="Good to know">
          Questions
        </SectionHeading>
        {items.length === 0 ? <DataNotice message="FAQs are missing." /> : null}
        {items.length > 0 && items.length !== 4 ? (
          <DataNotice message="This product does not list four FAQs." />
        ) : null}
        <Stagger className="faq-list">
          {items.map((faq, index) => {
            const open = openIndex === index;
            const panelId = `${baseId}-panel-${index}`;
            const buttonId = `${baseId}-button-${index}`;
            return (
              <StaggerItem key={faq.question} className={open ? "faq-item is-open" : "faq-item"}>
                <h3>
                  <button
                    type="button"
                    id={buttonId}
                    className="faq-question"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(open ? -1 : index)}
                  >
                    <span>{faq.question}</span>
                    <span className="faq-plus">
                      <PlusIcon size={20} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="faq-answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p>{faq.answer}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
