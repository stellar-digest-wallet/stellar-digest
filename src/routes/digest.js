const express = require("express");
const router = express.Router();
const { server } = require("../config/stellar");
const { validateAccountId, validatePeriod } = require("../utils/validators");
const { getPeriodStart, filterByPeriod, summarizePayments, calculateFeeSpend } = require("../utils/digestBuilder");

/**
 * GET /digest/:accountId
 * Generate a wallet activity digest for a Stellar account.
 *
 * Query params:
 *   - period: "daily" | "weekly" | "monthly" (default: "weekly")
 */
router.get("/:accountId", async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const period = req.query.period || "weekly";

    validateAccountId(accountId);
    validatePeriod(period);

    const periodStart = getPeriodStart(period);

    // Fetch transactions and operations in parallel
    const [txResponse, opResponse, account] = await Promise.all([
      server.transactions().forAccount(accountId).limit(200).order("desc").call(),
      server.operations().forAccount(accountId).limit(200).order("desc").call(),
      server.loadAccount(accountId),
    ]);

    const transactions = filterByPeriod(txResponse.records, periodStart);
    const operations = filterByPeriod(opResponse.records, periodStart);

    // Payment summary
    const paymentSummary = summarizePayments(operations);

    // Fee spend
    const feeSpend = calculateFeeSpend(transactions);

    // Operation type breakdown
    const opBreakdown = operations.reduce((acc, op) => {
      acc[op.type] = (acc[op.type] || 0) + 1;
      return acc;
    }, {});

    // DEX activity
    const dexOps = operations.filter((op) => ["manage_sell_offer", "manage_buy_offer", "create_passive_sell_offer"].includes(op.type));

    // Current balances
    const xlmBalance = account.balances.find((b) => b.asset_type === "native");
    const assetBalances = account.balances.filter((b) => b.asset_type !== "native").map((b) => ({
      assetCode: b.asset_code,
      assetIssuer: b.asset_issuer,
      balance: b.balance,
    }));

    return res.json({
      success: true,
      data: {
        accountId,
        period,
        periodStart,
        generatedAt: new Date().toISOString(),
        summary: {
          totalTransactions: transactions.length,
          totalOperations: operations.length,
          feeSpend,
          paymentActivity: paymentSummary,
          operationBreakdown: opBreakdown,
          dexActivityCount: dexOps.length,
        },
        currentBalances: {
          xlm: xlmBalance ? xlmBalance.balance : "0.0000000",
          assets: assetBalances,
        },
        recentTransactions: transactions.slice(0, 5).map((tx) => ({
          hash: tx.hash,
          createdAt: tx.created_at,
          operationCount: tx.operation_count,
          feeCharged: tx.fee_charged,
          memo: tx.memo || null,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /digest/:accountId/fees
 * Returns a detailed fee spend analysis for the given period.
 */
router.get("/:accountId/fees", async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const period = req.query.period || "weekly";

    validateAccountId(accountId);
    validatePeriod(period);

    const periodStart = getPeriodStart(period);
    const txResponse = await server.transactions().forAccount(accountId).limit(200).order("desc").call();
    const transactions = filterByPeriod(txResponse.records, periodStart);

    const feeSpend = calculateFeeSpend(transactions);
    const avgFeeStroops = transactions.length > 0 ? Math.round(feeSpend.totalStroops / transactions.length) : 0;

    return res.json({
      success: true,
      data: {
        accountId,
        period,
        periodStart,
        transactionCount: transactions.length,
        totalFeeStroops: feeSpend.totalStroops,
        totalFeeXLM: feeSpend.totalXLM,
        avgFeePerTxStroops: avgFeeStroops,
        avgFeePerTxXLM: (avgFeeStroops / 1e7).toFixed(7),
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /digest/:accountId/assets
 * Returns asset movement summary for the given period.
 */
router.get("/:accountId/assets", async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const period = req.query.period || "weekly";

    validateAccountId(accountId);
    validatePeriod(period);

    const periodStart = getPeriodStart(period);
    const opResponse = await server.operations().forAccount(accountId).limit(200).order("desc").call();
    const operations = filterByPeriod(opResponse.records, periodStart);
    const paymentSummary = summarizePayments(operations);

    return res.json({
      success: true,
      data: {
        accountId,
        period,
        periodStart,
        assetMovements: paymentSummary,
        totalAssetsActive: paymentSummary.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /digest/:accountId/dex
 * Returns DEX activity summary for the given period.
 */
router.get("/:accountId/dex", async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const period = req.query.period || "weekly";

    validateAccountId(accountId);
    validatePeriod(period);

    const periodStart = getPeriodStart(period);
    const opResponse = await server.operations().forAccount(accountId).limit(200).order("desc").call();
    const operations = filterByPeriod(opResponse.records, periodStart);

    const dexOps = operations.filter((op) =>
      ["manage_sell_offer", "manage_buy_offer", "create_passive_sell_offer", "path_payment_strict_send", "path_payment_strict_receive"].includes(op.type)
    );

    const breakdown = dexOps.reduce((acc, op) => {
      acc[op.type] = (acc[op.type] || 0) + 1;
      return acc;
    }, {});

    return res.json({
      success: true,
      data: {
        accountId,
        period,
        periodStart,
        totalDexOperations: dexOps.length,
        breakdown,
        recentDexActivity: dexOps.slice(0, 10).map((op) => ({
          type: op.type,
          createdAt: op.created_at,
          transactionHash: op.transaction_hash,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
