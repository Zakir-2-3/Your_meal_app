const OrderHistorySkeleton = () => (
  <div className="order-history" aria-hidden="true">
    <div className="order-history__skeleton-card">
      <div className="order-history__header">
        <span className="sk-block sk-block--oh-number" />
        <span className="sk-block sk-block--oh-date" />
      </div>

      <div className="order-history__items">
        {[...new Array(5)].map((_, i) => (
          <div key={i} className="order-history__item">
            <span className="sk-block sk-block--oh-img" />
            <div className="order-history__item-info">
              <span className="sk-block sk-block--oh-name" />
              <span className="sk-block sk-block--oh-meta" />
            </div>
          </div>
        ))}
      </div>

      <div className="order-history__total">
        <span className="sk-block sk-block--oh-label" />
        <span className="sk-block sk-block--oh-value" />
      </div>
    </div>
  </div>
);

export default OrderHistorySkeleton;
