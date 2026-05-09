import { useState, useRef, useEffect } from 'react'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from 'recharts'
import { simulate, INDONESIA_BASELINE } from '../lib/simulationEngine.js'
import { generateAnalysis } from '../lib/geminiAnalysis.js'
import { sendChatMessage } from '../lib/geminiChat.js'

// ─── Konstanta ───────────────────────────────────────────────────────────────

const SECTORS = [
  { key: 'education',     label: 'Education',      icon: '📚', color: 'var(--color-sector-education)', ideal: 25 },
  { key: 'health',        label: 'Health',          icon: '🏥', color: 'var(--color-sector-health)',    ideal: 20 },
  { key: 'infrastructure',label: 'Infrastructure',  icon: '🏗️', color: 'var(--color-sector-infra)',     ideal: 20 },
  { key: 'defense',       label: 'Defense',         icon: '🛡️', color: 'var(--color-sector-defense)',   ideal: 10 },
  { key: 'social',        label: 'Social Welfare',  icon: '🤝', color: 'var(--color-sector-social)',    ideal: 25 },
]

const INITIAL_VALUES = {
  education: 25,
  health: 20,
  infrastructure: 20,
  defense: 10,
  social: 25,
}

// ─── Penjelasan dinamis per sektor ───────────────────────────────────────────

const SECTOR_INSIGHTS = {
  education: {
    low: {
      title: 'Critical Underinvestment',
      text: 'Your education allocation falls below the minimum threshold recommended by UNESCO. Chronic underinvestment in education suppresses human capital development, reduces workforce productivity, and perpetuates intergenerational poverty cycles. Countries spending less than 15% of their budget on education consistently show lower HDI scores over 10–20 year horizons.',
    },
    ideal: {
      title: 'Optimal Allocation',
      text: 'Your education allocation aligns with UNESCO benchmarks and World Bank evidence-based recommendations. This range supports universal basic education, tertiary enrollment growth, and teacher quality improvements — all strongly correlated with long-term GDP growth of 0.3–0.5% per additional year of schooling.',
    },
    high: {
      title: 'Diminishing Returns Risk',
      text: 'While education investment is vital, over-allocation beyond 35% may crowd out health and social welfare spending. Research by Hanushek & Woessmann (2015) suggests that beyond a saturation point, additional spending yields diminishing cognitive and economic returns without accompanying structural reforms.',
    },
  },
  health: {
    low: {
      title: 'Public Health Crisis Risk',
      text: 'Allocations below 10% signal severe underinvestment in public health infrastructure. WHO data links low health spending to higher infant mortality, reduced life expectancy, and lower labor productivity. Indonesia\'s own health spending gap is estimated to cost 2–3% of GDP annually in lost productivity.',
    },
    ideal: {
      title: 'Balanced Health Investment',
      text: 'This allocation supports a functional public health system including preventive care, hospital infrastructure, and universal health coverage — consistent with WHO\'s recommendation of 5–6% of GDP for developing nations. Strong health systems also reduce catastrophic household health expenditures that push families into poverty.',
    },
    high: {
      title: 'Oversaturation Without Reform',
      text: 'High health allocations without systemic efficiency reforms risk corruption, procurement waste, and administrative bloat. The OECD notes that beyond 25%, marginal health outcomes improvement plateaus unless accompanied by governance and delivery system reforms.',
    },
  },
  infrastructure: {
    low: {
      title: 'Infrastructure Deficit',
      text: 'Low infrastructure spending widens the connectivity gap between urban and rural areas, increases logistics costs, and deters foreign direct investment. The Asian Development Bank estimates Indonesia\'s infrastructure gap at $1.5 trillion through 2030 — underfunding compounds this structural deficit.',
    },
    ideal: {
      title: 'Growth-Enabling Investment',
      text: 'This range represents the infrastructure investment sweet spot for middle-income developing economies. IMF research shows every 1% of GDP invested in infrastructure yields a 1.5% long-term GDP growth multiplier. Roads, ports, and digital infrastructure are particularly high-return in archipelagic nations like Indonesia.',
    },
    high: {
      title: 'Debt-Trap Risk',
      text: 'Excessive infrastructure spending, particularly through debt-financed mega-projects, can crowd out social spending and create fiscal vulnerabilities. Several Belt & Road Initiative recipient nations demonstrate how infrastructure over-investment leads to unsustainable debt burdens without proportional economic returns.',
    },
  },
  defense: {
    low: {
      title: 'Sovereignty Vulnerability',
      text: 'Defense spending below 3% may compromise territorial integrity and disaster response capacity, particularly critical for Indonesia as the world\'s largest archipelago with 17,000+ islands. SIPRI data shows regional neighbors allocating 2–4% of GDP to defense, creating asymmetric security risks.',
    },
    ideal: {
      title: 'Efficient Security Balance',
      text: 'This allocation balances national security needs with civilian spending priorities. It supports military modernization, disaster response capability (critical for a disaster-prone nation), and cybersecurity infrastructure — without militarizing the budget at the expense of development goals.',
    },
    high: {
      title: 'Militarization Risk',
      text: 'Over-allocation to defense above 20% diverts resources from human development priorities. Stockholm International Peace Research Institute (SIPRI) data consistently shows that high military spending in developing nations correlates with lower education enrollment rates, higher inequality, and slower poverty reduction.',
    },
  },
  social: {
    low: {
      title: 'Social Safety Net Collapse',
      text: 'Insufficient social welfare spending leaves the most vulnerable populations without protection against economic shocks. World Bank research shows that every $1 invested in social protection in developing nations generates $2.50 in economic activity through consumption multipliers — making it one of the highest-return public investments.',
    },
    ideal: {
      title: 'Inclusive Growth Foundation',
      text: 'This allocation builds a robust social safety net that reduces extreme poverty, supports conditional cash transfers, and funds housing subsidies. Evidence from Brazil\'s Bolsa Família and Indonesia\'s own PKH program demonstrates that well-funded social protection programs break intergenerational poverty cycles within two generations.',
    },
    high: {
      title: 'Fiscal Sustainability Concern',
      text: 'While social welfare is essential, allocations above 35% risk creating dependency traps and unsustainable fiscal commitments. European welfare state research highlights the importance of pairing high social spending with strong labor market activation policies to maintain fiscal balance and workforce productivity.',
    },
  },
}

