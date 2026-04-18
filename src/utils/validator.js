function validateOrder(row) {
  return (
    row.order_id &&
    row.customer_id &&
    row.order_date &&
    row.order_amount &&
    row.status
  );
}

module.exports = { validateOrder };