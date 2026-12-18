export const buildCheckoutDraft = (items, shippingDetails) => {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.unit_price) * Number(item.quantity),
    0,
  );
  return {
    ...shippingDetails,
    items,
    subtotal: subtotal.toFixed(2),
    shipping_charge: "0.00",
    discount: "0.00",
    gst_total: "0.00",
    total_amount: subtotal.toFixed(2),
  };
};

// Called only from the review page's explicit Continue Payment action.
export const createCheckoutOrderOnConfirmation = async ({
  guestCheckout,
  buyNowData,
  selectedAddr,
  guestDetails,
  couponCode = '',
  actions,
}) => {
  let order;
  let guestToken = null;
  if (guestCheckout) {
    order = buyNowData
      ? await actions.createGuestBuyNowOrder({
          ...guestDetails,
          product_variant: buyNowData.product_variant,
          quantity: buyNowData.quantity,
          coupon_code: couponCode,
        })
      : await actions.createGuestCartOrder({ ...guestDetails, coupon_code: couponCode });
    guestToken = order.guest_access_token;
    if (!order.id || !guestToken) throw new Error("Guest order credentials were not returned.");
    actions.saveGuestOrder(order.id, guestToken);
  } else {
    order = buyNowData
      ? await actions.buyNow(selectedAddr, buyNowData.variantId, buyNowData.quantity, couponCode)
      : await actions.createOrder(selectedAddr, couponCode);
  }

  const summary = guestToken
    ? await actions.getGuestOrderStatus(order.id, guestToken)
    : await actions.getOrderDetail(order.id);
  return { summary, guestToken };
};
