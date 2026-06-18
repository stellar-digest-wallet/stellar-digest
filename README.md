# Stellar Wallet Digest API 📊

> A developer REST API for generating structured activity digests and summaries for Stellar wallets.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![Stellar](https://img.shields.io/badge/Stellar-SDK-blue)](https://stellar.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

Stellar Wallet Digest API generates clean, structured summaries of Stellar wallet activity over daily, weekly, or monthly periods. Developers building wallet dashboards, portfolio trackers, or notification systems can use it to get payment summaries, fee spend analysis, asset movements, and DEX activity — all from a single API call.

---

## ✨ Features

- 📊 **Full Activity Digest** — Transactions, operations, fees, and balances in one response
- 💸 **Fee Spend Analysis** — Total and average fees paid per period
- 🪙 **Asset Movement Summary** — Sent and received totals per asset
- 📈 **DEX Activity Tracking** — Offers, path payments, and trading activity
- 🛡️ **Production-ready** — Rate limiting, helmet security headers, centralised error handling
- ✅ **Tested** — Jest test suite included

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- npm >= 9

### Installation

```bash
git clone https://github.com/your-org/stellar-wallet-digest-api.git
cd stellar-wallet-digest-api
npm install
cp .env.example .env
```

### Configuration

```env
STELLAR_NETWORK=testnet
PORT=3002
```

### Run

```bash
npm run dev   # Development
npm start     # Production
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Service health check |
| GET | `/digest/:accountId` | Full wallet activity digest |
| GET | `/digest/:accountId/fees` | Fee spend analysis |
| GET | `/digest/:accountId/assets` | Asset movement summary |
| GET | `/digest/:accountId/dex` | DEX activity summary |

All digest endpoints support a `?period=daily|weekly|monthly` query param (default: `weekly`).

---

## 📝 Usage Examples

### Full Weekly Digest

```bash
curl http://localhost:3002/digest/GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN?period=weekly
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accountId": "GAAZI4...",
    "period": "weekly",
    "summary": {
      "totalTransactions": 12,
      "totalOperations": 15,
      "feeSpend": { "totalStroops": 1200, "totalXLM": "0.0001200" },
      "paymentActivity": [
        { "asset": "XLM", "totalSent": "50.0000000", "totalReceived": "100.0000000", "txCount": 5 }
      ],
      "operationBreakdown": { "payment": 10, "change_trust": 2 },
      "dexActivityCount": 3
    },
    "currentBalances": {
      "xlm": "250.0000000",
      "assets": []
    }
  }
}
```

### Fee Analysis

```bash
curl http://localhost:3002/digest/GAAZI4.../fees?period=monthly
```

---

## 🧪 Running Tests

```bash
npm test
```

---

## 🤝 Contributing

Contributions are welcome! This project participates in **[GrantFox](https://contribute.grantfox.xyz/)** — you can earn USDC rewards for solving open issues.

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a PR.

---

## 📁 Project Structure

```
stellar-wallet-digest-api/
├── src/
│   ├── config/
│   │   └── stellar.js          # Stellar SDK setup
│   ├── middleware/
│   │   └── errorHandler.js     # Centralised error handling
│   ├── routes/
│   │   └── digest.js           # Digest endpoints
│   ├── utils/
│   │   ├── digestBuilder.js    # Digest computation helpers
│   │   └── validators.js       # Input validation
│   └── index.js                # App entry point
├── tests/
│   └── api.test.js
├── .env.example
├── package.json
└── README.md
```

---

## 🌐 Stellar Resources

- [Stellar Developers Portal](https://developers.stellar.org)
- [Stellar JavaScript SDK](https://github.com/stellar/js-stellar-sdk)
- [Horizon API Reference](https://developers.stellar.org/api/horizon)
- [GrantFox Platform](https://contribute.grantfox.xyz/)

---

## 📄 License

[MIT](LICENSE)
