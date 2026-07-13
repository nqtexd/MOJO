export type BusinessType = "NTC" | "NTB";

export type MonthlyPoint = {
  month: string;
  value: number;
};

export type FilingPoint = {
  month: string;
  onTime: boolean;
};

export type BusinessData = {
  businessId: string;
  name: string;
  owner: string;
  sector: string;
  location: string;
  type: BusinessType;
  requestedLoanLakhs: number;
  notes?: string;
  gst: {
    monthlySales: MonthlyPoint[];
    filingHistory: FilingPoint[];
    complianceRate: number;
  };
  upi: {
    dailyTransactionCount: number;
    avgDailyCollection: number;
    monthlyTrend: MonthlyPoint[];
  };
  accountAggregator: {
    cashInflow: MonthlyPoint[];
    cashOutflow: MonthlyPoint[];
    avgBalance: number;
    existingEmi: number;
  };
  epfo: {
    employeeCount: number;
    payrollConsistency: number;
    avgTenureMonths: number;
  };
};

export type DimensionKey =
  | "revenueGrowth"
  | "cashFlowStability"
  | "gstCompliance"
  | "upiActivity"
  | "payrollStability"
  | "businessGrowth"
  | "existingLiabilities";

export type DimensionScore = {
  key: DimensionKey;
  label: string;
  score: number;
  weight: number;
  insight: string;
};

export type HealthScore = {
  overallScore: number;
  band: "Excellent" | "Good" | "Moderate" | "Needs Improvement";
  dimensionScores: Record<DimensionKey, DimensionScore>;
  strengths: string[];
  risks: string[];
  recommendation: {
    eligible: boolean;
    amountLakhs: number;
    confidence: number;
    text: string;
  };
};
