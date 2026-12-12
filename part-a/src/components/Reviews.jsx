import DataNotice from "./DataNotice.jsx";
import ParallaxBean from "./ParallaxBean.jsx";
import { SectionHeading, Stagger, StaggerItem } from "./Reveal.jsx";
import { Stars } from "./Icons.jsx";

function averageRating(reviews) {
  const ratings = reviews
    .map((review) => review.rating)
    .filter((rating) => typeof rating === "number" && rating >= 1 && rating <= 5);

  if (ratings.length === 0) {
    return null;
  }

  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  return Math.round((total / ratings.length) * 10) / 10;
}

export default function Reviews({ reviews }) {
  const items = Array.isArray(reviews) ? reviews : [];
  const average = averageRating(items);

  return (
    <section id="reviews" className="section section-reviews" aria-labelledby="reviews-heading">
      <ParallaxBean className="bean-reviews" speed={0.8} rotate={-40} />
      <div className="container">
        <SectionHeading
          id="reviews-heading"
          eyebrow="From the fridge door"
          extra={
            average !== null ? (
              <p className="review-average">
                <Stars rating={average} />
                <span>
                  {average} out of 5 · {items.length} {items.length === 1 ? "review" : "reviews"}
                </span>
              </p>
            ) : null
          }
        >
          Reviews
        </SectionHeading>
        {items.length === 0 ? <DataNotice message="No reviews are listed for this product." /> : null}
        <Stagger as="ul" className="review-list">
          {items.map((review) => (
            <StaggerItem as="li" className="review-card" key={`${review.author}-${review.title}`}>
              <Stars rating={review.rating} />
              <h3>{review.title}</h3>
              <p className="review-text">{review.text}</p>
              <p className="review-meta">
                <span className="review-author">{review.author}</span>
                <span aria-label={`Rated ${review.rating} out of 5`}>{review.rating}/5</span>
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
