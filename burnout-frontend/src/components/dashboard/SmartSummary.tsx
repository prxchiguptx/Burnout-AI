"use client"

interface Props {
  burnoutScore: number
  riskLevel: string
  trendLabel: string
  confidenceLabel: string
}

export default function SmartSummary({
  burnoutScore,
  riskLevel,
  trendLabel,
  confidenceLabel,
}: Props) {

  const getMessage = () => {
    let message = `You are currently at ${riskLevel} burnout risk.`

    if (trendLabel === "Declining") {
      message += " Your emotional trend shows signs of decline."
    } else if (trendLabel === "Improving") {
      message += " Your emotional trend is improving."
    } else {
      message += " Your emotional state appears stable."
    }

    if (confidenceLabel === "Low Confidence") {
      message += " Model confidence is low due to limited data."
    } else if (confidenceLabel === "Moderate Confidence") {
      message += " Model confidence is moderate."
    } else {
      message += " Model confidence is high."
    }

    return message
  }

  return (
    <div className="bg-indigo-600 text-white rounded-3xl p-8 shadow-xl">
      <h2 className="text-2xl font-semibold mb-3">
        AI Summary
      </h2>
      <p className="text-indigo-100 leading-relaxed">
        {getMessage()}
      </p>
    </div>
  )
}