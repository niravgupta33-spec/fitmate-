// SkeletonCard Component — Shimmer Loading Placeholder (Lectures 67-72)
import './Common.css';

const SkeletonCard = ({ count = 1 }) => {
  return Array.from({ length: count }).map((_, idx) => (
    <div key={idx} className="skeleton-card" aria-hidden="true">
      <div className="skeleton-shimmer skeleton-img" />
      <div className="skeleton-body">
        <div className="skeleton-shimmer skeleton-title" />
        <div className="skeleton-shimmer skeleton-text" />
        <div className="skeleton-shimmer skeleton-text short" />
      </div>
      <div className="skeleton-footer">
        <div className="skeleton-badges">
          <div className="skeleton-shimmer skeleton-badge" />
          <div className="skeleton-shimmer skeleton-badge" />
        </div>
        <div className="skeleton-shimmer skeleton-icon" />
      </div>
    </div>
  ));
};

export default SkeletonCard;
