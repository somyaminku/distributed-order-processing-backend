function getShard(orderId) {
  let hash = 0;
  for (let i = 0; i < orderId.length; i++) {
    hash += orderId.charCodeAt(i);
  }
  return hash % 3;
}

module.exports = { getShard };