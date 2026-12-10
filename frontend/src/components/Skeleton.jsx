export function SkeletonCardGrid({ count = 3, columnsClass = 'project-grid' }) {
  return (
    <section className="section">
      <div className="container">
        <div className="skeleton-heading" aria-hidden="true">
          <div className="skeleton-box skeleton-pill" />
          <div className="skeleton-box skeleton-title" />
          <div className="skeleton-box skeleton-copy" />
        </div>
        <div className={columnsClass} aria-busy="true" aria-label="Loading content">
          {Array.from({ length: count }).map((_, index) => (
            <div key={index} className="panel skeleton-card">
              <div className="skeleton-box skeleton-card__media" />
              <div className="skeleton-card__body">
                <div className="skeleton-box skeleton-line skeleton-line--short" />
                <div className="skeleton-box skeleton-line skeleton-line--medium" />
                <div className="skeleton-box skeleton-line" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SkeletonDetail() {
  return (
    <section className="section" aria-busy="true" aria-label="Loading project details">
      <div className="container">
        <div className="panel skeleton-detail">
          <div className="skeleton-box skeleton-detail__media" />
          <div className="skeleton-detail__body">
            <div className="skeleton-box skeleton-pill" />
            <div className="skeleton-box skeleton-title" />
            <div className="skeleton-box skeleton-line" />
            <div className="skeleton-box skeleton-line skeleton-line--medium" />
            <div className="skeleton-box skeleton-line skeleton-line--short" />
          </div>
        </div>
      </div>
    </section>
  );
}