// ─── References ──────────────────────────────────────────────────────────────

const REFERENCES = [
  {
    id: 1,
    author: 'UNESCO',
    year: 2022,
    title: 'Global Education Monitoring Report: Finance for Education',
    source: 'United Nations Educational, Scientific and Cultural Organization',
    relevance: 'Basis for 20–28% education budget benchmark',
    url: 'https://www.unesco.org/gem-report',
  },
  {
    id: 2,
    author: 'World Health Organization',
    year: 2021,
    title: 'Health Financing for Universal Coverage',
    source: 'WHO Global Health Observatory',
    relevance: 'Basis for minimum 15% health budget recommendation',
    url: 'https://www.who.int/health_financing',
  },
  {
    id: 3,
    author: 'International Monetary Fund',
    year: 2020,
    title: 'Fiscal Monitor: Policies to Support People During the COVID-19 Pandemic',
    source: 'IMF Fiscal Affairs Department',
    relevance: 'Infrastructure investment multiplier effect (1.5x GDP growth)',
    url: 'https://www.imf.org/fiscal-monitor',
  },
  {
    id: 4,
    author: 'Hanushek, E.A. & Woessmann, L.',
    year: 2015,
    title: 'The Knowledge Capital of Nations: Education and the Economics of Growth',
    source: 'MIT Press',
    relevance: 'Diminishing returns on education spending beyond saturation point',
    url: 'https://mitpress.mit.edu',
  },
  {
    id: 5,
    author: 'Stockholm International Peace Research Institute (SIPRI)',
    year: 2023,
    title: 'SIPRI Military Expenditure Database',
    source: 'SIPRI Yearbook 2023',
    relevance: 'Regional defense spending benchmarks and militarization risks',
    url: 'https://www.sipri.org/databases/milex',
  },
  {
    id: 6,
    author: 'World Bank',
    year: 2022,
    title: 'The State of Social Protection Report',
    source: 'World Bank Social Protection & Jobs',
    relevance: 'Social protection ROI: $2.50 return per $1 invested',
    url: 'https://www.worldbank.org/social-protection',
  },
  {
    id: 7,
    author: 'Asian Development Bank',
    year: 2023,
    title: 'Meeting Asia\'s Infrastructure Needs',
    source: 'ADB Publications',
    relevance: 'Indonesia infrastructure gap estimation ($1.5 trillion through 2030)',
    url: 'https://www.adb.org/publications',
  },
  {
    id: 8,
    author: 'Badan Pusat Statistik (BPS)',
    year: 2023,
    title: 'Statistik Keuangan Pemerintah Pusat 2023',
    source: 'BPS Indonesia',
    relevance: 'Baseline Indonesia state budget allocation data',
    url: 'https://www.bps.go.id',
  },
]

