import DataNotice from "./DataNotice.jsx";
import { SectionHeading, Stagger, StaggerItem } from "./Reveal.jsx";
import { CheckIcon } from "./Icons.jsx";

export default function Ingredients({ ingredients }) {
  return (
    <div className="dark-panel" aria-labelledby="ingredients-heading">
      <SectionHeading id="ingredients-heading" eyebrow="What is inside">
        Ingredients
      </SectionHeading>
      {Array.isArray(ingredients) && ingredients.length > 0 ? (
        <Stagger as="ul" className="ingredient-list">
          {ingredients.map((item) => (
            <StaggerItem as="li" className="ingredient-chip" key={item}>
              <span className="ingredient-check">
                <CheckIcon size={16} />
              </span>
              {item}
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <DataNotice message="Ingredients are missing." />
      )}
    </div>
  );
}
