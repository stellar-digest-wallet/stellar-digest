require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const errorHandler = require("./middleware/errorHandler");
const digestRouter = require("./routes/digest");

const app = express();
const PORT = process.env.PORT || 3002;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

app.get("/health", (req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      service: "Stellar Wallet Digest API",
      version: require("../package.json").version,
      network: process.env.STELLAR_NETWORK || "testnet",
    },
  });
});

app.use("/digest", digestRouter);

app.get("/", (req, res) => {
  res.json({
    success: true,
    data: {
      name: "Stellar Wallet Digest API",
      description: "Generate structured activity digests and summaries for Stellar wallets.",
      version: require("../package.json").version,
      network: process.env.STELLAR_NETWORK || "testnet",
      endpoints: [
        { method: "GET", path: "/health",                       description: "Service health check" },
        { method: "GET", path: "/digest/:accountId",            description: "Full wallet activity digest" },
        { method: "GET", path: "/digest/:accountId/fees",       description: "Fee spend analysis for period" },
        { method: "GET", path: "/digest/:accountId/assets",     description: "Asset movement summary for period" },
        { method: "GET", path: "/digest/:accountId/dex",        description: "DEX activity summary for period" },
      ],
    },
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: { type: "NotFound", message: `Route ${req.method} ${req.path} not found.` } });
});

app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n📊 Stellar Wallet Digest API running on port ${PORT}`);
    console.log(`🌐 Network : ${process.env.STELLAR_NETWORK || "testnet"}`);
    console.log(`📖 Docs    : http://localhost:${PORT}/\n`);
  });
}

module.exports = app;
