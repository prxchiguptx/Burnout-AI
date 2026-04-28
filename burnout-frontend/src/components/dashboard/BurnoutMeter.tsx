"use client"

import { motion } from "framer-motion"

interface Props {
  score: number
  risk: string
}

export default function BurnoutMeter({ score, risk }: Props) {
  const radius = 70
  const stroke = 12
  const normalizedRadius = radius - stroke * 2
  const circumference = normalizedRadius * 2 * Math.PI
  const strokeDashoffset =
    circumference - (score / 100) * circumference

  const getColor = () => {
    if (risk === "High") return "#ef4444"
    if (risk === "Moderate") return "#f59e0b"
    return "#10b981"
  }

  return (
    <div className="flex justify-center items-center">
      <svg height={radius * 2} width={radius * 2}>
        <circle
          stroke="#e5e7eb"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <motion.circle
          stroke={getColor()}
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2 }}
          style={{
            transform: "rotate(-90deg)",
            transformOrigin: "50% 50%",
          }}
        />
        <text
          x="50%"
          y="50%"
          dominantBaseline="middle"
          textAnchor="middle"
          className="text-2xl font-bold fill-slate-800"
        >
          {score.toFixed(0)}
        </text>
      </svg>
    </div>
  )
}