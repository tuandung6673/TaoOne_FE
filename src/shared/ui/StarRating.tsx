import { StarFilled, StarOutlined } from "@ant-design/icons";
import "./StarRating.scss";

interface StarRatingProps {
  value: number;
  size?: number;
}

const STARS = [1, 2, 3, 4, 5];

function StarRating({ value, size = 14 }: StarRatingProps) {
  const filled = Math.round(value);

  return (
    <span className="star-rating-stars" style={{ fontSize: size }}>
      {STARS.map((n) =>
        n <= filled ? (
          <StarFilled key={n} className="star-rating-filled" />
        ) : (
          <StarOutlined key={n} className="star-rating-empty" />
        ),
      )}
    </span>
  );
}

export default StarRating;
