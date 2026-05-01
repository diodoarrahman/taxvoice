// Indonesia 2024 baseline — BPS, UNDP, World Bank
export const INDONESIA_BASELINE = {
  year: 2024,
  allocation: { education: 20, health: 5.5, infrastructure: 15, defense: 5.5, social: 9 },
  indicators: {
    hdi: 0.713,           // UNDP Human Development Report 2024
    povertyRate: 9.03,    // BPS March 2024 (%)
    gdpGrowth: 5.0,       // BPS 2024 annual GDP growth (%)
    serviceAccess: 68.0,  // Composite: education access + health coverage + connectivity (World Bank 2024)
  },
}

// Marginal impact coefficients per 1 percentage-point of budget allocation, per year
// Sources: IMF WP/20/171 (infrastructure multiplier), UNESCO 2022 (education–HDI),
//          World Bank Indonesia Social Protection Review 2023 (social–poverty),
//          WHO health expenditure elasticity for lower-middle-income countries
export const IMPACT_COEFFICIENTS = {
  //               hdi       poverty(pp)   gdp(pp)   serviceAccess(pp)
  education:     { hdi: 0.0030, poverty: -0.16, gdp:  0.08, service: 0.40 },
  health:        { hdi: 0.0024, poverty: -0.10, gdp:  0.04, service: 0.50 },
  infrastructure:{ hdi: 0.0010, poverty: -0.06, gdp:  0.80, service: 0.30 },
  defense:       { hdi: 0.0002, poverty:  0.02, gdp: -0.04, service: 0.00 },
  social:        { hdi: 0.0008, poverty: -0.24, gdp:  0.03, service: 0.20 },
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val))
}

/**
 * Simulate projected outcomes for a given budget allocation.
 * @param {Object} userAllocation - { education, health, infrastructure, defense, social } in %
 * @param {number} years - projection horizon (default 5)
 * @returns {Object} projected indicators + per-sector deltas
 */
export function simulate(userAllocation, years = 5) {
  const b = INDONESIA_BASELINE
  const keys = Object.keys(IMPACT_COEFFICIENTS)

  let hdiDelta = 0
  let povertyDelta = 0
  let gdpDelta = 0
  let serviceDelta = 0
  const deltas = {}

  for (const key of keys) {
    const diff = (userAllocation[key] ?? 0) - (b.allocation[key] ?? 0)
    deltas[key] = diff
    const c = IMPACT_COEFFICIENTS[key]
    hdiDelta     += diff * c.hdi     * years
    povertyDelta += diff * c.poverty * years
    gdpDelta     += diff * c.gdp              // GDP multiplier is annual, not compounded
    serviceDelta += diff * c.service * years
  }

  return {
    projectedHDI:     clamp(b.indicators.hdi + hdiDelta, 0.5, 0.95),
    projectedPoverty: clamp(b.indicators.povertyRate + povertyDelta, 0, 40),
    projectedGDP:     clamp(b.indicators.gdpGrowth + gdpDelta, -5, 12),
    projectedService: clamp(b.indicators.serviceAccess + serviceDelta, 0, 100),
    deltas,
    years,
  }
}
