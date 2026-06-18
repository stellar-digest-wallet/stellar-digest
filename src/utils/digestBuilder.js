/**
 * Returns the start timestamp for a given period from now.
 */
function getPeriodStart(period) {
  const now = new Date();
  switch (period) {
    case "daily":   return new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString();
    case "weekly":  return new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
    case "monthly": return new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
    default:        return new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
  }
}

/**
 * Filters transactions to only those within the period window.
 */
function filterByPeriod(records, periodStart) {
  return records.filter((r) => new Date(r.created_at) >= new Date(periodStart));
}

/**
 * Summarizes payment operations into sent/received totals per asset.
 */
function summarizePayments(operations) {
  const summary = {};

  for (const op of operations) {
    if (op.type !== "payment") continue;

    const asset = op.asset_type === "native" ? "XLM" : op.asset_code;
    if (!summary[asset]) summary[asset] = { asset, totalSent: 0, totalReceived: 0, txCount: 0 };

    if (op.from === op.source_account) {
      summary[asset].totalSent += parseFloat(op.amount);
    } else {
      summary[asset].totalReceived += parseFloat(op.amount);
    }
    summary[asset].txCount++;
  }

  return Object.values(summary).map((s) => ({
    ...s,
    totalSent: s.totalSent.toFixed(7),
    totalReceived: s.totalReceived.toFixed(7),
  }));
}

/**
 * Calculates total fees spent in a list of transactions.
 */
function calculateFeeSpend(transactions) {
  const totalStroops = transactions.reduce((sum, tx) => sum + parseInt(tx.fee_charged || 0), 0);
  return {
    totalStroops,
    totalXLM: (totalStroops / 1e7).toFixed(7),
  };
}

module.exports = { getPeriodStart, filterByPeriod, summarizePayments, calculateFeeSpend };
