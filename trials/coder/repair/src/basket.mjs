const validateQuantity = (quantity) => {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('wrong quantity');
  }
};

const calculateSubtotal = (items) => {
  return (items ?? []).reduce((sum, item) => {
    validateQuantity(item.quantity);
    return sum + item.price * item.quantity;
  }, 0);
};

const applyCoupon = (subtotal, coupon) => {
  if (coupon === 'TEN' && subtotal >= 10000) {
    return subtotal - Math.round(subtotal * 0.1);
  }
  return subtotal;
};

export const calculateTotal = (basket) => {
  const subtotal = calculateSubtotal(basket.items);
  return applyCoupon(subtotal, basket.coupon);
};
