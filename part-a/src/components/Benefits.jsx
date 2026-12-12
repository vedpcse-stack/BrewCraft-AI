import DataNotice from "./DataNotice.jsx";
import ParallaxBean from "./ParallaxBean.jsx";
import { Reveal, SectionHeading, Stagger, StaggerItem } from "./Reveal.jsx";
import { CupIcon, DropIcon, PackIcon } from "./Icons.jsx";

const icons = [DropIcon, CupIcon, PackIcon];

export default function Benefits({ benefits }) {
  if (!Array.isArray(benefits) || benefits.length === 0) {
    return (
      <section id="benefits" className="section" aria-labelledby="benefits-heading">
        <div className="container">
          <h2 id="benefits-heading">Benefits</h2>
          <DataNotice message="Product benefits are missing." />
        </div>
      </section>
    );
  }

  return (
    <section id="benefits" className="section section-benefits" aria-labelledby="benefits-heading">
      <ParallaxBean className="bean-benefits" speed={1.2} rotate={30} />
      <div className="container">
        <SectionHeading id="benefits-heading" eyebrow="Why you will like it">
          Benefits
        </SectionHeading>
        {benefits.length !== 3 ? (
          <DataNotice message="This product does not list three benefits." />
        ) : null}
        <Stagger as="ul" className="benefit-list">
          {benefits.map((benefit, index) => {
            const Icon = icons[index % icons.length];
            return (
              <StaggerItem as="li" className="benefit-card" key={benefit.title}>
                <span className="benefit-icon">
                  <Icon size={26} />
                </span>
                <h3>{benefit.title}</h3>
                <p>{benefit.text}</p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
