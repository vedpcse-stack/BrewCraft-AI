import DataNotice from "./DataNotice.jsx";
import { SectionHeading, Stagger, StaggerItem } from "./Reveal.jsx";

export default function ServingInstructions({ steps }) {
  return (
    <div className="dark-panel" aria-labelledby="serving-heading">
      <SectionHeading id="serving-heading" eyebrow="Pour and enjoy">
        How to serve
      </SectionHeading>
      {Array.isArray(steps) && steps.length > 0 ? (
        <Stagger as="ol" className="serving-list">
          {steps.map((step) => (
            <StaggerItem as="li" className="serving-step" key={step}>
              <span>{step}</span>
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <DataNotice message="Serving instructions are missing." />
      )}
    </div>
  );
}
