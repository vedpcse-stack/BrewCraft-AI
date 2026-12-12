import DataNotice from "./DataNotice.jsx";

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
    <section className="section-block" aria-labelledby="reviews-heading">
      <div className="section-heading">
        <h2 id="reviews-heading">Reviews</h2>
        {average !== null ? (
          <p className="review-average">
            {average} out of 5 · {items.length} {items.length === 1 ? "review" : "reviews"}
          </p>
        ) : null}
      </div>
      {items.length === 0 ? <DataNotice message="No reviews are listed for this product." /> : null}
      <ul className="review-list">
        {items.map((review) => (
          <li className="review-card" key={`${review.author}-${review.title}`}>
            <h3>{review.title}</h3>
            <p className="review-meta">
              <span>{review.author}</span>
              <span aria-label={`Rated ${review.rating} out of 5`}>
                {review.rating}/5
              </span>
            </p>
            <p>{review.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
