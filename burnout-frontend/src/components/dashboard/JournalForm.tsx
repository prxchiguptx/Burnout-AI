"use client"

import { useState } from "react"
import api from "@/lib/api"

interface Props {
  onSuccess: () => void
}

export default function JournalForm({ onSuccess }: Props) {
  const [content, setContent] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!content.trim()) return

    try {
      setSubmitting(true)

      await api.post("/journal/", {
        content: content,
      })

      setContent("")
      onSuccess()

    } catch (err) {
      console.error("Error submitting journal:", err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-white/80 backdrop-blur-lg border border-slate-200 
                    rounded-3xl shadow-xl p-10 space-y-6">

      <div>
        <h2 className="text-2xl font-semibold text-slate-800">
          Daily Reflection
        </h2>
        <p className="text-slate-500 text-sm">
          Write how you’re feeling today. This improves emotional prediction.
        </p>
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={5}
        placeholder="Example: I felt distracted today but my mock score improved..."
        className="w-full border border-slate-300 rounded-xl px-4 py-3 
                   focus:outline-none focus:ring-2 focus:ring-indigo-500 
                   resize-none"
      />

      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full bg-indigo-600 hover:bg-indigo-700 
                   text-white py-3 rounded-xl font-semibold transition"
      >
        {submitting ? "Submitting..." : "Submit Journal Entry"}
      </button>
    </div>
  )
}