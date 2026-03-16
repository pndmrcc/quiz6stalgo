require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const { initializeDatabase } = require("./db");

const authRoutes = require("./routes/auth");
const serviceRoutes = require("./routes/services");
const applicationRoutes = require("./routes/applications");
const adminRoutes = require("./routes/admin");
const paymentRoutes = require("./routes/payments");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Tire & Alignment Services API is running." });
});

app.use(express.static(path.join(__dirname, "..", "public")));

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

const PORT = process.env.PORT || 3000;

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to initialize database:", error);
    process.exit(1);
  });
