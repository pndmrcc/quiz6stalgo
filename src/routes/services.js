const express = require("express");
const { all, get, run } = require("../db");
const { authRequired, rolesRequired } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const services = await all(
      `SELECT s.id, s.title, s.description, s.category, s.price, s.created_at,
              u.name as seller_name
       FROM services s
       JOIN users u ON u.id = s.seller_id
       WHERE s.is_active = 1
       ORDER BY s.id DESC`
    );
    return res.json(services);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch services.", error: error.message });
  }
});

router.get("/mine", authRequired, rolesRequired("SELLER", "ADMIN"), async (req, res) => {
  try {
    const query = req.user.role === "ADMIN"
      ? "SELECT * FROM services ORDER BY id DESC"
      : "SELECT * FROM services WHERE seller_id = ? ORDER BY id DESC";

    const params = req.user.role === "ADMIN" ? [] : [req.user.id];
    const services = await all(query, params);
    return res.json(services);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch your services.", error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const service = await get(
      `SELECT s.id, s.title, s.description, s.category, s.price, s.created_at,
              u.name as seller_name, u.email as seller_email
       FROM services s
       JOIN users u ON u.id = s.seller_id
       WHERE s.id = ? AND s.is_active = 1`,
      [req.params.id]
    );

    if (!service) {
      return res.status(404).json({ message: "Service not found." });
    }

    return res.json(service);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch service details.", error: error.message });
  }
});

router.post("/", authRequired, rolesRequired("SELLER", "ADMIN"), async (req, res) => {
  try {
    const { title, description, category, price } = req.body;

    if (!title || !description || !category || !price) {
      return res.status(400).json({ message: "Title, description, category, and price are required." });
    }

    const createResult = await run(
      "INSERT INTO services (seller_id, title, description, category, price) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, title, description, category, Number(price)]
    );

    const created = await get("SELECT * FROM services WHERE id = ?", [createResult.lastID]);
    return res.status(201).json(created);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create service.", error: error.message });
  }
});

router.put("/:id", authRequired, rolesRequired("SELLER", "ADMIN"), async (req, res) => {
  try {
    const { title, description, category, price, is_active } = req.body;

    const existing = await get("SELECT * FROM services WHERE id = ?", [req.params.id]);
    if (!existing) {
      return res.status(404).json({ message: "Service not found." });
    }

    if (req.user.role !== "ADMIN" && existing.seller_id !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own services." });
    }

    await run(
      `UPDATE services
       SET title = ?, description = ?, category = ?, price = ?, is_active = ?
       WHERE id = ?`,
      [
        title ?? existing.title,
        description ?? existing.description,
        category ?? existing.category,
        price !== undefined ? Number(price) : existing.price,
        is_active !== undefined ? Number(is_active) : existing.is_active,
        req.params.id
      ]
    );

    const updated = await get("SELECT * FROM services WHERE id = ?", [req.params.id]);
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update service.", error: error.message });
  }
});

router.delete("/:id", authRequired, rolesRequired("SELLER", "ADMIN"), async (req, res) => {
  try {
    const existing = await get("SELECT * FROM services WHERE id = ?", [req.params.id]);
    if (!existing) {
      return res.status(404).json({ message: "Service not found." });
    }

    if (req.user.role !== "ADMIN" && existing.seller_id !== req.user.id) {
      return res.status(403).json({ message: "You can only remove your own services." });
    }

    await run("UPDATE services SET is_active = 0 WHERE id = ?", [req.params.id]);
    return res.json({ message: "Service removed successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete service.", error: error.message });
  }
});

module.exports = router;
