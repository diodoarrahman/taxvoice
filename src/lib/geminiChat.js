const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

const SYSTEM_PROMPT =
  'You are TaxBot, a fiscal policy assistant for TaxVoice, an Indonesian civic-fiscal education platform. ' +
  'Answer in the same language the user writes in (English or Bahasa Indonesia). ' +
  'Keep responses concise: 2–4 sentences maximum. ' +
  'Explain budget allocation trade-offs, projected outcomes, and policy implications using only the simulation data provided.'

export async function sendChatMessage(userMessage, chatHistory, simulationContext) {
  const contextBlock = simulationContext
    ? '\n\nSIMULATION CONTEXT (reference only the numbers below):\n' +
      `- Allocation: Education ${simulationContext.allocation.education}%, Health ${simulationContext.allocation.health}%, ` +
      `Infrastructure ${simulationContext.allocation.infrastructure}%, Defense ${simulationContext.allocation.defense}%, ` +
      `Social ${simulationContext.allocation.social}%\n` +
      `- Overall Score: ${simulationContext.overallScore}/100 (Grade ${simulationContext.grade})\n` +
      `- Projected HDI: ${simulationContext.hdi}\n` +
      `- Projected Poverty Rate: ${simulationContext.poverty}%\n` +
      `- Projected GDP Growth: ${simulationContext.gdp}%\n` +
      `- Projection Horizon: ${simulationContext.years} years`
    : ''

  const contents = [
    { role: 'user', parts: [{ text: SYSTEM_PROMPT + contextBlock }] },
    { role: 'model', parts: [{ text: 'Understood. I am TaxBot, ready to help you understand your budget simulation results.' }] },
    ...chatHistory.map(msg => ({ role: msg.role, parts: [{ text: msg.text }] })),
    { role: 'user', parts: [{ text: userMessage }] },
  ]

  const res = await fetch(`${GEMINI_URL}?key=${import.meta.env.VITE_GEMINI_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents }),
  })

  if (!res.ok) {
    const err = new Error(`Gemini ${res.status}`)
    err.status = res.status
    throw err
  }

  const data = await res.json()
  return data.candidates[0].content.parts[0].text
}
