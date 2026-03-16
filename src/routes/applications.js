const express = require("express");
const { all, get, run } = require("../db");
const { authRequired, rolesRequired } = require("../middleware/auth");

const router = express.Router();

router.post("/seller", authRequired, rolesRequired("USER"), async (req, res) => {
  try {
    const { motivation } = req.body;

    const existingPending = await get(
      "SELECT id FROM seller_applications WHERE user_id = ? AND status = 'PENDING'",
      [req.user.id]
    );

    if (existingPending) {
      return res.status(400).json({ message: "You already have a pending seller application." });
    }

    await run(
      "INSERT INTO seller_applications (user_id, motivation, status) VALUES (?, ?, 'PENDING')",
      [req.user.id, motivation || ""]
    );

    return res.status(201).json({ message: "Seller application submitted." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to submit application.", error: error.message });
  }
});

router.get("/me", authRequired, async (req, res) => {
  try {
    const applications = await all(
      `SELECT id, motivation, status, created_at, reviewed_at
       FROM seller_applications
       WHERE user_id = ?
       ORDER BY id DESC`,
      [req.user.id]
    );

    return res.json(applications);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch applications.", error: error.message });
  }
});

module.exports = router;
