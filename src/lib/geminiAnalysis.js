import OpenAI from 'openai'
import { INDONESIA_BASELINE } from './simulationEngine.js'

const client = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
})

export async function generateAnalysis(userAllocation, simResult) {
  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: buildPrompt(userAllocation, simResult) }],
    max_tokens: 400,
    temperature: 0.7,
  })
  return response.choices[0].message.content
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
