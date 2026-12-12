import DataNotice from "./DataNotice.jsx";

export default function Ingredients({ ingredients }) {
  return (
    <section className="section-block" aria-labelledby="ingredients-heading">
      <h2 id="ingredients-heading">Ingredients</h2>
      {Array.isArray(ingredients) && ingredients.length > 0 ? (
        <ul className="plain-list">
          {ingredients.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <DataNotice message="Ingredients are missing." />
      )}
    </section>
  );
}
