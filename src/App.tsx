import { useEffect, useMemo, useState } from "react";
import type React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgeIndianRupee,
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  CircleDollarSign,
  Activity,
  DatabaseZap,
  Download,
  FileCheck2,
  Landmark,
  Moon,
  Plus,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Sun,
  Trash2,
  Upload,
  Users,
  WalletCards,
  Workflow
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { businesses } from "./data/businesses";
import { calculateHealthScore, dimensionOrder } from "./scoring/healthScore";
import type { BusinessData, DimensionKey, HealthScore } from "./types";

type Screen = "landing" | "selector" | "aggregation" | "dashboard" | "portfolio" | "addBusiness";

const currency = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

const storedBusinessesKey = "mojo_businesses_v1";
const months = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];
const randomBetween = (min: number, max: number) => Math.round(min + Math.random() * (max - min));
const randomFloat = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

const makeSeries = (start: number, trend: number, noise: number) =>
  months.map((month, index) => {
    const drift = start * trend * (index / (months.length - 1));
    const variation = start * randomFloat(-noise, noise);
    return { month, value: Math.max(50000, Math.round(start + drift + variation)) };
  });

const generateBusinessData = (name: string, owner: string, sector: string, location: string, docs: string[]): BusinessData => {
  const quality = randomFloat(0.38, 0.96);
  const scale = randomBetween(420000, 2100000);
  const trend = randomFloat(-0.28, 0.72);
  const filingsLate = months
    .map((_, index) => index)
    .filter(() => Math.random() > quality + 0.04)
    .slice(0, randomBetween(0, 5));
  const inflow = makeSeries(scale * randomFloat(1.08, 1.34), trend * randomFloat(0.55, 0.9), randomFloat(0.04, 0.17));
  const outflowRatio = randomFloat(0.68, quality > 0.7 ? 0.9 : 1.04);

  return {
    businessId: `biz_new_${Date.now()}_${randomBetween(100, 999)}`,
    name: name.trim() || pick(["Nava Traders", "Pragati Foods", "Urban Stitch Works", "Metro Tools"]),
    owner: owner.trim() || pick(["Priya Mehta", "Arjun Rao", "Neha Singh", "Imran Khan"]),
    sector: sector.trim() || pick(["Retail", "Food Services", "Manufacturing", "Services", "Auto Components"]),
    location: location.trim() || pick(["Pune, MH", "Jaipur, RJ", "Lucknow, UP", "Chennai, TN", "Kochi, KL"]),
    type: Math.random() > 0.5 ? "NTC" : "NTB",
    requestedLoanLakhs: randomBetween(8, 42),
    notes: "",
    gst: {
      monthlySales: makeSeries(scale, trend, randomFloat(0.05, 0.18)),
      filingHistory: months.map((month, index) => ({ month, onTime: !filingsLate.includes(index) })),
      complianceRate: Math.min(1, Math.max(0.45, quality + docs.length * 0.025 - filingsLate.length * 0.025))
    },
    upi: {
      dailyTransactionCount: randomBetween(45, 430),
      avgDailyCollection: randomBetween(12000, 76000),
      monthlyTrend: makeSeries(scale * randomFloat(0.45, 0.8), trend * randomFloat(0.6, 1), randomFloat(0.06, 0.2))
    },
    accountAggregator: {
      cashInflow: inflow,
      cashOutflow: inflow.map((point) => ({ month: point.month, value: Math.round(point.value * outflowRatio * randomFloat(0.94, 1.08)) })),
      avgBalance: randomBetween(45000, 310000),
      existingEmi: randomBetween(8000, 98000)
    },
    epfo: {
      employeeCount: randomBetween(3, 28),
      payrollConsistency: Math.min(1, Math.max(0.48, quality + randomFloat(-0.12, 0.08))),
      avgTenureMonths: randomBetween(7, 34)
    }
  };
};

const loadBusinessList = () => {
  try {
    const saved = window.localStorage.getItem(storedBusinessesKey);
    if (!saved) return businesses;
    const parsed = JSON.parse(saved) as BusinessData[];
    return Array.isArray(parsed) && parsed.length ? parsed : businesses;
  } catch {
    return businesses;
  }
};

