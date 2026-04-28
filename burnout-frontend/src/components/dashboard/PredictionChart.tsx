"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts"

export interface MLData {
  actual_values: number[]
  predicted_values: number[]
  mse?: number
  r2_score?: number
}

interface PredictionChartProps {
  data: MLData
}

export default function PredictionChart({ data }: PredictionChartProps) {
  const normalize = (val: number) => {
  // Convert -1 to +1 scale → 0 to 100 scale
  return ((val + 1) / 2) * 100
}

const chartData = data.actual_values.map((value, index) => ({
  day: index + 1,
  actual: normalize(value),
  predicted: normalize(data.predicted_values[index]),
}))
// Determine emotional trend
let trendLabel = "Stable"
let trendColor = "text-yellow-600"

if (data.actual_values.length >= 2) {
  const last = data.actual_values[data.actual_values.length - 1]
  const prev = data.actual_values[data.actual_values.length - 2]

  if (last > prev + 0.05) {
    trendLabel = "Improving"
    trendColor = "text-green-600"
  } else if (last < prev - 0.05) {
    trendLabel = "Declining"
    trendColor = "text-red-600"
  }
}
// Determine model confidence
let confidenceLabel = "Low Confidence"
let confidenceColor = "text-red-600 bg-red-50"

if (data.r2_score !== undefined) {
  if (data.r2_score >= 0.7) {
    confidenceLabel = "High Confidence"
    confidenceColor = "text-green-600 bg-green-50"
  } else if (data.r2_score >= 0.3) {
    confidenceLabel = "Moderate Confidence"
    confidenceColor = "text-yellow-600 bg-yellow-50"
  }
}
  return (
    <div className="bg-white/80 backdrop-blur-lg border border-slate-200 
                    rounded-3xl shadow-xl p-10 space-y-6">

      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-slate-800">
          Emotional Prediction vs Actual
        </h2>
        <p className="text-slate-500 text-sm">
          ML model performance on recent sentiment trends
        </p>
      </div>
      <div className={`text-sm font-semibold ${trendColor}`}>
  Emotional Trend: {trendLabel}
</div>
{data.r2_score !== undefined && (
  <div className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${confidenceColor}`}>
    Model Confidence: {confidenceLabel}
  </div>
)}
    {data.mse !== undefined && data.r2_score !== undefined && (
  <div className="grid grid-cols-2 gap-6 mb-4">

    <div className="bg-indigo-50 rounded-xl p-4 text-center">
      <p className="text-sm text-slate-500">Mean Squared Error</p>
      <p className="text-xl font-bold text-indigo-600">
        {data.mse.toFixed(4)}
      </p>
    </div>

    <div className="bg-rose-50 rounded-xl p-4 text-center">
      <p className="text-sm text-slate-500">R² Score</p>
      <p className="text-xl font-bold text-rose-600">
        {data.r2_score.toFixed(4)}
      </p>
    </div>

  </div>
)}
<h2 className="text-xl font-semibold mb-4">
  Emotional Prediction Model
</h2>
      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" 
          label={{ value: "Study Days", position: "insideBottom", offset: -5}}/>
          <YAxis domain={[0,100]}
          label={{
    value: "Sentiment Score",
    angle: -90,
    position: "insideLeft"
  }} />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="actual"
            name="Actual Sentiment"
            stroke="#6366f1"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="predicted"
            name="Predicted Sentiment"
            stroke="#f43f5e"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>

    </div>
  )
}