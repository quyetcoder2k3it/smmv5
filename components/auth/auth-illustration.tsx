import * as React from "react"

export function AuthIllustration() {
  return (
    <svg
      viewBox="0 0 540 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        width: "100%",
        maxWidth: 420,
        height: "auto",
        display: "block",
        margin: "0 auto",
      }}
    >
      <circle cx="270" cy="180" r="160" fill="rgba(255,255,255,0.04)" />
      <circle cx="380" cy="100" r="4.5" fill="#34d399" opacity="0.6" />
      <circle cx="150" cy="120" r="3.5" fill="#6ee7b7" opacity="0.5" />
      <circle cx="180" cy="270" r="4" fill="#a7f3d0" opacity="0.3" />

      {/* Desk Surface */}
      <rect x="40" y="210" width="460" height="14" rx="4" fill="#1e293b" />
      <rect x="75" y="224" width="14" height="120" rx="2" fill="#1e293b" />
      <rect x="450" y="224" width="14" height="120" rx="2" fill="#1e293b" />
      <path d="M 75 244 L 140 224" stroke="#0f172a" strokeWidth="4" />
      <path d="M 464 244 L 400 224" stroke="#0f172a" strokeWidth="4" />

      {/* Planter */}
      <path d="M 120 310 L 126 268 L 154 268 L 160 310 Z" fill="#0f172a" />
      <ellipse cx="140" cy="268" rx="14" ry="4" fill="#059669" />
      <path d="M 140 268 Q 135 252 124 246 Q 139 256 140 268 Z" fill="#34d399" />
      <path d="M 140 268 Q 146 250 156 244 Q 146 256 140 268 Z" fill="#10b981" />

      {/* Desk Plant */}
      <path d="M 85 210 L 89 188 L 111 188 L 115 210 Z" fill="#ffffff" />
      <path d="M 100 188 C 86 172 74 165 84 154 C 95 163 98 178 100 188 Z" fill="#10b981" />
      <path d="M 100 188 C 106 168 122 160 124 148 C 113 163 107 176 100 188 Z" fill="#34d399" />
      <path d="M 100 188 C 94 168 100 150 108 140 C 108 156 104 174 100 188 Z" fill="#059669" />

      {/* Monitor */}
      <rect x="235" y="196" width="30" height="14" rx="2" fill="#475569" />
      <path d="M 220 210 L 280 210" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
      <rect
        x="150"
        y="68"
        width="200"
        height="132"
        rx="14"
        fill="#0f172a"
        stroke="#334155"
        strokeWidth="2.5"
      />
      <circle cx="250" cy="76" r="2" fill="#64748b" />
      <rect x="160" y="80" width="180" height="108" rx="8" fill="#ffffff" />
      <circle cx="250" cy="134" r="21" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
      <polygon points="244,123 261,134 244,145" fill="#1e293b" />

      {/* Chair */}
      <path
        d="M 315 210 C 305 175 315 145 335 140 C 352 135 365 155 358 190 C 354 210 335 215 315 210 Z"
        fill="#0f172a"
      />
      <ellipse cx="325" cy="240" rx="34" ry="12" fill="#0f172a" />
      <rect x="322" y="250" width="6" height="55" fill="#475569" />
      <path
        d="M 295 305 L 355 305 M 300 305 L 298 314 M 350 305 L 352 314 M 325 305 L 325 314"
        stroke="#0f172a"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="298" cy="316" r="3.5" fill="#1e293b" />
      <circle cx="352" cy="316" r="3.5" fill="#1e293b" />
      <circle cx="325" cy="316" r="3.5" fill="#1e293b" />

      {/* Character */}
      <path
        d="M 320 240 C 315 270 305 290 295 310 L 305 315 C 320 295 330 270 335 240 Z"
        fill="#1e293b"
      />
      <path
        d="M 330 240 C 330 270 325 295 320 312 L 330 316 C 340 295 345 270 342 240 Z"
        fill="#0f172a"
      />
      <ellipse cx="292" cy="314" rx="8" ry="4" fill="#ffffff" />
      <ellipse cx="318" cy="316" rx="8" ry="4" fill="#ffffff" />
      <path
        d="M 315 170 C 310 190 310 220 312 242 C 328 244 345 240 348 235 C 348 215 345 185 340 170 Z"
        fill="#bfdbfe"
      />
      <path
        d="M 320 180 C 295 190 270 195 245 205 L 250 212 C 275 202 298 196 322 190 Z"
        fill="#fbcfe8"
      />
      <path
        d="M 315 175 C 310 185 305 195 295 200 L 290 190 C 300 185 305 178 310 170 Z"
        fill="#93c5fd"
      />
      <ellipse cx="242" cy="207" rx="5" ry="3.5" fill="#fbcfe8" />
      <path d="M 325 155 L 327 170 L 335 170 L 335 155 Z" fill="#fbcfe8" />
      <circle cx="332" cy="145" r="14" fill="#fbcfe8" />
      <path
        d="M 320 135 C 322 125 335 125 342 132 C 348 138 348 152 344 158 C 340 152 338 140 328 140 Z"
        fill="#0f172a"
      />
      <path
        d="M 342 142 C 355 145 365 160 360 180 C 355 175 350 160 340 152 Z"
        fill="#0f172a"
      />
    </svg>
  )
}