// ─── Tab config ───────────────────────────────────────────────────────────────

const TABS = ['overview', 'outcomes', 'charts', 'analysis', 'references']
const TAB_LABELS = {
  overview: 'Overview',
  outcomes: 'Outcomes',
  charts: 'Charts',
  analysis: 'AI Analysis',
  references: 'References',
}

// ─── Helper functions ─────────────────────────────────────────────────────────

function calcSectorScore(value, ideal) {
  const deviation = Math.abs(value - ideal)
  const penalty = deviation <= 5 ? 2 : deviation <= 10 ? 3.5 : 5
  return Math.max(0, Math.round(100 - deviation * penalty))
}

function getGrade(score) {
  if (score >= 85) return { grade: 'A', label: 'Excellent', color: 'var(--color-grade-a)' }
  if (score >= 70) return { grade: 'B', label: 'Good',      color: 'var(--color-grade-b)' }
  if (score >= 50) return { grade: 'C', label: 'Fair',      color: 'var(--color-grade-c)' }
  if (score >= 30) return { grade: 'D', label: 'Poor',      color: 'var(--color-grade-d)' }
  return           { grade: 'F', label: 'Critical',         color: 'var(--color-grade-f)' }
}

function getInsight(key, value, ideal) {
  const diff = value - ideal
  if (diff < -7) return SECTOR_INSIGHTS[key].low
  if (diff > 7) return SECTOR_INSIGHTS[key].high
  return SECTOR_INSIGHTS[key].ideal
}

function calcOverallScore(scores) {
  const weights = { education: 0.25, health: 0.20, infrastructure: 0.20, defense: 0.15, social: 0.20 }
  return Math.round(
    SECTORS.reduce((sum, s) => sum + scores[s.key] * weights[s.key], 0)
  )
}

function fmtDelta(delta, decimals = 2) {
  const sign = delta >= 0 ? '+' : ''
  return `${sign}${delta.toFixed(decimals)}`
}

// ─── Komponen ─────────────────────────────────────────────────────────────────

