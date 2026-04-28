"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
} from "recharts"

interface Entry {
  id: number
  sentiment_score: number
  created_at: string
}

export default function EmotionalHistory({ data }: { data: Entry[] }) {

  const normalize = (val: number) => ((val + 1) / 2) * 100

  const chartData = data
    .slice(-7)
    .map((entry, index) => ({
      day: index + 1,
      mood: normalize(entry.sentiment_score),
    }))

  return (
    <div className="bg-white/80 backdrop-blur-lg border border-slate-200 
                    rounded-3xl shadow-xl p-10 space-y-6">

      <div>
        <h2 className="text-2xl font-semibold text-slate-800">
          Emotional History (Last 7 Entries)
        </h2>
        <p className="text-slate-500 text-sm">
          Raw sentiment trend from journal reflections
        </p>
      </div>
<h2 className="text-xl font-semibold mb-4">
  Journal Emotional History
</h2>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day"
           label={{ value: "Journal Dates", position: "insideBottom", offset: -5 }}/>
          <YAxis domain={[0, 100]} 
          label={{
    value: "Emotional Sentiment",
    angle: -90,
    position: "insideLeft"
  }}/>
          <Tooltip />
          <CartesianGrid strokeDasharray="3 3"/>
          <Line
            type="monotone"
            dataKey="mood"
            stroke="#6366f1"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}