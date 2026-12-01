import ConfirmButton from "./ConfirmButton.jsx";
import PagedList from "./PagedList.jsx";
import RatingStars from "./RatingStars.jsx";
import { formatDate } from "../utils/userUtils.js";

// Admin: every review, newest first, with delete.
function AdminReviews({ adminApi, onAction }) {
  const name = (user) => (user ? user.name : "Deleted user");

  return (
    <PagedList
      listKey="reviews"
      load={(page) => adminApi.getReviews(page)}
      emptyText="No reviews yet."
      label="Reviews"
      renderItem={(review, reload) => (
        <li key={review.id} className="row admin-row">
          <div className="admin-row__main">
            <div className="admin-row__text">
              <strong>
                {name(review.reviewer)} about {name(review.reviewee)}
              </strong>
              <RatingStars average={review.rating} count={1} showCount={false} />
              <p className="request-row__message admin-row__wrap">“{review.comment}”</p>
              <span className="label">{formatDate(review.createdAt)}</span>
            </div>
          </div>
          <div className="admin-row__actions">
            <ConfirmButton
              label="Delete"
              question="Delete this review for good? The rating changes too."
              confirmLabel="Delete review"
              onConfirm={() => onAction(() => adminApi.deleteReview(review.id), "Review deleted", reload)}
            />
          </div>
        </li>
      )}
    />
  );
}

export default AdminReviews;
