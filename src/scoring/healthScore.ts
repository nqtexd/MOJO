import type { BusinessData, DimensionKey, DimensionScore, HealthScore, MonthlyPoint } from "../types";

const weights: Record<DimensionKey, number> = {
  revenueGrowth: 20,
  cashFlowStability: 20,
  gstCompliance: 15,
  upiActivity: 15,
  payrollStability: 10,
  businessGrowth: 10,
  existingLiabilities: 10
};

const labels: Record<DimensionKey, string> = {
  revenueGrowth: "Revenue Growth",
  cashFlowStability: "Cash Flow Stability",
  gstCompliance: "GST Compliance",
  upiActivity: "UPI Activity",
  payrollStability: "Payroll Stability",
  businessGrowth: "Business Growth",
  existingLiabilities: "Existing Liabilities"
};

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));
const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

const growthRate = (points: MonthlyPoint[]) => {
  const firstQuarter = average(points.slice(0, 3).map((point) => point.value));
  const lastQuarter = average(points.slice(-3).map((point) => point.value));
  return (lastQuarter - firstQuarter) / Math.max(firstQuarter, 1);
};

const volatility = (values: number[]) => {
  const mean = average(values);
  const variance = average(values.map((value) => Math.pow(value - mean, 2)));
  return Math.sqrt(variance) / Math.max(mean, 1);
};

const scoreGrowth = (rate: number) => clamp(50 + rate * 145);
const scoreCompliance = (rate: number) => clamp(rate * 100);
const scoreUpi = (business: BusinessData) => {
  const transactionScore = clamp((business.upi.dailyTransactionCount / 320) * 100);
  const collectionScore = clamp((business.upi.avgDailyCollection / 65000) * 100);
  const trendScore = scoreGrowth(growthRate(business.upi.monthlyTrend));
  return transactionScore * 0.35 + collectionScore * 0.3 + trendScore * 0.35;
};

const scoreCashFlow = (business: BusinessData) => {
  const inflow = business.accountAggregator.cashInflow.map((point) => point.value);
  const outflow = business.accountAggregator.cashOutflow.map((point) => point.value);
  const avgMargin = average(inflow.map((value, index) => (value - outflow[index]) / Math.max(value, 1)));
  const stabilityScore = clamp(100 - volatility(inflow) * 260);
  const marginScore = clamp(avgMargin * 390);
  const balanceScore = clamp((business.accountAggregator.avgBalance / 220000) * 100);
  return stabilityScore * 0.4 + marginScore * 0.4 + balanceScore * 0.2;
};

const scorePayroll = (business: BusinessData) => {
  const consistency = business.epfo.payrollConsistency * 100;
  const tenure = clamp((business.epfo.avgTenureMonths / 24) * 100);
  const headcount = clamp((business.epfo.employeeCount / 14) * 100);
  return consistency * 0.55 + tenure * 0.25 + headcount * 0.2;
};

const scoreBusinessGrowth = (business: BusinessData) => {
  const salesGrowth = scoreGrowth(growthRate(business.gst.monthlySales));
  const employeeDepth = clamp((business.epfo.employeeCount / 16) * 100);
  return salesGrowth * 0.7 + employeeDepth * 0.3;
};

const scoreLiabilities = (business: BusinessData) => {
  const avgInflow = average(business.accountAggregator.cashInflow.map((point) => point.value));
  const emiRatio = business.accountAggregator.existingEmi / Math.max(avgInflow, 1);
  return clamp(100 - emiRatio * 760);
};

const bandFor = (score: number): HealthScore["band"] => {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Moderate";
  return "Needs Improvement";
};

const dimension = (key: DimensionKey, score: number, insight: string): DimensionScore => ({
  key,
  label: labels[key],
  score: Math.round(clamp(score)),
  weight: weights[key],
  insight
});

const rupeeLakhs = (amount: number) => `Rs ${amount.toFixed(amount % 1 === 0 ? 0 : 1)} Lakhs`;

