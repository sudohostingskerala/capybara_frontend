import test from "node:test";
import assert from "node:assert/strict";
import { buildCheckoutDraft, createCheckoutOrderOnConfirmation } from "./checkoutDraft.js";

test("building the review draft is a local, non-persisting transformation", () => {
  const draft = buildCheckoutDraft([
    { unit_price: "100.00", quantity: 2 },
    { unit_price: "49.50", quantity: 1 },
  ], { full_name: "Guest" });

  assert.equal(draft.total_amount, "249.50");
  assert.equal(draft.full_name, "Guest");
});

test("explicit guest payment confirmation creates and retrieves one guest order", async () => {
  const calls = [];
  const actions = {
    createGuestCartOrder: async (details) => {
      calls.push(["create", details.full_name]);
      return { id: 7, guest_access_token: "guest-secret" };
    },
    saveGuestOrder: (...args) => calls.push(["save", ...args]),
    getGuestOrderStatus: async (...args) => {
      calls.push(["status", ...args]);
      return { id: 7, total_amount: "249.50" };
    },
  };

  const result = await createCheckoutOrderOnConfirmation({
    guestCheckout: true,
    guestDetails: { full_name: "Guest" },
    actions,
  });

  assert.deepEqual(calls, [
    ["create", "Guest"],
    ["save", 7, "guest-secret"],
    ["status", 7, "guest-secret"],
  ]);
  assert.equal(result.summary.id, 7);
  assert.equal(result.guestToken, "guest-secret");
});

test("explicit authenticated confirmation creates the cart order", async () => {
  const calls = [];
  const actions = {
    createOrder: async (addressId) => {
      calls.push(["create", addressId]);
      return { id: 11 };
    },
    getOrderDetail: async (id) => {
      calls.push(["detail", id]);
      return { id, total_amount: "123.00" };
    },
  };

  const result = await createCheckoutOrderOnConfirmation({
    guestCheckout: false,
    selectedAddr: 4,
    actions,
  });

  assert.deepEqual(calls, [["create", 4], ["detail", 11]]);
  assert.equal(result.summary.id, 11);
  assert.equal(result.guestToken, null);
});
