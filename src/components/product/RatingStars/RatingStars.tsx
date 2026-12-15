import type { Props } from "@/types/components/common/rating-stars";

import "./RatingStars.scss";

const STARS = [1, 2, 3, 4, 5];

const RatingStars = ({ value = 0, onChange, as = "div" }: Props) => {
  const isReadOnly = !onChange;
  const Tag = as;

  return (
    <Tag className="rating-stars">
      {STARS.map((star) => {
        const filled = star <= value;

        if (isReadOnly) {
          return (
            <span
              className="star-btn star-btn--static"
              key={star}
              aria-label={`Rating ${star}`}
            >
              {filled ? "★" : "☆"}
            </span>
          );
        }

        return (
          <button
            className="star-btn"
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`Rating ${star}`}
          >
            {filled ? "★" : "☆"}
          </button>
        );
      })}
      <span className="star-count">{value.toFixed(1).replace(".0", "")}/5</span>
    </Tag>
  );
};

export default RatingStars;
