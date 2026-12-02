import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

export default function StarRating({ rating = 5, totalStars = 5, onRatingChange = null, size = 16 }) {
  const isInteractive = Boolean(onRatingChange);

  return (
    <div className="flex items-center gap-1">
      {[...Array(totalStars)].map((_, i) => {
        const starValue = i + 1;
        let icon;

        if (rating >= starValue) {
          icon = <FaStar className="text-[#C88A32]" size={size} />;
        } else if (rating >= starValue - 0.5) {
          icon = <FaStarHalfAlt className="text-[#C88A32]" size={size} />;
        } else {
          icon = <FaRegStar className="text-[#D8D5CD]" size={size} />;
        }

        if (isInteractive) {
          return (
            <button
              key={i}
              type="button"
              onClick={() => onRatingChange(starValue)}
              className="p-0.5 hover:scale-110 transition-transform focus:outline-none"
            >
              <FaStar className={rating >= starValue ? 'text-[#C88A32]' : 'text-[#D8D5CD]'} size={size} />
            </button>
          );
        }

        return <span key={i}>{icon}</span>;
      })}
    </div>
  );
}
