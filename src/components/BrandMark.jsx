export default function BrandMark({ size = 48, animated = false }) {
  const mark = (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="brandCoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--cyan)" />
          <stop offset="100%" stopColor="var(--gold)" />
        </linearGradient>
      </defs>

      <polygon
        points="25,4 75,4 100,50 75,96 25,96 0,50"
        fill="var(--bg-elevated)"
        stroke="var(--cyan)"
        strokeWidth="3"
      />
      <polygon
        points="33,16 67,16 84,50 67,84 33,84 16,50"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.5"
        opacity="0.5"
      />

      <path d="M22 36 A14 16 0 0 0 22 64" stroke="var(--cyan)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.4" />
      <path d="M28 42 A8 10 0 0 0 28 58" stroke="var(--cyan)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.75" />
      <path d="M78 36 A14 16 0 0 1 78 64" stroke="var(--gold)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.4" />
      <path d="M72 42 A8 10 0 0 1 72 58" stroke="var(--gold)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.75" />

      <polygon points="50,32 66,50 50,68 34,50" fill="url(#brandCoreGradient)" />
    </svg>
  )

  if (!animated) return mark

  return <div className="pulse-rings brand-mark-pulse">{mark}</div>
}