const downloadHealthReport = (business: BusinessData, score: HealthScore) => {
  const dimensions = dimensionOrder
    .map((key) => {
      const item = score.dimensionScores[key];
      return `${item.label}: ${item.score}/100 (${item.weight}% weight) - ${item.insight}`;
    })
    .join("\n");

  const report = [
    "MOJO Financial Health Report",
    "",
    `Business: ${business.name}`,
    `Owner: ${business.owner}`,
    `Sector: ${business.sector}`,
    `Location: ${business.location}`,
    `Profile: ${business.type}`,
    "",
    `Overall Financial Health Score: ${score.overallScore}/100`,
    `Score Band: ${score.band}`,
    `Recommended Amount: ${score.recommendation.eligible ? currency(score.recommendation.amountLakhs * 100000) : "Not yet eligible"}`,
    `Confidence: ${score.recommendation.confidence}%`,
    "",
    "Recommendation",
    score.recommendation.text,
    "",
    "Internal Notes",
    business.notes?.trim() || "No notes added.",
    "",
    "Dimension Breakdown",
    dimensions,
    "",
    "Strengths",
    ...score.strengths.map((item) => `- ${item}`),
    "",
    "Risks",
    ...score.risks.map((item) => `- ${item}`)
  ].join("\n");

  const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${business.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-mojo-health-report.txt`;
  link.click();
  URL.revokeObjectURL(link.href);
};

const computeGraphInsights = (business: BusinessData, businessList: BusinessData[]) => {
  const peers = businessList.filter((item) => item.businessId !== business.businessId);
  const scoredPeers = peers.map((peer) => ({ peer, score: calculateHealthScore(peer).overallScore }));
  const seed = business.businessId.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const topCounterparties = scoredPeers
    .sort((a, b) => ((seed + b.score) % 17) - ((seed + a.score) % 17))
    .slice(0, 4)
    .map((item, index) => ({
      name: item.peer.name,
      role: index % 2 === 0 ? "Buyer" : "Supplier",
      health: item.score,
      share: Math.max(8, Math.min(64, Math.round(46 - index * 8 + (seed % 9) - (100 - item.score) / 8)))
    }));
  const weightedHealth =
    topCounterparties.reduce((sum, item) => sum + item.health * item.share, 0) /
    Math.max(1, topCounterparties.reduce((sum, item) => sum + item.share, 0));
  const concentration = Math.max(...topCounterparties.map((item) => item.share), 0);
  const distressedExposure = topCounterparties
    .filter((item) => item.health < 55)
    .reduce((sum, item) => sum + item.share, 0);
  const networkTrust = Math.round(Math.max(34, Math.min(96, weightedHealth - concentration * 0.18 - distressedExposure * 0.24)));
  const adjustment = Math.round((networkTrust - 68) / 7);

  return {
    counterparties: topCounterparties,
    networkTrust,
    adjustment,
    concentration,
    distressedExposure,
    halo:
      networkTrust >= 75
        ? "Healthy counterparties create a positive trade-trust halo."
        : "Counterparty mix needs monitoring before expanding exposure.",
    contagion:
      concentration > 55 || distressedExposure > 25
        ? "Concentration or distressed-buyer exposure could transmit risk."
        : "No severe contagion risk detected in current trade relationships."
  };
};

const livingScoreSeries = (baseScore: number, networkAdjustment: number) =>
  months.slice(-6).map((month, index) => ({
    month,
    score: Math.max(30, Math.min(98, Math.round(baseScore + networkAdjustment + Math.sin(index * 0.9) * 4 + index * 1.4 - 4)))
  }));

const sectorAdjustment = (sector: string) => {
  const normalized = sector.toLowerCase();
  if (normalized.includes("textile") || normalized.includes("garment")) {
    return {
      label: "Exporter / textile rhythm",
      detail: "Seasonal order cycles reduce penalty on month-to-month cash-flow dips.",
      weights: "Revenue 18% | Cash Flow 17% | Network 15%"
    };
  }
  if (normalized.includes("food")) {
    return {
      label: "High-frequency collections",
      detail: "UPI velocity and repeat buyer quality receive a higher signal weight.",
      weights: "UPI 20% | GST 13% | Network 14%"
    };
  }
  if (normalized.includes("auto") || normalized.includes("manufacturing")) {
    return {
      label: "Working-capital cycle aware",
      detail: "Inventory and receivable cycles are compared against sector peers, not generic retail norms.",
      weights: "Cash Flow 22% | Liabilities 12% | Network 14%"
    };
  }
  return {
    label: "Retail operating rhythm",
    detail: "Stable daily collections and compliance consistency remain primary confidence signals.",
    weights: "UPI 17% | GST 15% | Network 13%"
  };
};

function ScoreGauge({ score, band }: { score: number; band: HealthScore["band"] }) {
  const circumference = 2 * Math.PI * 84;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="gauge">
      <svg viewBox="0 0 220 220" aria-label={`Financial health score ${score}`}>
        <circle className="gauge-track" cx="110" cy="110" r="84" />
        <motion.circle
          className="gauge-fill"
          cx="110"
          cy="110"
          r="84"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
      </svg>
      <div className="gauge-copy">
        <motion.strong initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {score}
        </motion.strong>
        <span>{band}</span>
      </div>
    </div>
  );
}

function Header({
  darkMode,
  setDarkMode,
  screen,
  setScreen
}: {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  screen: Screen;
  setScreen: (screen: Screen) => void;
}) {
  return (
    <header className="topbar">
      <button className="brand" onClick={() => setScreen("landing")} aria-label="MOJO home">
        <span>MOJO</span>
      </button>
      <nav>
        <button className={screen === "selector" ? "active" : ""} onClick={() => setScreen("selector")}>
          Demo
        </button>
        <button className={screen === "addBusiness" ? "active" : ""} onClick={() => setScreen("addBusiness")}>
          Add Business
        </button>
        <button className={screen === "portfolio" ? "active" : ""} onClick={() => setScreen("portfolio")}>
          Bank View
        </button>
        <button className="icon-button" onClick={() => setDarkMode(!darkMode)} aria-label="Toggle dark mode">
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </nav>
    </header>
  );
}

function Landing({ start }: { start: () => void }) {
  return (
    <motion.main className="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <section className="hero">
        <div className="hero-copy">
          <motion.span className="eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            Trade-trust underwriting for new-to-credit MSMEs
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
            MOJO
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}>
            MOJO turns GST e-invoices, UPI flows and consented financial data into a living credit line powered by
            the relationships between businesses, not just isolated balance sheets.
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
            <button className="primary-button" onClick={start}>
              Run live demo <ArrowRight size={18} />
            </button>
            <span className="metric-pill">
              <Share2 size={16} /> Trade-Trust Graph inside the score
            </span>
          </motion.div>
        </div>
        <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.12 }}>
          <div className="score-preview">
            <span>Overall Score</span>
            <strong>88</strong>
            <small>Good eligibility, high confidence</small>
          </div>
          <div className="signal-grid">
            {[
              ["GST", FileCheck2],
              ["UPI", WalletCards],
              ["AA", Landmark],
              ["EPFO", Users]
            ].map(([label, Icon]) => (
              <div className="signal-card" key={label as string}>
                <Icon size={22} />
                <span>{label as string}</span>
                <Check size={16} />
              </div>
            ))}
          </div>
        </motion.div>
      </section>
      <section className="proof-strip">
        <div>
          <strong>47 sec</strong>
          <span>score generation</span>
        </div>
        <div>
          <strong>7</strong>
          <span>dimensions plus network trust</span>
        </div>
        <div>
          <strong>0</strong>
          <span>manual anchor programs</span>
        </div>
      </section>
    </motion.main>
  );
}

function BusinessSelector({
  selectedId,
  choose,
  businessList,
  addBusiness,
  deleteBusiness,
  moveBusiness
}: {
  selectedId: string;
  choose: (business: BusinessData) => void;
  businessList: BusinessData[];
  addBusiness: () => void;
  deleteBusiness: (businessId: string) => void;
  moveBusiness: (businessId: string, direction: -1 | 1) => void;
}) {
  return (
    <motion.main className="page" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
      <div className="page-heading selector-heading">
        <div>
          <span className="eyebrow">Demo businesses</span>
          <h2>Choose an MSME risk profile</h2>
        </div>
        <button className="primary-button" onClick={addBusiness}>
          <Plus size={18} /> Add new business
        </button>
      </div>
      <div className="selector-grid">
        {businessList.map((business, index) => {
          const score = calculateHealthScore(business);
          return (
            <motion.div
              className="business-card-shell"
              key={business.businessId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <div
                role="button"
                tabIndex={0}
                className={`business-card ${selectedId === business.businessId ? "selected" : ""}`}
                onClick={() => choose(business)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    choose(business);
                  }
                }}
              >
              <div className="business-card-top">
                <span className="avatar">{business.name.slice(0, 1)}</span>
                <span className={`band band-${score.band.replace(" ", "-").toLowerCase()}`}>{score.band}</span>
              </div>
              <h3>{business.name}</h3>
              <p>{business.sector} · {business.location}</p>
              <div className="business-score">
                <strong>{score.overallScore}</strong>
                <span>Financial Health Score</span>
              </div>
              <div className="mini-meta">
                <span>
                  <small>Owner</small>
                  <strong>{business.owner}</strong>
                </span>
                <span>
                  <small>Profile</small>
                  <strong>{business.type}</strong>
                </span>
                <span>
                  <small>Requested</small>
                  <strong>{currency(business.requestedLoanLakhs * 100000)}</strong>
                </span>
                <span>
                  <small>GST</small>
                  <strong>{Math.round(business.gst.complianceRate * 100)}%</strong>
                </span>
              </div>
              <div className="business-card-actions">
                <button
                  className="move-business"
                  disabled={index === 0}
                  onClick={(event) => {
                    event.stopPropagation();
                    moveBusiness(business.businessId, -1);
                  }}
                  aria-label={`Move ${business.name} earlier`}
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  className="move-business"
                  disabled={index === businessList.length - 1}
                  onClick={(event) => {
                    event.stopPropagation();
                    moveBusiness(business.businessId, 1);
                  }}
                  aria-label={`Move ${business.name} later`}
                >
                  <ChevronDown size={16} />
                </button>
                {business.notes?.trim() ? (
                  <span className="note-chip">
                    <StickyNote size={14} /> Notes saved
                  </span>
                ) : null}
                <button
                  className="delete-business"
                  onClick={(event) => {
                    event.stopPropagation();
                    deleteBusiness(business.businessId);
                  }}
                  aria-label={`Delete ${business.name}`}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.main>
  );
}

function AddBusiness({
  onCreate,
  cancel
}: {
  onCreate: (business: BusinessData) => void;
  cancel: () => void;
}) {
  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [sector, setSector] = useState("");
  const [location, setLocation] = useState("");
  const [docs, setDocs] = useState<string[]>([]);

  const create = () => {
    onCreate(generateBusinessData(name, owner, sector, location, docs));
  };

  return (
    <motion.main className="page add-business-page" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
      <div className="page-heading">
        <span className="eyebrow">New business intake</span>
        <h2>Add a business and upload documents</h2>
        <p>Uploaded files stay in the browser for the demo. MOJO generates a fresh placeholder data profile every time.</p>
      </div>
      <div className="add-business-grid">
        <section className="panel intake-panel">
          <label>
            Business name
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Sunrise Medical Stores" />
          </label>
          <label>
            Owner name
            <input value={owner} onChange={(event) => setOwner(event.target.value)} placeholder="e.g. Riya Kapoor" />
          </label>
          <label>
            Sector
            <input value={sector} onChange={(event) => setSector(event.target.value)} placeholder="Retail, Manufacturing, Food Services" />
          </label>
          <label>
            Location
            <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City, State" />
          </label>
        </section>

        <section className="panel upload-panel">
          <div className="upload-box">
            <Upload size={32} />
            <strong>Upload GST, bank, UPI or payroll documents</strong>
            <span>PDF, CSV, XLSX or image files</span>
            <input
              type="file"
              multiple
              accept=".pdf,.csv,.xlsx,.xls,.png,.jpg,.jpeg"
              onChange={(event) => setDocs(Array.from(event.target.files ?? []).map((file) => file.name))}
            />
          </div>
          <div className="document-list">
            {(docs.length ? docs : ["GST returns placeholder.pdf", "UPI collections sample.csv", "Bank statement mock.xlsx"]).map((doc, index) => (
              <p key={`${doc}-${index}`}>
                <FileCheck2 size={16} /> {doc}
              </p>
            ))}
          </div>
          <div className="form-actions">
            <button className="secondary-button" onClick={cancel}>Cancel</button>
            <button className="primary-button" onClick={create}>
              Generate profile <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </div>
    </motion.main>
  );
}

function Aggregation({ business, complete }: { business: BusinessData; complete: () => void }) {
  const sources = [
    ["GST Network", "18 months filings verified", FileCheck2],
    ["UPI Rails", "Daily collections normalized", WalletCards],
    ["Account Aggregator", "Cash-flow consent artifact read", Landmark],
    ["EPFO", "Payroll continuity checked", Users]
  ];

  return (
    <motion.main className="page aggregation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="aggregation-panel">
        <span className="eyebrow">Secure aggregation</span>
        <h2>Connecting alternate-data sources for {business.name}</h2>
        <div className="connector-stack">
          {sources.map(([title, detail, Icon], index) => (
            <motion.div
              className="connector-row"
              key={title as string}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.45 }}
              onAnimationComplete={() => {
                if (index === sources.length - 1) window.setTimeout(complete, 700);
              }}
            >
              <span className="connector-icon"><Icon size={22} /></span>
              <div>
                <strong>{title as string}</strong>
                <small>{detail as string}</small>
              </div>
              <motion.span className="connector-check" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: index * 0.45 + 0.28 }}>
                <Check size={16} />
              </motion.span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.main>
  );
}

function Dashboard({
  business,
  score,
  goPortfolio,
  businessList,
  updateNotes
}: {
  business: BusinessData;
  score: HealthScore;
  goPortfolio: () => void;
  businessList: BusinessData[];
  updateNotes: (businessId: string, notes: string) => void;
}) {
  const [expanded, setExpanded] = useState<DimensionKey>("revenueGrowth");
  const [gstFix, setGstFix] = useState(1);
  const [newBuyers, setNewBuyers] = useState(2);
  const dimensions = dimensionOrder.map((key) => score.dimensionScores[key]);
  const chartData = dimensions.map((item) => ({ subject: item.label.replace(" ", "\n"), score: item.score, fullMark: 100 }));
  const selectedDimension = score.dimensionScores[expanded];
  const graph = useMemo(() => computeGraphInsights(business, businessList), [business, businessList]);
  const livingSeries = useMemo(() => livingScoreSeries(score.overallScore, graph.adjustment), [score.overallScore, graph.adjustment]);
  const livingScore = livingSeries[livingSeries.length - 1].score;
  const simulatedScore = Math.min(98, livingScore + gstFix * 2 + newBuyers * 3);
  const rateDrop = Math.max(15, (simulatedScore - livingScore) * 9);
  const sector = sectorAdjustment(business.sector);

  return (
    <motion.main className="dashboard" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }}>
      <section className="dash-header">
        <div>
          <span className="eyebrow">Living score recomputed from consent rails</span>
          <h2>{business.name}</h2>
          <p>{business.owner} · {business.sector} · {business.location}</p>
        </div>
        <div className="header-actions">
          <span className="type-badge">{business.type}</span>
          <button className="secondary-button" onClick={goPortfolio}>
            <Building2 size={17} /> Bank view
          </button>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="panel score-panel">
          <ScoreGauge score={score.overallScore} band={score.band} />
          <div className="score-text">
            <span>Overall Financial Health Score</span>
            <p>{score.recommendation.text} Network adjustment: {graph.adjustment >= 0 ? "+" : ""}{graph.adjustment} from trade relationships.</p>
          </div>
        </div>

        <div className="panel radar-panel">
          <div className="panel-title">
            <BarChart3 size={18} />
            <h3>Dimension Breakdown</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={chartData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" tick={{ fill: "currentColor", fontSize: 11 }} />
              <Radar dataKey="score" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.28} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel dimensions-panel">
          <div className="panel-title">
            <DatabaseZap size={18} />
            <h3>Explainability</h3>
          </div>
          <div className="dimension-list">
            {dimensions.map((item) => (
              <button className={expanded === item.key ? "dimension-row expanded" : "dimension-row"} key={item.key} onClick={() => setExpanded(item.key)}>
                <span>{item.label}</span>
                <strong>{item.score}</strong>
                <small>{item.weight}% weight</small>
                <ChevronDown size={16} />
              </button>
            ))}
          </div>
          <div className="dimension-detail">
            <strong>{selectedDimension.label}</strong>
            <p>{selectedDimension.insight}</p>
            <ResponsiveContainer width="100%" height={170}>
              <AreaChart data={business.gst.monthlySales}>
                <defs>
                  <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(Number(v) / 100000)}L`} />
                <Tooltip formatter={(v) => currency(Number(v))} />
                <Area type="monotone" dataKey="value" stroke="#10b981" fill="url(#salesGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel signals-panel">
          <div className="panel-title">
            <ShieldCheck size={18} />
            <h3>Strengths & Risks</h3>
          </div>
          <div className="insight-columns">
            <div>
              {score.strengths.map((item) => (
                <p className="positive" key={item}><Check size={16} /> {item}</p>
              ))}
            </div>
            <div>
              {score.risks.map((item) => (
                <p className="warning" key={item}><Sparkles size={16} /> {item}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="panel source-panel">
          <div className="panel-title">
            <Workflow size={18} />
            <h3>Data Source Trust</h3>
          </div>
          <div className="source-grid">
            <SourceCard icon={<FileCheck2 />} title="GST" detail={`${business.gst.filingHistory.length} filings, ${Math.round(business.gst.complianceRate * 100)}% on-time`} />
            <SourceCard icon={<WalletCards />} title="UPI" detail={`${business.upi.dailyTransactionCount} daily txns`} />
            <SourceCard icon={<Landmark />} title="AA" detail={`${currency(business.accountAggregator.avgBalance)} avg balance`} />
            <SourceCard icon={<Users />} title="EPFO" detail={`${business.epfo.employeeCount} employees verified`} />
          </div>
        </div>

        <div className="panel graph-panel">
          <div className="panel-title">
            <Share2 size={18} />
            <h3>Trade-Trust Graph</h3>
          </div>
          <div className="graph-score">
            <strong>{graph.networkTrust}</strong>
            <span>Network Trust</span>
          </div>
          <div className="counterparty-list">
            {graph.counterparties.map((item) => (
              <div className="counterparty-row" key={`${item.name}-${item.role}`}>
                <span>
                  <strong>{item.name}</strong>
                  <small>{item.role} | {item.share}% trade share</small>
                </span>
                <b>{item.health}</b>
              </div>
            ))}
          </div>
          <div className="graph-insights">
            <p className="positive"><Check size={16} /> {graph.halo}</p>
            <p className="warning"><Sparkles size={16} /> {graph.contagion}</p>
          </div>
        </div>

        <div className="panel living-panel">
          <div className="panel-title">
            <Activity size={18} />
            <h3>Living Credit Line</h3>
          </div>
          <div className="living-copy">
            <strong>{livingScore}</strong>
            <span>Current live score</span>
            <p>Pre-approved line flexes as GST, UPI, AA and graph signals refresh monthly.</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={livingSeries}>
              <defs>
                <linearGradient id="livingGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis domain={[30, 100]} tickLine={false} axisLine={false} />
              <Tooltip />
              <Area type="monotone" dataKey="score" stroke="#4f46e5" fill="url(#livingGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="panel simulator-panel">
          <div className="panel-title">
            <SlidersHorizontal size={18} />
            <h3>What-If Simulator</h3>
          </div>
          <label>
            Reduce late GST filings
            <input type="range" min="0" max="4" value={gstFix} onChange={(event) => setGstFix(Number(event.target.value))} />
            <span>{gstFix} fewer late filings</span>
          </label>
          <label>
            Diversify buyers
            <input type="range" min="0" max="5" value={newBuyers} onChange={(event) => setNewBuyers(Number(event.target.value))} />
            <span>{newBuyers} new recurring buyers</span>
          </label>
          <div className="simulation-result">
            <span>{livingScore}</span>
            <ArrowRight size={18} />
            <strong>{simulatedScore}</strong>
            <p>Estimated rate improvement: {rateDrop} bps</p>
          </div>
        </div>

        <div className="panel compliance-panel">
          <div className="panel-title">
            <ShieldCheck size={18} />
            <h3>Compliance Shield</h3>
          </div>
          <p>
            Every recommendation is grounded in score dimensions, data-source evidence and trade-graph signals, giving
            risk teams an audit-ready explanation trail for RBI-style fair-lending review.
          </p>
          <div className="audit-stack">
            <span>Decision reason captured</span>
            <span>Source evidence linked</span>
            <span>Human notes preserved</span>
          </div>
        </div>

        <div className="panel sector-panel">
          <div className="panel-title">
            <Activity size={18} />
            <h3>Sector-Aware Scoring</h3>
          </div>
          <div className="sector-callout">
            <strong>{sector.label}</strong>
            <p>{sector.detail}</p>
          </div>
          <span className="weight-pill">{sector.weights}</span>
        </div>

        <div className="panel cluster-panel">
          <div className="panel-title">
            <Users size={18} />
            <h3>Cluster Guarantee Unlock</h3>
          </div>
          <p>
            Roadmap: healthy connected MSMEs can co-guarantee smaller suppliers in the same trade cluster, turning graph
            trust into a new group-lending product for thin-file businesses.
          </p>
          <div className="cluster-chain">
            <span>Anchor</span>
            <ArrowRight size={16} />
            <span>Supplier cluster</span>
            <ArrowRight size={16} />
            <span>New MSME</span>
          </div>
        </div>

        <div className="panel recommendation-panel">
          <div>
            <span className="eyebrow">Credit recommendation</span>
            <h3>{score.recommendation.eligible ? currency(score.recommendation.amountLakhs * 100000) : "Not yet eligible"}</h3>
            <p>{score.recommendation.confidence}% confidence based on verified alternate data.</p>
          </div>
          <button className="secondary-button" onClick={() => downloadHealthReport(business, score)}>
            <Download size={17} /> Health Card
          </button>
        </div>

        <div className="panel notes-panel">
          <div className="panel-title">
            <StickyNote size={18} />
            <h3>Business Notes</h3>
          </div>
          <textarea
            value={business.notes ?? ""}
            onChange={(event) => updateNotes(business.businessId, event.target.value)}
            placeholder="Write loan officer notes, follow-up items, document comments or relationship context here..."
          />
          <div className="notes-footer">
            <span>Saved automatically</span>
            <strong>{(business.notes ?? "").length} chars</strong>
          </div>
        </div>
      </section>
      <footer className="ecosystem">
        <span><Workflow size={16} /> ULI ready</span>
        <span><CircleDollarSign size={16} /> OCEN compatible</span>
        <span><Landmark size={16} /> Account Aggregator</span>
      </footer>
    </motion.main>
  );
}

function SourceCard({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) {
  return (
    <div className="source-card">
      <span>{icon}</span>
      <strong>{title}</strong>
      <small>Connected</small>
      <p>{detail}</p>
    </div>
  );
}

function Portfolio({
  selectBusiness,
  businessList,
  deleteBusiness
}: {
  selectBusiness: (business: BusinessData) => void;
  businessList: BusinessData[];
  deleteBusiness: (businessId: string) => void;
}) {
  const rows = businessList
    .map((business) => ({ business, score: calculateHealthScore(business) }))
    .sort((a, b) => b.score.overallScore - a.score.overallScore);

  return (
    <motion.main className="page" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
      <div className="page-heading">
        <span className="eyebrow">Trade graph cockpit</span>
        <h2>Portfolio ranked by living score and network trust</h2>
      </div>
      <div className="portfolio-panel">
        {rows.map(({ business, score }, index) => (
          <motion.button className="portfolio-row" key={business.businessId} onClick={() => selectBusiness(business)} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
            <span className="rank">{index + 1}</span>
            <span>
              <strong>{business.name}</strong>
              <small>{business.sector} · {business.location}</small>
            </span>
            <span className={`band band-${score.band.replace(" ", "-").toLowerCase()}`}>{score.band}</span>
            <strong>{score.overallScore}</strong>
            <span>{score.recommendation.eligible ? currency(score.recommendation.amountLakhs * 100000) : "Review later"}</span>
            <button
              className="portfolio-delete"
              onClick={(event) => {
                event.stopPropagation();
                deleteBusiness(business.businessId);
              }}
              aria-label={`Delete ${business.name}`}
            >
              <Trash2 size={15} />
            </button>
          </motion.button>
        ))}
      </div>
      <div className="portfolio-chart panel">
        <div className="panel-title">
          <BadgeIndianRupee size={18} />
          <h3>Score vs Recommended Exposure</h3>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={rows.map(({ business, score }) => ({ name: business.name.split(" ")[0], score: score.overallScore, exposure: score.recommendation.amountLakhs }))}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="score" fill="#4f46e5" radius={[8, 8, 0, 0]} />
            <Bar dataKey="exposure" fill="#10b981" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.main>
  );
}

export function App() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [businessList, setBusinessList] = useState<BusinessData[]>(loadBusinessList);
  const [selectedId, setSelectedId] = useState(businesses[0].businessId);
  const [darkMode, setDarkMode] = useState(false);
  const business = useMemo(() => businessList.find((item) => item.businessId === selectedId) ?? businessList[0], [businessList, selectedId]);
  const score = useMemo(() => calculateHealthScore(business), [business]);

  useEffect(() => {
    window.localStorage.setItem(storedBusinessesKey, JSON.stringify(businessList));
  }, [businessList]);

  const chooseBusiness = (next: BusinessData) => {
    setSelectedId(next.businessId);
    setScreen("aggregation");
  };

  const createBusiness = (next: BusinessData) => {
    setBusinessList((current) => [next, ...current]);
    chooseBusiness(next);
  };

  const deleteBusiness = (businessId: string) => {
    setBusinessList((current) => {
      if (current.length <= 1) return current;
      const next = current.filter((item) => item.businessId !== businessId);
      if (selectedId === businessId) {
        setSelectedId(next[0].businessId);
      }
      return next;
    });
  };

  const updateNotes = (businessId: string, notes: string) => {
    setBusinessList((current) =>
      current.map((item) => (item.businessId === businessId ? { ...item, notes } : item))
    );
  };

  const moveBusiness = (businessId: string, direction: -1 | 1) => {
    setBusinessList((current) => {
      const from = current.findIndex((item) => item.businessId === businessId);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  return (
    <div className={`app ${darkMode ? "dark" : ""}`}>
      <Header darkMode={darkMode} setDarkMode={setDarkMode} screen={screen} setScreen={setScreen} />
      <AnimatePresence mode="wait">
        {screen === "landing" && <Landing key="landing" start={() => setScreen("selector")} />}
        {screen === "selector" && (
          <BusinessSelector
            key="selector"
            selectedId={selectedId}
            choose={chooseBusiness}
            businessList={businessList}
            addBusiness={() => setScreen("addBusiness")}
            deleteBusiness={deleteBusiness}
            moveBusiness={moveBusiness}
          />
        )}
        {screen === "addBusiness" && <AddBusiness key="addBusiness" onCreate={createBusiness} cancel={() => setScreen("selector")} />}
        {screen === "aggregation" && <Aggregation key="aggregation" business={business} complete={() => setScreen("dashboard")} />}
        {screen === "dashboard" && (
          <Dashboard
            key="dashboard"
            business={business}
            score={score}
            goPortfolio={() => setScreen("portfolio")}
            businessList={businessList}
            updateNotes={updateNotes}
          />
        )}
        {screen === "portfolio" && <Portfolio key="portfolio" selectBusiness={chooseBusiness} businessList={businessList} deleteBusiness={deleteBusiness} />}
      </AnimatePresence>
    </div>
  );
}
