const express = require("express");
const { get, run } = require("../db");
const { authRequired } = require("../middleware/auth");
const { createOrder, captureOrder } = require("../paypal");

const router = express.Router();

router.get("/config", (_req, res) => {
  return res.json({ clientId: process.env.PAYPAL_CLIENT_ID || "" });
});

router.post("/create-order", authRequired, async (req, res) => {
  try {
    const { serviceId } = req.body;
    if (!serviceId) {
      return res.status(400).json({ message: "serviceId is required." });
    }

    const service = await get("SELECT * FROM services WHERE id = ? AND is_active = 1", [serviceId]);
    if (!service) {
      return res.status(404).json({ message: "Service not found." });
    }

    const order = await createOrder(service.price, service.title);

    await run(
      "INSERT INTO orders (user_id, service_id, paypal_order_id, amount, status) VALUES (?, ?, ?, ?, 'CREATED')",
      [req.user.id, service.id, order.id, service.price]
    );

    return res.json({ orderId: order.id });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create PayPal order.", error: error.message });
  }
});

router.post("/capture-order", authRequired, async (req, res) => {
  try {
    const { paypalOrderId } = req.body;
    if (!paypalOrderId) {
      return res.status(400).json({ message: "paypalOrderId is required." });
    }

    const result = await captureOrder(paypalOrderId);

    await run("UPDATE orders SET status = 'CAPTURED' WHERE paypal_order_id = ?", [paypalOrderId]);

    return res.json({ message: "Payment captured successfully.", result });
  } catch (error) {
    return res.status(500).json({ message: "Failed to capture PayPal order.", error: error.message });
  }
});

module.exports = router;
