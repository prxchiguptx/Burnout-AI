"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import api from "@/lib/api"
import PredictionChart from "@/components/dashboard/PredictionChart"
import DailyLogForm from "@/components/dashboard/DailyLogForm"
import JournalForm from "@/components/dashboard/JournalForm"
import BurnoutMeter from "@/components/dashboard/BurnoutMeter"
import EmotionalHistory from "@/components/dashboard/EmotionalHistory"
import SmartSummary from "@/components/dashboard/SmartSummary"

interface BurnoutData {
  burnout_score: number
  risk_level: string
  behavioral_insight: string
  emotional_insight: string
  recommendation: string
}

interface MLData {
  actual_values?: number[]
  predicted_values?: number[]
  mse?: number
  r2_score?: number
}

export default function DashboardPage() {
  const router = useRouter()

  const [data, setData] = useState<BurnoutData | null>(null)
  const [mlData, setMlData] = useState<MLData | null>(null)
  const [journalData, setJournalData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")

    if (!token) {
      router.push("/login")
      return
    }

    fetchAll()
  }, [router])

  const fetchAll = async () => {
    try {
      const [burnoutRes, mlRes, journalRes] = await Promise.all([
        api.get("/logs/burnout-score"),
        api.get("/logs/ml-evaluate"),
        api.get("/journal/"),
      ])

      setData(burnoutRes.data)
      setMlData(mlRes.data)
      setJournalData(journalRes.data || [])
    } catch (err) {
      console.error("Dashboard fetch error:", err)
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (risk: string) => {
    if (risk === "High") return "text-red-500 bg-red-50"
    if (risk === "Moderate") return "text-yellow-600 bg-yellow-50"
    return "text-green-600 bg-green-50"
  }

  /* ---------------------------
     Emotional Trend Detection
  ----------------------------*/

  let trendLabel = "Stable"

  if (mlData?.actual_values && mlData.actual_values.length >= 2) {
    const last = mlData.actual_values[mlData.actual_values.length - 1]
    const prev = mlData.actual_values[mlData.actual_values.length - 2]

    if (last > prev + 0.05) trendLabel = "Improving"
    else if (last < prev - 0.05) trendLabel = "Declining"
  }

  /* ---------------------------
     Model Confidence
  ----------------------------*/

  let confidenceLabel = "Low Confidence"

  if (mlData?.r2_score !== undefined) {
    if (mlData.r2_score >= 0.7) confidenceLabel = "High Confidence"
    else if (mlData.r2_score >= 0.3) confidenceLabel = "Moderate Confidence"
  }

  /* ---------------------------
     Burnout Direction Indicator
  ----------------------------*/

  let burnoutTrend = "Stable"
  let trendIcon = "→"
  let trendColor = "text-yellow-600"

  if (mlData?.actual_values && mlData.actual_values.length >= 2 && data) {
    const last = mlData.actual_values[mlData.actual_values.length - 1]
    const prev = mlData.actual_values[mlData.actual_values.length - 2]

    if (last < prev && data.burnout_score > 40) {
      burnoutTrend = "Increasing Risk"
      trendIcon = "↑"
      trendColor = "text-red-600"
    } else if (last > prev && data.burnout_score < 40) {
      burnoutTrend = "Decreasing Risk"
      trendIcon = "↓"
      trendColor = "text-green-600"
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-blue-50">
        <p className="text-slate-500 text-lg">
          Analyzing your burnout patterns...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 py-16 px-6">
      <div className="max-w-5xl mx-auto space-y-12">

        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold tracking-tight text-slate-800">
            Burnout Intelligence
          </h1>
          <p className="text-slate-500">
            Behavioral + Emotional + Predictive Analysis
          </p>
        </div>

        {/* Smart Summary */}
        {data && (
          <SmartSummary
            burnoutScore={data.burnout_score}
            riskLevel={data.risk_level}
            trendLabel={trendLabel}
            confidenceLabel={confidenceLabel}
          />
        )}

        {/* Burnout Card */}
        {data && (
          <div className="bg-white/80 backdrop-blur-lg border border-slate-200 rounded-3xl shadow-xl p-10 space-y-8">

            <div className="flex flex-col md:flex-row items-center justify-between gap-6">

              <div className="text-center md:text-left">
                <BurnoutMeter
                  score={data.burnout_score}
                  risk={data.risk_level}
                />

                <p className="text-slate-500 mt-2">
                  Burnout Score (0–100)
                </p>
              </div>

              <div className="text-center md:text-right space-y-2">

                <div
                  className={`px-6 py-3 rounded-full text-lg font-semibold ${getRiskColor(
                    data.risk_level
                  )}`}
                >
                  {data.risk_level} Risk
                </div>

                <div className={`text-sm font-semibold ${trendColor}`}>
                  {trendIcon} {burnoutTrend}
                </div>

              </div>
            </div>

            {/* Insights */}

            <div className="grid md:grid-cols-2 gap-8 text-slate-700">

              <div>
                <p className="font-semibold text-lg mb-2">
                  Behavioral Insight
                </p>

                <p className="text-slate-600 leading-relaxed">
                  {data.behavioral_insight}
                </p>
              </div>

              <div>
                <p className="font-semibold text-lg mb-2">
                  Emotional Insight
                </p>

                <p className="text-slate-600 leading-relaxed">
                  {data.emotional_insight}
                </p>
              </div>

            </div>

            {/* Recommendation */}

            <div className="border-t pt-6">
              <p className="font-semibold text-indigo-600 text-lg">
                AI Recommendation
              </p>

              <p className="text-slate-700 mt-2 leading-relaxed">
                {data.recommendation}
              </p>
            </div>

          </div>
        )}

        {/* ML Prediction Chart */}

        <div className="space-y-4">

          <h2 className="text-xl font-semibold text-slate-800">
            Emotional Prediction Model
          </h2>

          {mlData?.actual_values &&
          mlData?.predicted_values &&
          mlData.actual_values.length > 0 ? (

            <PredictionChart
              data={{
                actual_values: mlData.actual_values,
                predicted_values: mlData.predicted_values,
                mse: mlData.mse,
                r2_score: mlData.r2_score,
              }}
            />

          ) : (

            <div className="bg-white/80 backdrop-blur-lg border border-slate-200 rounded-3xl shadow-xl p-8 text-center text-slate-500">
              Not enough data for ML prediction yet.
              Log at least 5 days to activate predictive insights.
            </div>

          )}

        </div>

        {/* Emotional History */}

        {journalData.length > 0 && (
          <div className="space-y-4">

            <h2 className="text-xl font-semibold text-slate-800">
              Journal Emotional History
            </h2>

            <EmotionalHistory data={journalData} />

          </div>
        )}

        {/* Forms */}

        <DailyLogForm onSuccess={fetchAll} />

        <JournalForm onSuccess={fetchAll} />

      </div>
    </div>
  )
}