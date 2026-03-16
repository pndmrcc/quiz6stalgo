const express = require("express");
const { all, get, run } = require("../db");
const { authRequired, rolesRequired } = require("../middleware/auth");

const router = express.Router();

router.use(authRequired);
router.use(rolesRequired("ADMIN"));

router.get("/users", async (_req, res) => {
  try {
    const users = await all(
      "SELECT id, name, email, role, created_at FROM users ORDER BY id DESC"
    );
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch users.", error: error.message });
  }
});

router.get("/seller-applications", async (req, res) => {
  try {
    const status = req.query.status || "PENDING";
    const apps = await all(
      `SELECT sa.id, sa.user_id, sa.motivation, sa.status, sa.created_at, sa.reviewed_at,
              u.name, u.email
       FROM seller_applications sa
       JOIN users u ON u.id = sa.user_id
       WHERE sa.status = ?
       ORDER BY sa.id DESC`,
      [status]
    );
    return res.json(apps);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch seller applications.", error: error.message });
  }
});

router.patch("/seller-applications/:id", async (req, res) => {
  try {
    const { action } = req.body;
    if (!["APPROVE", "REJECT"].includes(action)) {
      return res.status(400).json({ message: "Action must be APPROVE or REJECT." });
    }

    const app = await get("SELECT * FROM seller_applications WHERE id = ?", [req.params.id]);
    if (!app) {
      return res.status(404).json({ message: "Application not found." });
    }

    if (app.status !== "PENDING") {
      return res.status(400).json({ message: "Application already reviewed." });
    }

    const newStatus = action === "APPROVE" ? "APPROVED" : "REJECTED";

    await run(
      `UPDATE seller_applications
       SET status = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [newStatus, req.user.id, req.params.id]
    );

    if (newStatus === "APPROVED") {
      await run("UPDATE users SET role = 'SELLER' WHERE id = ?", [app.user_id]);
    }

    return res.json({ message: `Application ${newStatus.toLowerCase()}.` });
  } catch (error) {
    return res.status(500).json({ message: "Failed to review application.", error: error.message });
  }
});

module.exports = router;
