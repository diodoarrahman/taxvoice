import { INDONESIA_BASELINE } from './simulationEngine.js'

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

export async function generateAnalysis(userAllocation, simResult) {
  const res = await fetch(`${GEMINI_URL}?key=${import.meta.env.VITE_GEMINI_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: buildPrompt(userAllocation, simResult) }] }],
    }),
  })

  if (!res.ok) {
    const err = new Error(`Gemini ${res.status}`)
    err.status = res.status
    throw err
  }

  const data = await res.json()
  return data.candidates[0].content.parts[0].text
}

function fmt(delta) {
  return delta >= 0 ? `+${delta.toFixed(1)}pp` : `${delta.toFixed(1)}pp`
}

function buildPrompt(alloc, sim) {
  const b = INDONESIA_BASELINE

  return `You are a fiscal policy analyst specializing in Indonesian public finance.

SIMULATION DATA (do not fabricate any numbers — use only what is provided below):

User's proposed budget allocation:
- Education: ${alloc.education}% (${fmt(sim.deltas.education)} vs. Indonesia 2024 baseline of ${b.allocation.education}%)
- Health: ${alloc.health}% (${fmt(sim.deltas.health)} vs. baseline of ${b.allocation.health}%)
- Infrastructure: ${alloc.infrastructure}% (${fmt(sim.deltas.infrastructure)} vs. baseline of ${b.allocation.infrastructure}%)
- Defense: ${alloc.defense}% (${fmt(sim.deltas.defense)} vs. baseline of ${b.allocation.defense}%)
- Social Welfare: ${alloc.social}% (${fmt(sim.deltas.social)} vs. baseline of ${b.allocation.social}%)

Projected ${sim.years}-year outcomes (calculated from IMF/World Bank economic multipliers):
- Human Development Index: ${sim.projectedHDI.toFixed(3)} (baseline: ${b.indicators.hdi})
- Poverty rate: ${sim.projectedPoverty.toFixed(2)}% (baseline: ${b.indicators.povertyRate}%)
- GDP growth estimate: ${sim.projectedGDP.toFixed(1)}% (baseline: ${b.indicators.gdpGrowth}%)
- Public service access index: ${sim.projectedService.toFixed(1)}% (baseline: ${b.indicators.serviceAccess}%)

Write a 3-paragraph plain text analysis (no markdown, no bullet points, under 250 words total):
1. What is the most significant trade-off in this allocation and which Indonesian citizens benefit most or least?
2. Which single sector is most optimally or most problematically funded relative to its projected impact, and why?
3. One specific, actionable recommendation for improving the allocation toward better long-term outcomes.

Base all reasoning strictly on the data provided above. Do not invent statistics outside what is given.`
}
