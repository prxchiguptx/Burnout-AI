"use client"

import { useState } from "react"
import api from "@/lib/api"

interface Props {
  onSuccess: () => void
}

export default function DailyLogForm({ onSuccess }: Props) {
  const [form, setForm] = useState({
    sleep_hours: "",
    planned_study: "",
    actual_study: "",
    focus_rating: "",
    mood_rating: "",
    water_intake: "",
    mock_score: "",
  })

  const [submitting, setSubmitting] = useState(false)

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value })
  }

  const handleSubmit = async () => {
    try {
      setSubmitting(true)

      await api.post("/logs/", {
        ...form,
        sleep_hours: Number(form.sleep_hours),
        planned_study: Number(form.planned_study),
        actual_study: Number(form.actual_study),
        focus_rating: Number(form.focus_rating),
        mood_rating: Number(form.mood_rating),
        water_intake: Number(form.water_intake),
        mock_score: Number(form.mock_score),
      })

      onSuccess()

      setForm({
        sleep_hours: "",
        planned_study: "",
        actual_study: "",
        focus_rating: "",
        mood_rating: "",
        water_intake: "",
        mock_score: "",
      })

    } catch (err) {
      console.error("Error submitting daily log:", err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-white/80 backdrop-blur-lg border border-slate-200 
                    rounded-3xl shadow-xl p-10 space-y-6">

      <div>
        <h2 className="text-2xl font-semibold text-slate-800">
          Daily Performance Log
        </h2>
        <p className="text-slate-500 text-sm">
          Track your behavioral metrics for AI analysis
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">

        {Object.keys(form).map((key) => (
          <div key={key} className="flex flex-col space-y-1">
            <label className="text-sm text-slate-600 capitalize">
              {key.replace("_", " ")}
            </label>
            <input
              type="number"
              value={(form as any)[key]}
              onChange={(e) => handleChange(key, e.target.value)}
              className="border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        ))}

      </div>

      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full bg-indigo-600 hover:bg-indigo-700 
                   text-white py-3 rounded-xl font-semibold transition"
      >
        {submitting ? "Submitting..." : "Submit Daily Log"}
      </button>

    </div>
  )
}