export const calculateHealthScore = (business: BusinessData): HealthScore => {
  const revenueRate = growthRate(business.gst.monthlySales);
  const cashScore = scoreCashFlow(business);
  const upiScore = scoreUpi(business);
  const liabilityScore = scoreLiabilities(business);

  const dimensions: Record<DimensionKey, DimensionScore> = {
    revenueGrowth: dimension("revenueGrowth", scoreGrowth(revenueRate), `${Math.round(revenueRate * 100)}% revenue expansion across GST sales.`),
    cashFlowStability: dimension("cashFlowStability", cashScore, "Bank inflows, outflows and average balances show repayment capacity."),
    gstCompliance: dimension("gstCompliance", scoreCompliance(business.gst.complianceRate), `${Math.round(business.gst.complianceRate * 100)}% on-time GST filing record.`),
    upiActivity: dimension("upiActivity", upiScore, `${business.upi.dailyTransactionCount} daily UPI transactions with visible collection trend.`),
    payrollStability: dimension("payrollStability", scorePayroll(business), `${business.epfo.employeeCount} employees with ${Math.round(business.epfo.payrollConsistency * 100)}% payroll consistency.`),
    businessGrowth: dimension("businessGrowth", scoreBusinessGrowth(business), "Combines commercial growth with operating depth."),
    existingLiabilities: dimension("existingLiabilities", liabilityScore, `${Math.round((business.accountAggregator.existingEmi / average(business.accountAggregator.cashInflow.map((point) => point.value))) * 100)}% EMI-to-inflow ratio.`)
  };

  const overallScore = Math.round(
    Object.values(dimensions).reduce((sum, item) => sum + item.score * (item.weight / 100), 0)
  );

  const strengths: string[] = [];
  const risks: string[] = [];

  if (revenueRate > 0.25) strengths.push("Revenue momentum is expanding across recent GST filings.");
  if (business.gst.complianceRate >= 0.9) strengths.push("GST filing discipline is strong and predictable.");
  if (upiScore >= 75) strengths.push("UPI transaction depth supports alternate-data underwriting.");
  if (cashScore >= 70) strengths.push("Cash flows show enough surplus for structured repayments.");
  if (business.epfo.payrollConsistency >= 0.9) strengths.push("Payroll stability indicates an operating business with low disruption.");
  if (liabilityScore >= 75) strengths.push("Existing EMI burden is manageable against observed inflows.");

  if (revenueRate < 0.05) risks.push("Revenue growth is weak or declining across the recent period.");
  if (business.gst.complianceRate < 0.75) risks.push("GST filing gaps reduce confidence in declared turnover.");
  if (upiScore < 55) risks.push("Digital collection activity is thin for instant-credit confidence.");
  if (cashScore < 55) risks.push("Cash-flow surplus is inconsistent after operating outflows.");
  if (business.epfo.payrollConsistency < 0.75) risks.push("Payroll inconsistency suggests fragile operating continuity.");
  if (liabilityScore < 55) risks.push("Existing EMI obligations may constrain new repayment capacity.");

  const eligible = overallScore >= 55;
  const amountLakhs = eligible ? Math.min(business.requestedLoanLakhs, Math.max(4, Math.round((overallScore / 100) * business.requestedLoanLakhs * 1.15))) : 0;
  const confidence = clamp(58 + overallScore * 0.42);
  const band = bandFor(overallScore);

  const recommendationText = eligible
    ? `${business.name} is ${band.toLowerCase()} with a Financial Health Score of ${overallScore}. Recommended eligibility is ${rupeeLakhs(amountLakhs)}, supported by ${strengths[0]?.toLowerCase() ?? "alternate data signals"} while monitoring ${risks[0]?.toLowerCase() ?? "routine repayment discipline"}.`
    : `${business.name} is not yet eligible for a fresh working-capital offer. The business should first improve GST regularity, digital collections and cash-flow surplus before reassessment.`;

  return {
    overallScore,
    band,
    dimensionScores: dimensions,
    strengths: strengths.length ? strengths : ["Business has enough verified data for a transparent credit assessment."],
    risks: risks.length ? risks : ["No material risk flag detected in the current alternate-data view."],
    recommendation: {
      eligible,
      amountLakhs,
      confidence: Math.round(confidence),
      text: recommendationText
    }
  };
};

export const dimensionOrder: DimensionKey[] = [
  "revenueGrowth",
  "cashFlowStability",
  "gstCompliance",
  "upiActivity",
  "payrollStability",
  "businessGrowth",
  "existingLiabilities"
];
