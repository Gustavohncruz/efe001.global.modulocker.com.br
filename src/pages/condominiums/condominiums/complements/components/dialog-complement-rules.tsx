import { useEffect, useMemo, useState, type FC } from 'react'
import { IconMinus, IconPlus } from '@tabler/icons-react'
import { ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { Label } from '@/components/form/label'
import { useTheme } from '@/theme'
import type { IComplementDetails } from '../../../types'
import { useComplementsStore } from '../store'

interface DialogComplementRulesProps {
  complement: string
  parent?: string
  isLastComplement: boolean
  open: boolean
  onClose: () => void
  value: number
  setValue: (complement: string, value: number) => void
}

type IdentifyType = 'numeric' | 'alphabetic' | 'custom'

const identifyOptions = [
  { label: 'Numérico (1, 2, 3...)', value: 'numeric' },
  { label: 'Alfabético (A, B, C...)', value: 'alphabetic' },
  { label: 'Personalizado', value: 'custom' },
]

const incrementOptions = [
  { label: 'Sequencial (1, 2, 3, 4...)', value: 'sequential' },
  { label: 'Por andar (101, 102, 201, 202...)', value: 'floor_based' },
]

const RadioGroup = ({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: string }[]
  value: string
  onChange: (value: string) => void
}) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col gap-2">
      {options.map((option) => {
        const isSelected = value === option.value
        return (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-3"
          >
            <input
              type="radio"
              value={option.value}
              checked={isSelected}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                isSelected ? 'border-[#FF6500] bg-[#FF6500]' : 'border-slate-300 bg-white'
              }`}
            >
              {isSelected && (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              )}
            </span>
            <span className="text-sm" style={{ color: theme.text.primary }}>
              {option.label}
            </span>
          </label>
        )
      })}
    </div>
  )
}

const DialogComplementRules: FC<DialogComplementRulesProps> = ({
  complement,
  parent,
  isLastComplement,
  open,
  onClose,
  value,
  setValue,
}) => {
  const { theme } = useTheme()

  const {
    data: { complementDetails, setComplementDetails },
  } = useComplementsStore()

  const existing = complementDetails.find((d) => d.complement === complement)

  const [quantity, setQuantity] = useState<number>(value)
  const [identifyType, setIdentifyType] = useState<IdentifyType>(
    existing?.identifyType ?? 'numeric'
  )
  const [customNames, setCustomNames] = useState<string>(
    existing?.name?.join(', ') ?? ''
  )
  const [initialFormat, setInitialFormat] = useState<string>(
    existing?.initialFormat ?? 'sequential'
  )
  const [apartmentsPerFloor, setApartmentsPerFloor] = useState<string>(
    existing?.apartmentsPerFloor ?? ''
  )
  const [apartmentsDigit, setApartmentsDigit] = useState<string>(
    existing?.apartmentsDigit ?? ''
  )

  useEffect(() => {
    if (open) {
      setQuantity(value)
      if (existing) {
        setIdentifyType(existing.identifyType ?? 'numeric')
        setCustomNames(existing.name?.join(', ') ?? '')
        setInitialFormat(existing.initialFormat ?? 'sequential')
        setApartmentsPerFloor(existing.apartmentsPerFloor ?? '')
        setApartmentsDigit(existing.apartmentsDigit ?? '')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, value])

  const isCustom = identifyType === 'custom'

  const customNamesList = useMemo(
    () =>
      customNames
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean),
    [customNames]
  )

  // No modo personalizado, a quantidade de itens é definida pela
  // quantidade de nomes informados.
  const effectiveQuantity = isCustom ? customNamesList.length : quantity

  const getPreview = () => {
    if (identifyType === 'alphabetic') return 'A, B, C, D...'
    if (identifyType === 'custom') {
      const names = customNames
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean)
      return names.length > 0 ? names.join(', ') : 'Nenhum nome definido'
    }
    if (!isLastComplement) return '1, 2, 3, 4...'

    if (initialFormat === 'floor_based') {
      const perFloor = Number(apartmentsPerFloor) || 2
      const digit = Number(apartmentsDigit) || 1
      const multiplier = digit * 10
      const examples: string[] = []
      for (let floor = 1; floor <= 2; floor++) {
        for (let unit = 1; unit <= Math.min(perFloor, 3); unit++) {
          examples.push(String(floor * multiplier + unit))
        }
        if (perFloor > 3) examples.push('...')
      }
      return examples.join(', ') + ', ...'
    }
    return '1, 2, 3, 4...'
  }

  const handleSubmit = () => {
    setValue(complement, effectiveQuantity)
    const detail: IComplementDetails = {
      complement,
      quantity: effectiveQuantity,
      identifyType,
      ...(isCustom && { name: customNamesList }),
      ...(isLastComplement && {
        initialFormat,
        apartmentsPerFloor,
        apartmentsDigit,
      }),
    }
    setComplementDetails(detail)
    onClose()
  }

  return (
    <ModalContainer
      title={`Regras: ${complement}`}
      open={open}
      size="lg"
      onClose={onClose}
      onConfirm={handleSubmit}
      confirmText="Salvar"
    >
      <div className="flex flex-col gap-6">
        <div>
          <Label label="Quantidade" />
          <p className="mb-2 text-sm" style={{ color: theme.text.opacity }}>
            {!parent
              ? `Quantos ${complement.toLowerCase()}s existem no total?`
              : `Quantos ${complement.toLowerCase()}s existem em cada ${parent.toLowerCase()}?`}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isCustom}
              onClick={() => quantity > 0 && setQuantity(quantity - 1)}
              className="flex h-10 w-16 items-center justify-center rounded-md bg-[#FF6500] text-white transition-colors hover:bg-[#D15400] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconMinus size={18} />
            </button>
            <input
              type="number"
              value={effectiveQuantity}
              readOnly={isCustom}
              onChange={(e) => setQuantity(Number(e.target.value) || 0)}
              className="h-10 w-24 rounded-md border border-slate-300 px-3 text-center text-sm outline-none read-only:bg-black/5 focus:border-[#FF6500]"
              style={{ color: theme.text.primary }}
            />
            <button
              type="button"
              disabled={isCustom}
              onClick={() => quantity < 999 && setQuantity(quantity + 1)}
              className="flex h-10 w-16 items-center justify-center rounded-md bg-[#FF6500] text-white transition-colors hover:bg-[#D15400] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconPlus size={18} />
            </button>
          </div>
          {isCustom && (
            <p className="mt-2 text-xs" style={{ color: theme.text.opacity }}>
              A quantidade é definida pela quantidade de nomes personalizados.
            </p>
          )}
        </div>

        <hr style={{ borderColor: theme.border.secondary }} />

        <div>
          <Label label="Tipo de Identificação" />
          <p className="mb-2 text-sm" style={{ color: theme.text.opacity }}>
            Como cada {complement.toLowerCase()} será identificado?
          </p>
          <RadioGroup
            options={identifyOptions}
            value={identifyType}
            onChange={(v) => setIdentifyType(v as IdentifyType)}
          />
        </div>

        {identifyType === 'custom' && (
          <div>
            <Input
              name="customNames"
              label="Nomes personalizados"
              placeholder="Ex: Sol, Lua, Estrela (separados por vírgula)"
              value={customNames}
              onChange={(e) => setCustomNames(e.target.value)}
              maxLength={500}
            />
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              Separe os nomes por vírgula
            </span>
          </div>
        )}

        {isLastComplement && identifyType === 'numeric' && (
          <>
            <div className="border-t pt-4" style={{ borderColor: theme.border.secondary }}>
              <Label label="Configuração de Numeração" />
              <p className="mb-2 text-sm" style={{ color: theme.text.opacity }}>
                Como os {complement.toLowerCase()}s serão numerados?
              </p>
              <RadioGroup
                options={incrementOptions}
                value={initialFormat}
                onChange={setInitialFormat}
              />
            </div>

            {initialFormat === 'floor_based' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  name="apartmentsPerFloor"
                  label={`${complement}s por andar`}
                  placeholder="Ex: 4"
                  type="number"
                  value={apartmentsPerFloor}
                  onChange={(e) => setApartmentsPerFloor(e.target.value)}
                  maxLength={3}
                />
                <div>
                  <Input
                    name="apartmentsDigit"
                    label="Incremento"
                    placeholder="Ex: 1, 10, 100, etc."
                    type="number"
                    value={apartmentsDigit}
                    onChange={(e) => setApartmentsDigit(e.target.value)}
                    maxLength={4}
                  />
                  <span className="text-xs" style={{ color: theme.text.opacity }}>
                    1 → 11, 12, 21, 22... | 10 → 101, 102, 201, 202...
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        <div
          className="rounded-md border border-dashed p-3"
          style={{
            borderColor: theme.border.secondary,
            backgroundColor: theme.background.primary,
          }}
        >
          <p
            className="mb-1 text-xs font-semibold"
            style={{ color: theme.text.opacity }}
          >
            Pré-visualização
          </p>
          <p className="text-sm font-medium" style={{ color: theme.text.primary }}>
            {getPreview()}
          </p>
        </div>
      </div>
    </ModalContainer>
  )
}

export { DialogComplementRules }
