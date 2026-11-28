export default function BrandMark({ size = 48, animated = false }) {
  const mark = (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="brandCoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--cyan)" />
          <stop offset="100%" stopColor="var(--gold)" />
        </linearGradient>
      </defs>

      <circle
        cx="50"
        cy="50"
        r="48"
        fill="none"
        stroke="url(#brandCoreGradient)"
        strokeWidth="1"
        opacity="0.5"
      />

      <polygon
        points="30,13.2 70,13.2 90,50 70,86.8 30,86.8 10,50"
        fill="var(--bg-elevated)"
        stroke="var(--cyan)"
        strokeWidth="3"
      />
      <polygon
        points="36.4,22.8 63.6,22.8 77.2,50 63.6,77.2 36.4,77.2 22.8,50"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.5"
        opacity="0.5"
      />

      <path d="M28 38 A14 16 0 0 0 28 62" stroke="var(--cyan)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.4" />
      <path d="M33 43 A8 10 0 0 0 33 57" stroke="var(--cyan)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.75" />
      <path d="M72 38 A14 16 0 0 1 72 62" stroke="var(--gold)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.4" />
      <path d="M67 43 A8 10 0 0 1 67 57" stroke="var(--gold)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.75" />

      <polygon points="50,35.6 62.8,50 50,64.4 37.2,50" fill="url(#brandCoreGradient)" />
    </svg>
  )

  if (!animated) return mark

  return <div className="pulse-rings brand-mark-pulse">{mark}</div>
}
