import { useMemo, useState, type FC } from 'react'
import { useTheme } from '@/theme'
import { Button } from '@/components/form'
import type { IComplementDetails } from '../../../types'
import { useComplementsStore } from '../store'
import { ComplementGlyph } from './icons'
import { DialogComplementRules } from './dialog-complement-rules'

interface ComplementQuantitySettingsProps {
  complement: string
  parent?: string
  value: number
  setValue: (complement: string, value: number) => void
  isLastComplement?: boolean
}

const buildRulesSummary = (detail?: IComplementDetails): string => {
  if (!detail?.identifyType) return ''
  const parts: string[] = []
  if (detail.identifyType === 'numeric') parts.push('Numérico')
  if (detail.identifyType === 'alphabetic') parts.push('Alfabético')
  if (detail.identifyType === 'custom')
    parts.push(detail.name?.join(', ') || 'Personalizado')
  if (detail.initialFormat === 'floor_based') {
    parts.push(`${detail.apartmentsPerFloor || '?'}/andar`)
    const digit = Number(detail.apartmentsDigit) || 0
    parts.push(`início ${digit > 0 ? digit * 10 + 1 : 1}`)
  }
  return parts.length > 0 ? `(${parts.join(' · ')})` : ''
}

/** Linha de definição de quantidade de um complemento, com acesso às regras. */
const ComplementQuantitySettings: FC<ComplementQuantitySettingsProps> = ({
  complement,
  parent,
  value,
  setValue,
  isLastComplement = false,
}) => {
  const { theme } = useTheme()
  const [modalRules, setModalRules] = useState(false)

  const {
    data: { complementDetails },
  } = useComplementsStore()

  const rulesSummary = useMemo(
    () =>
      buildRulesSummary(
        complementDetails.find((d) => d.complement === complement)
      ),
    [complementDetails, complement]
  )

  return (
    <>
      <div
        className="grid grid-cols-1 items-center gap-3 rounded-lg border p-3 md:grid-cols-12"
        style={{ borderColor: theme.border.secondary }}
      >
        <div className="flex items-center gap-3 md:col-span-6">
          <ComplementGlyph complement={complement} size={28} style={{ color: '#FF6500' }} />
          <div className="flex flex-col items-start">
            <span
              className="text-sm font-semibold uppercase"
              style={{ color: theme.text.primary }}
            >
              {complement}
            </span>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {!parent
                ? 'Quantos existem no total?'
                : `Quantos existem em cada ${parent.toLowerCase()}?`}
            </span>
            {rulesSummary && (
              <span className="text-xs font-medium" style={{ color: '#FF6500' }}>
                {rulesSummary}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 md:col-span-3 md:justify-end">
          <span className="text-2xl font-bold" style={{ color: '#FF6500' }}>
            {value}
          </span>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {value === 1
              ? complement.toLowerCase()
              : `${complement.toLowerCase()}s`}
          </span>
        </div>

        <div className="md:col-span-3 md:text-right">
          <Button
            label="Regras"
            variant="outline"
            size="sm"
            onClick={() => setModalRules(true)}
          />
        </div>
      </div>

      <DialogComplementRules
        complement={complement}
        parent={parent}
        isLastComplement={isLastComplement}
        open={modalRules}
        onClose={() => setModalRules(false)}
        value={value}
        setValue={setValue}
      />
    </>
  )
}

export { ComplementQuantitySettings }