export default function SimulatorPage() {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [simResult, setSimResult] = useState(null)
  const [aiAnalysis, setAiAnalysis] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState(null)
  const [projectionYears, setProjectionYears] = useState(5)
  const [showFormula, setShowFormula] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  const chatBottomRef = useRef(null)

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, chatLoading])

  const total = SECTORS.reduce((sum, s) => sum + values[s.key], 0)
  const remaining = 100 - total
  const isValid = total === 100

  const handleSlider = (key, val) => {
    const newVal = parseInt(val)
    const otherTotal = SECTORS
      .filter(s => s.key !== key)
      .reduce((sum, s) => sum + values[s.key], 0)
    const clamped = Math.min(newVal, 100 - otherTotal)
    setValues(prev => ({ ...prev, [key]: clamped }))
  }

  const handleSimulate = async () => {
    // Scoring
    const scores = {}
    SECTORS.forEach(s => {
      scores[s.key] = calcSectorScore(values[s.key], s.ideal)
    })
    const overall = calcOverallScore(scores)
    const newResult = { values: { ...values }, scores, overall }
    setResult(newResult)
    setHistory(prev => [
      ...prev.slice(-4),
      { run: prev.length + 1, overall, ...values },
    ])
    setActiveTab('overview')
    setChatOpen(true)
    setChatMessages([{
      role: 'model',
      text: `Simulation complete! You scored ${overall}/100 (Grade ${getGrade(overall).grade}). Ask me anything about your allocation or the projected outcomes.`,
    }])

    // Simulation engine — deterministic projection
    const sim = simulate(values, projectionYears)
    setSimResult(sim)

    // AI narrative analysis of the computed numbers
    setAiLoading(true)
    setAiAnalysis('')
    setAiError(null)
    try {
      const text = await generateAnalysis(values, sim)
      setAiAnalysis(text)
    } catch (err) {
      const is429 = err?.status === 429 || err?.message?.includes('429')
      setAiError(is429 ? 'rate_limit' : 'generic')
    } finally {
      setAiLoading(false)
    }
  }

  const retryAnalysis = async () => {
    if (!simResult) return
    setAiLoading(true)
    setAiAnalysis('')
    setAiError(null)
    try {
      const text = await generateAnalysis(
        result.values,
        simResult,
      )
      setAiAnalysis(text)
    } catch (err) {
      const is429 = err?.status === 429 || err?.message?.includes('429')
      setAiError(is429 ? 'rate_limit' : 'generic')
    } finally {
      setAiLoading(false)
    }
  }

  function buildChatContext() {
    if (!result || !simResult) return null
    return {
      allocation: result.values,
      overallScore: result.overall,
      grade: getGrade(result.overall).grade,
      hdi: simResult.projectedHDI.toFixed(3),
      poverty: simResult.projectedPoverty.toFixed(2),
      gdp: simResult.projectedGDP.toFixed(1),
      years: simResult.years,
    }
  }

  const handleSendChat = async () => {
    const msg = chatInput.trim()
    if (!msg || chatLoading) return
    setChatMessages(prev => [...prev, { role: 'user', text: msg }])
    setChatInput('')
    setChatLoading(true)
    try {
      const reply = await sendChatMessage(msg, chatMessages, buildChatContext())
      setChatMessages(prev => [...prev, { role: 'model', text: reply }])
    } catch (err) {
      const is429 = err?.status === 429
      setChatMessages(prev => [...prev, {
        role: 'model',
        text: is429
          ? 'Rate limit reached. Please wait 30–60 seconds before trying again.'
          : 'Sorry, I could not connect to the AI service. Please try again.',
      }])
    } finally {
      setChatLoading(false)
    }
  }

  // Chart data
  const radarData = result
    ? SECTORS.map(s => ({
      sector: s.label,
      Your: result.scores[s.key],
      Ideal: 100,
    }))
    : []

  const barData = result
    ? SECTORS.map(s => ({
      name: s.label,
      'Your Allocation': result.values[s.key],
      'Ideal Allocation': s.ideal,
    }))
    : []

  const overallGrade = result ? getGrade(result.overall) : null

  // Outcome indicator config
  const OUTCOME_CARDS = simResult ? [
    {
      icon: '🌍',
      label: 'Human Development Index',
      value: simResult.projectedHDI.toFixed(3),
      baseline: INDONESIA_BASELINE.indicators.hdi.toFixed(3),
      delta: simResult.projectedHDI - INDONESIA_BASELINE.indicators.hdi,
      higherIsBetter: true,
      unit: '',
      decimals: 3,
    },
    {
      icon: '📉',
      label: 'Poverty Rate',
      value: simResult.projectedPoverty.toFixed(2) + '%',
      baseline: INDONESIA_BASELINE.indicators.povertyRate.toFixed(2) + '%',
      delta: simResult.projectedPoverty - INDONESIA_BASELINE.indicators.povertyRate,
      higherIsBetter: false,
      unit: 'pp',
      decimals: 2,
    },
    {
      icon: '📈',
      label: 'GDP Growth (annual)',
      value: simResult.projectedGDP.toFixed(1) + '%',
      baseline: INDONESIA_BASELINE.indicators.gdpGrowth.toFixed(1) + '%',
      delta: simResult.projectedGDP - INDONESIA_BASELINE.indicators.gdpGrowth,
      higherIsBetter: true,
      unit: 'pp',
      decimals: 1,
    },
    {
      icon: '🏛️',
      label: 'Public Service Access',
      value: simResult.projectedService.toFixed(1) + '%',
      baseline: INDONESIA_BASELINE.indicators.serviceAccess.toFixed(1) + '%',
      delta: simResult.projectedService - INDONESIA_BASELINE.indicators.serviceAccess,
      higherIsBetter: true,
      unit: 'pp',
      decimals: 1,
    },
  ] : []

  return (
    <div className="simulator-page">

      {/* ── Header ── */}
      <div className="sim-header">
        <h1 className="sim-title">Reallocate Budget</h1>
        <p className="sim-sub">
          Allocate the state budget across 5 sectors, then run the simulation to see
          projected impacts, scores, and evidence-based analysis of your choices.
        </p>
      </div>

      <div className={`sim-layout${chatOpen && result ? ' chat-open' : ''}`}>

        {/* ── Panel Kiri: Sliders ── */}
        <div className="sim-left">
          <div className="sim-panel">
            <div className="sim-panel-title">Set Your Allocation</div>

            {SECTORS.map(s => (
              <div key={s.key} className="sim-sector">
                <div className="sim-sector-header">
                  <span className="sim-sector-icon" role="img" aria-label={s.label}>{s.icon}</span>
                  <span className="sim-sector-name">{s.label}</span>
                  <span className="sim-sector-ideal">Ideal: {s.ideal}%</span>
                  <span className="sim-sector-val" style={{ color: s.color }}>
                    {values[s.key]}%
                  </span>
                </div>
                <input
                  type="range"
                  className="sim-slider"
                  min={0}
                  max={100}
                  step={1}
                  value={values[s.key]}
                  aria-label={`${s.label} allocation — ${values[s.key]}%`}
                  style={{ '--sim-accent': remaining === 0 && values[s.key] < 100 ? '#ccc' : s.color }}
                  onChange={e => handleSlider(s.key, e.target.value)}
                />
                {remaining === 0 && values[s.key] < 100 && (
                  <div className="sim-limit-text">
                    Max reached — reduce another sector first
                  </div>
                )}
                <div className="sim-sector-bar-wrap">
                  <div
                    className="sim-sector-bar"
                    style={{
                      width: `${values[s.key]}%`,
                      background: s.color,
                    }}
                  />
                  <div
                    className="sim-sector-ideal-marker"
                    style={{ left: `${s.ideal}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="sim-total-row">
              <span className="sim-total-label">Total</span>
              <span className="sim-total-val"
                style={{ color: isValid ? 'var(--color-grade-a)' : 'var(--color-grade-c)' }}>
                {total}%
              </span>
            </div>
            {!isValid && (
              <div className="sim-total-hint">{remaining}% remaining</div>
            )}

            {/* Year toggle */}
            <div className="sim-year-toggle">
              <span className="sim-year-label">Projection horizon</span>
              <div className="sim-year-btns">
                {[5, 10].map(y => (
                  <button
                    key={y}
                    className={`sim-year-btn${projectionYears === y ? ' active' : ''}`}
                    onClick={() => setProjectionYears(y)}
                  >
                    {y} yr
                  </button>
                ))}
              </div>
            </div>

            <button
              className="sim-run-btn"
              disabled={!isValid}
              onClick={handleSimulate}
            >
              ▶ Run Simulation
            </button>
          </div>
        </div>

        {/* ── Panel Kanan: Hasil ── */}
        <div className="sim-right">
          {!result ? (
            <div className="sim-empty">
              <div className="sim-empty-icon">📊</div>
              <div className="sim-empty-title">Ready to simulate</div>
              <div className="sim-empty-sub">
                Adjust the sliders to 100% total, then click Run Simulation
                to see projected impacts and scores.
              </div>
            </div>
          ) : (
            <>
              {/* Overall Score */}
              <div className="sim-score-card">
                <div className="sim-score-left">
                  <div className="sim-score-num">{result.overall}</div>
                  <div className="sim-score-label">Overall Score</div>
                  <div className="sim-score-sub">out of 100</div>
                </div>
                <div className="sim-score-right">
                  <div className="sim-grade">{overallGrade.grade}</div>
                  <div className="sim-grade-label">{overallGrade.label}</div>
                </div>
              </div>

              {/* Tabs */}
              <div className="sim-tabs">
                {TABS.map(tab => (
                  <button
                    key={tab}
                    className={`sim-tab ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {TAB_LABELS[tab]}
                  </button>
                ))}
              </div>

              {/* Tab: Overview */}
              {activeTab === 'overview' && (
                <div className="sim-tab-content">
                  <div className="sim-sector-cards">
                    {SECTORS.map(s => {
                      const score = result.scores[s.key]
                      const grade = getGrade(score)
                      const insight = getInsight(s.key, result.values[s.key], s.ideal)
                      return (
                        <div key={s.key} className="sim-sector-card">
                          <div className="sim-sc-header">
                            <span>{s.icon}</span>
                            <span className="sim-sc-name">{s.label}</span>
                            <span className="sim-sc-badge"
                              style={{
                                background: grade.color + '18',
                                color: grade.color,
                              }}>
                              {grade.grade} · {score}
                            </span>
                          </div>
                          <div className="sim-sc-alloc">
                            <span style={{ color: s.color, fontWeight: 600 }}>
                              {result.values[s.key]}% allocated
                            </span>
                            <span className="sim-sc-vs">vs {s.ideal}% ideal</span>
                          </div>
                          <div className="sim-sc-insight-title">{insight.title}</div>
                          <div className="sim-sc-insight-text">{insight.text}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Tab: Outcomes */}
              {activeTab === 'outcomes' && (
                <div className="sim-tab-content">
                  <div className="sim-outcomes-header">
                    <span className="sim-outcomes-horizon">
                      {simResult.years}-year projection from Indonesia 2024 baseline
                    </span>
                  </div>

                  <div className="sim-outcomes-grid">
                    {OUTCOME_CARDS.map(card => {
                      const isPositive = card.higherIsBetter
                        ? card.delta >= 0
                        : card.delta <= 0
                      const deltaColor = Math.abs(card.delta) < 0.001
                        ? '#94a3b8'
                        : isPositive ? '#1D9E75' : '#D85A30'
                      const deltaSign = card.delta >= 0 ? '+' : ''
                      const deltaText = `${deltaSign}${card.delta.toFixed(card.decimals)}${card.unit ? ' ' + card.unit : ''}`

                      return (
                        <div key={card.label} className="sim-outcome-card">
                          <div className="sim-outcome-icon">{card.icon}</div>
                          <div className="sim-outcome-label">{card.label}</div>
                          <div className="sim-outcome-value">{card.value}</div>
                          <div className="sim-outcome-row">
                            <span
                              className="sim-outcome-delta"
                              style={{ color: deltaColor }}
                            >
                              {deltaText}
                            </span>
                            <span className="sim-outcome-baseline">
                              baseline {card.baseline}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="sim-outcomes-footnote">
                    Projections use aggregate IMF/World Bank economic multipliers for Indonesia.
                    This is a simplified linear model for civic education — not a government-grade forecast.
                  </div>
                </div>
              )}

              {/* Tab: Charts */}
              {activeTab === 'charts' && (
                <div className="sim-tab-content">

                  <div className="sim-chart-section">
                    <div className="sim-chart-title">Sector Score — Radar Chart</div>
                    <figure aria-label="Radar chart: alokasi kamu vs ideal per sektor">
                      <figcaption className="sr-only">Radar chart membandingkan persentase alokasi kamu dengan alokasi ideal di 5 sektor: Pendidikan, Kesehatan, Infrastruktur, Pertahanan, dan Kesejahteraan Sosial.</figcaption>
                      <ResponsiveContainer width="100%" height={280}>
                        <RadarChart data={radarData}>
                          <PolarGrid />
                          <PolarAngleAxis dataKey="sector" tick={{ fontSize: 11 }} />
                          <Radar name="Your Score" dataKey="Your"
                            stroke="var(--color-sector-education)" fill="var(--color-sector-education)" fillOpacity={0.35} />
                          <Radar name="Perfect Score" dataKey="Ideal"
                            stroke="var(--color-sector-health)" fill="var(--color-sector-health)" fillOpacity={0.1}
                            strokeDasharray="4 4" />
                          <Legend />
                        </RadarChart>
                      </ResponsiveContainer>
                    </figure>
                  </div>

                  <div className="sim-chart-section">
                    <div className="sim-chart-title">Your Allocation vs Ideal</div>
                    <figure aria-label="Bar chart: alokasi kamu vs ideal per sektor">
                      <figcaption className="sr-only">Bar chart menampilkan persentase alokasi kamu dibandingkan dengan alokasi ideal untuk setiap sektor anggaran.</figcaption>
                      <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={barData}
                          margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} unit="%" />
                          <Tooltip formatter={v => v + '%'} />
                          <Legend />
                          <Bar dataKey="Your Allocation" fill="var(--color-sector-education)" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Ideal Allocation" fill="var(--color-sector-health)" radius={[4, 4, 0, 0]}
                            fillOpacity={0.5} />
                        </BarChart>
                      </ResponsiveContainer>
                    </figure>
                  </div>

                  {history.length > 1 && (
                    <div className="sim-chart-section">
                      <div className="sim-chart-title">Score Trend Across Simulations</div>
                      <figure aria-label="Line chart: tren skor simulasi kamu">
                        <figcaption className="sr-only">Line chart menunjukkan tren skor keseluruhan dari setiap kali kamu menjalankan simulasi.</figcaption>
                        <ResponsiveContainer width="100%" height={200}>
                          <LineChart data={history}
                            margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="run" label={{ value: 'Run', position: 'insideBottom', offset: -2, fontSize: 11 }} />
                            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                            <Tooltip />
                            <Line type="monotone" dataKey="overall" name="Overall Score"
                              stroke="var(--color-sector-social)" strokeWidth={2}
                              dot={{ fill: '#7F77DD', r: 5 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      </figure>
                      <div className="sim-chart-note">
                        Run the simulation multiple times with different allocations to track your score trend.
                      </div>
                    </div>
                  )}

                  {history.length <= 1 && (
                    <div className="sim-chart-hint">
                      💡 Run the simulation at least twice with different allocations to unlock the Score Trend chart.
                    </div>
                  )}
                </div>
              )}

              {/* Tab: AI Analysis */}
              {activeTab === 'analysis' && (
                <div className="sim-tab-content">

                  {/* AI narrative */}
                  <div className="sim-ai-card">
                    <div className="sim-ai-card-header">
                      <span className="sim-ai-badge">✦ Gemini 2.5 Flash</span>
                      <span className="sim-ai-horizon">{simResult?.years}-year analysis</span>
                    </div>

                    {aiLoading && (
                      <div className="sim-ai-loading">
                        <div className="sim-ai-spinner" />
                        <span>Gemini is analyzing your allocation…</span>
                      </div>
                    )}

                    {!aiLoading && aiAnalysis && (
                      <>
                        <div className="sim-ai-text">
                          {aiAnalysis.split('\n').filter(p => p.trim()).map((para, i) => (
                            <p key={i}>{para}</p>
                          ))}
                        </div>
                        <div className="sim-ai-disclaimer">
                          This analysis is generated by AI based on economic simulation data.
                          It is for civic education purposes only.
                        </div>
                      </>
                    )}

                    {!aiLoading && aiError === 'rate_limit' && (
                      <div className="sim-ai-error">
                        <div className="sim-ai-error-title">API rate limit reached</div>
                        <div className="sim-ai-error-text">
                          The AI service is temporarily unavailable due to usage limits.
                          Wait 30–60 seconds, then try again.
                        </div>
                        <button className="sim-ai-retry-btn" onClick={retryAnalysis}>
                          ↺ Retry analysis
                        </button>
                      </div>
                    )}

                    {!aiLoading && aiError === 'generic' && (
                      <div className="sim-ai-error">
                        <div className="sim-ai-error-title">Analysis unavailable</div>
                        <div className="sim-ai-error-text">
                          Could not connect to the AI service. Check that
                          VITE_GEMINI_KEY is set correctly in .env.
                        </div>
                        <button className="sim-ai-retry-btn" onClick={retryAnalysis}>
                          ↺ Retry analysis
                        </button>
                      </div>
                    )}

                    {!aiLoading && !aiAnalysis && !aiError && (
                      <div className="sim-ai-empty">
                        Run the simulation to generate AI analysis.
                      </div>
                    )}
                  </div>

                  {/* Collapsible formula section */}
                  <div className="sim-formula-collapse">
                    <button
                      className="sim-formula-toggle"
                      onClick={() => setShowFormula(v => !v)}
                    >
                      {showFormula ? '▲' : '▼'} Scoring methodology
                    </button>

                    {showFormula && (
                      <>
                        <div className="sim-analysis-intro">
                          The scoring model evaluates each sector based on deviation from
                          evidence-based ideal allocations. Penalties scale with distance
                          from the optimal point — small deviations are tolerated, but
                          large gaps are penalized progressively.
                        </div>

                        <div className="sim-analysis-formula">
                          <div className="sim-formula-title">Scoring Formula</div>
                          <div className="sim-formula-box">
                            <code>score = 100 − |allocation − ideal| × penalty</code>
                            <div className="sim-formula-note">
                              Penalty: ×2 if deviation ≤5% · ×3.5 if ≤10% · ×5 if &gt;10%
                            </div>
                          </div>
                          <div className="sim-formula-title" style={{ marginTop: '1rem' }}>
                            Overall Score (Weighted Average)
                          </div>
                          <div className="sim-formula-box">
                            <code>overall = Σ (sector_score × weight)</code>
                            <div className="sim-formula-note">
                              Weights: Education 25% · Health 20% · Infrastructure 20% · Defense 15% · Social 20%
                            </div>
                          </div>
                        </div>

                        <div className="sim-analysis-table">
                          <div className="sim-analysis-title">Breakdown per Sector</div>
                          <table className="sim-table">
                            <thead>
                              <tr>
                                <th>Sector</th>
                                <th>Allocated</th>
                                <th>Ideal</th>
                                <th>Deviation</th>
                                <th>Score</th>
                                <th>Grade</th>
                              </tr>
                            </thead>
                            <tbody>
                              {SECTORS.map(s => {
                                const score = result.scores[s.key]
                                const grade = getGrade(score)
                                const deviation = result.values[s.key] - s.ideal
                                return (
                                  <tr key={s.key}>
                                    <td>{s.icon} {s.label}</td>
                                    <td>{result.values[s.key]}%</td>
                                    <td>{s.ideal}%</td>
                                    <td style={{
                                      color: deviation === 0 ? '#1D9E75'
                                        : Math.abs(deviation) <= 5 ? '#EF9F27' : '#D85A30'
                                    }}>
                                      {deviation > 0 ? '+' : ''}{deviation}%
                                    </td>
                                    <td style={{ fontWeight: 600 }}>{score}</td>
                                    <td>
                                      <span className="sim-table-badge"
                                        style={{
                                          background: grade.color + '18',
                                          color: grade.color,
                                        }}>
                                        {grade.grade}
                                      </span>
                                    </td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Tab: References */}
              {activeTab === 'references' && (
                <div className="sim-tab-content">
                  <div className="sim-ref-intro">
                    The simulation model is grounded in peer-reviewed research,
                    international organization benchmarks, and empirical data from
                    developing economies. The following sources directly inform the
                    ideal allocation points and scoring methodology used in this simulator.
                  </div>
                  <div className="sim-ref-list">
                    {REFERENCES.map(ref => (
                      <div key={ref.id} className="sim-ref-card">
                        <div className="sim-ref-num">{ref.id}</div>
                        <div className="sim-ref-body">
                          <div className="sim-ref-title">
                            {ref.author} ({ref.year}). <em>{ref.title}</em>.
                          </div>
                          <div className="sim-ref-source">{ref.source}</div>
                          <div className="sim-ref-relevance">
                            <span className="sim-ref-tag">Relevance</span>
                            {ref.relevance}
                          </div>
                          <a className="sim-ref-link" href={ref.url}
                            target="_blank" rel="noopener noreferrer">
                            {ref.url} ↗
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* ── Chat Panel ── */}
        {chatOpen && result && (
          <div className="sim-chat-panel">
            <div className="sim-chat-header">
              <span className="sim-chat-title">🤖 TaxBot</span>
              <button
                className="sim-chat-close"
                onClick={() => setChatOpen(false)}
                aria-label="Close TaxBot chat"
              >
                ✕
              </button>
            </div>

            <div className="sim-chat-messages">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`sim-chat-msg sim-chat-msg--${msg.role}`}>
                  {msg.text}
                </div>
              ))}
              {chatLoading && (
                <div className="sim-chat-msg sim-chat-msg--model sim-chat-typing">
                  <span /><span /><span />
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            <div className="sim-chat-input-row">
              <input
                className="sim-chat-input"
                type="text"
                placeholder="Ask TaxBot anything…"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !chatLoading && handleSendChat()}
                disabled={chatLoading}
                aria-label="Chat message input"
              />
              <button
                className="sim-chat-send"
                onClick={handleSendChat}
                disabled={chatLoading || !chatInput.trim()}
                aria-label="Send message"
              >
                ↑
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
