import type { FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { StatusBadge } from '@/components/common'
import { useTheme } from '@/theme'
import { statTone, toneColor, type ProblemChip } from '../helpers'

interface ProblemsBannerProps {
  title: string
  chips: ProblemChip[]
}

/** Quantos problemas e um chip por problema, que leva ao que o resolve. */
const ProblemsBanner: FC<ProblemsBannerProps> = ({ title, chips }) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  const tone = chips.some((chip) => chip.tone === 'danger')
    ? 'danger'
    : chips.length
      ? 'warn'
      : 'ok'

  return (
    <div
      className="flex flex-col gap-2.5 rounded-[13px] border p-3"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary,
        borderLeft: `3px solid ${toneColor(theme, tone)}`
      }}
    >
      <span
        className="text-sm font-semibold"
        style={{ color: theme.text.primary }}
      >
        {title}
      </span>
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              className="cursor-pointer text-left"
              onClick={() => navigate(chip.href)}
            >
              <StatusBadge tone={statTone[chip.tone]} dot>
                {chip.text}
              </StatusBadge>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export { ProblemsBanner }
