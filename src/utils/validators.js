const { StrKey } = require("@stellar/stellar-sdk");

function validateAccountId(id) {
  if (!id) throw Object.assign(new Error("Account ID is required."), { isValidation: true });
  if (!StrKey.isValidEd25519PublicKey(id))
    throw Object.assign(new Error(`Invalid Stellar account ID: "${id}".`), { isValidation: true });
}

function validatePeriod(period) {
  const allowed = ["daily", "weekly", "monthly"];
  if (!allowed.includes(period))
    throw Object.assign(new Error(`Period must be one of: ${allowed.join(", ")}.`), { isValidation: true });
}

module.exports = { validateAccountId, validatePeriod };
