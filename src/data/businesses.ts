import type { BusinessData } from "../types";

const months = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

const series = (values: number[]) => months.map((month, index) => ({ month, value: values[index] }));
const filings = (late: number[]) => months.map((month, index) => ({ month, onTime: !late.includes(index) }));

export const businesses: BusinessData[] = [
  {
    businessId: "biz_001",
    name: "Sharma General Store",
    owner: "Amit Sharma",
    sector: "Retail",
    location: "Indore, MP",
    type: "NTC",
    requestedLoanLakhs: 18,
    gst: {
      monthlySales: series([820000, 870000, 930000, 980000, 1060000, 1100000, 1160000, 1210000, 1280000, 1350000, 1400000, 1480000]),
      filingHistory: filings([2]),
      complianceRate: 0.96
    },
    upi: {
      dailyTransactionCount: 280,
      avgDailyCollection: 45000,
      monthlyTrend: series([920000, 960000, 1010000, 1080000, 1120000, 1190000, 1250000, 1300000, 1340000, 1410000, 1460000, 1540000])
    },
    accountAggregator: {
      cashInflow: series([1180000, 1250000, 1320000, 1380000, 1440000, 1510000, 1580000, 1640000, 1710000, 1790000, 1850000, 1930000]),
      cashOutflow: series([880000, 910000, 940000, 980000, 1020000, 1070000, 1110000, 1150000, 1210000, 1250000, 1300000, 1350000]),
      avgBalance: 240000,
      existingEmi: 24000
    },
    epfo: {
      employeeCount: 8,
      payrollConsistency: 0.98,
      avgTenureMonths: 26
    }
  },
  {
    businessId: "biz_002",
    name: "Kavya Textiles",
    owner: "Kavya Nair",
    sector: "Manufacturing",
    location: "Surat, GJ",
    type: "NTB",
    requestedLoanLakhs: 32,
    gst: {
      monthlySales: series([1550000, 1500000, 1620000, 1690000, 1610000, 1780000, 1830000, 1760000, 1880000, 1930000, 1990000, 2040000]),
      filingHistory: filings([4, 7]),
      complianceRate: 0.84
    },
    upi: {
      dailyTransactionCount: 145,
      avgDailyCollection: 62000,
      monthlyTrend: series([840000, 860000, 920000, 930000, 890000, 990000, 1020000, 970000, 1030000, 1080000, 1110000, 1150000])
    },
    accountAggregator: {
      cashInflow: series([1890000, 1810000, 1940000, 2020000, 1960000, 2100000, 2190000, 2070000, 2230000, 2310000, 2360000, 2410000]),
      cashOutflow: series([1660000, 1710000, 1760000, 1810000, 1780000, 1900000, 1970000, 1930000, 2010000, 2100000, 2140000, 2190000]),
      avgBalance: 185000,
      existingEmi: 86000
    },
    epfo: {
      employeeCount: 18,
      payrollConsistency: 0.88,
      avgTenureMonths: 17
    }
  },
  {
    businessId: "biz_003",
    name: "Ramesh Auto Parts",
    owner: "Ramesh Gupta",
    sector: "Auto Components",
    location: "Kanpur, UP",
    type: "NTC",
    requestedLoanLakhs: 22,
    gst: {
      monthlySales: series([980000, 910000, 870000, 890000, 830000, 790000, 820000, 760000, 740000, 710000, 690000, 720000]),
      filingHistory: filings([1, 3, 6, 8, 10]),
      complianceRate: 0.58
    },
    upi: {
      dailyTransactionCount: 52,
      avgDailyCollection: 14000,
      monthlyTrend: series([430000, 410000, 390000, 370000, 360000, 330000, 340000, 310000, 300000, 280000, 270000, 275000])
    },
    accountAggregator: {
      cashInflow: series([1030000, 950000, 910000, 900000, 860000, 800000, 820000, 780000, 760000, 720000, 700000, 725000]),
      cashOutflow: series([940000, 910000, 920000, 890000, 900000, 850000, 870000, 840000, 820000, 790000, 780000, 795000]),
      avgBalance: 52000,
      existingEmi: 78000
    },
    epfo: {
      employeeCount: 3,
      payrollConsistency: 0.61,
      avgTenureMonths: 9
    }
  },
  {
    businessId: "biz_004",
    name: "Aarohi Cloud Kitchen",
    owner: "Maya Iyer",
    sector: "Food Services",
    location: "Bengaluru, KA",
    type: "NTB",
    requestedLoanLakhs: 12,
    gst: {
      monthlySales: series([360000, 395000, 420000, 455000, 500000, 540000, 585000, 610000, 650000, 690000, 735000, 780000]),
      filingHistory: filings([]),
      complianceRate: 1
    },
    upi: {
      dailyTransactionCount: 390,
      avgDailyCollection: 31000,
      monthlyTrend: series([420000, 450000, 488000, 516000, 555000, 590000, 628000, 660000, 705000, 746000, 790000, 836000])
    },
    accountAggregator: {
      cashInflow: series([520000, 560000, 598000, 635000, 690000, 735000, 780000, 820000, 870000, 920000, 970000, 1020000]),
      cashOutflow: series([460000, 490000, 520000, 550000, 590000, 625000, 662000, 700000, 738000, 780000, 820000, 865000]),
      avgBalance: 132000,
      existingEmi: 14000
    },
    epfo: {
      employeeCount: 11,
      payrollConsistency: 0.94,
      avgTenureMonths: 14
    }
  }
];
