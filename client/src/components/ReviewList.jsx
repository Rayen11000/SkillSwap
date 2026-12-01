import Avatar from "./Avatar.jsx";
import RatingStars from "./RatingStars.jsx";
import { getUserById, formatDate } from "../utils/userUtils.js";

// Reviews a user has received. Clicking a reviewer's name opens their profile.
function ReviewList({ reviews, users, onOpenProfile }) {
  if (reviews.length === 0) {
    return <p className="empty">No reviews yet. They appear here after a first session.</p>;
  }

  return (
    <ul className="reviews">
      {reviews.map((review) => {
        const reviewer = getUserById(users, review.reviewerId);
        if (!reviewer) return null;
        return (
          <li key={review.id} className="review">
            <div className="review__head">
              <Avatar src={reviewer.photo} name={reviewer.name} size="md" />
              <div className="review__who">
                <button type="button" className="review__name" onClick={() => onOpenProfile(reviewer.id)}>
                  {reviewer.name}
                </button>
                <span className="label">{formatDate(review.createdAt)}</span>
              </div>
              <RatingStars average={review.rating} count={1} showCount={false} />
            </div>
            <p className="review__text">“{review.comment}”</p>
          </li>
        );
      })}
    </ul>
  );
}

export default ReviewList;
