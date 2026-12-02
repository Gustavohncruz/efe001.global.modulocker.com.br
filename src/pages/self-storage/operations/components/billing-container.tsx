import { type FC, useEffect, useMemo, useRef, useState } from 'react'
import { useAutoAnimate } from '@formkit/auto-animate/react'
import {
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconPencil,
  IconReceiptTax,
  IconTimeDuration10,
  IconTrash
} from '@tabler/icons-react'
import { Label } from '@/components/form'
import { Tooltip } from '@/components/common'
import { useTheme, type Theme } from '@/theme'
import { usePeriodUnit } from '../services'
import type { BillingTax, DataBillingPeriods, PeriodItem } from '../types'
import {
  buildExtraTaxUnitPatch,
  buildPeriodOptions,
  buildPeriodTimePatch,
  buildPeriodUnitPatch,
  buildPricePatch,
  canAddRowToBox,
  centsToInputValue,
  derivePeriodUnitState,
  findAddedBox,
  findExtraTaxByBox,
  formatBillingPeriodLabel,
  formatBoxTotal,
  formatCurrency,
  getActiveBoxNumbers,
  getCollectionPeriodUnits,
  groupByBoxSize,
  isSinglePriceRow,
  validateBillingRow
} from '../transformers'

interface BillingContainerProps {
  data?: DataBillingPeriods[]
  hasLimitTime: boolean
  forceShowErrors?: boolean
  onChangeRow: (uid: string, patch: Partial<DataBillingPeriods>) => void
  onRemoveRow: (uid: string) => void
  onAddRow: (box: number) => void
  showExtraTax?: boolean
  extraTax?: BillingTax[]
  onExtraTaxChange?: (box: number, patch: Partial<BillingTax>) => void
}

const BillingContainer: FC<BillingContainerProps> = ({
  data = [],
  hasLimitTime,
  forceShowErrors = false,
  onChangeRow,
  onRemoveRow,
  onAddRow,
  showExtraTax = false,
  extraTax = [],
  onExtraTaxChange
}) => {
  const { theme } = useTheme()
  const { periodUnits } = usePeriodUnit()

  const [listRef] = useAutoAnimate()

  const boxRefs = useRef(new Map<number, HTMLDivElement | null>())
  const prevBoxNums = useRef<number[] | null>(null)

  const boxBySize = useMemo(() => groupByBoxSize(data), [data])

  const boxNums = getActiveBoxNumbers(boxBySize)
  const boxNumsKey = boxNums.join(',')

  // Rola até um box recém-incluído (ignora a montagem inicial).
  useEffect(() => {
    const prev = prevBoxNums.current
    if (prev) {
      const added = findAddedBox(prev, boxNums)
      if (added != null) {
        requestAnimationFrame(() =>
          boxRefs.current
            .get(added)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        )
      }
    }
    prevBoxNums.current = boxNums
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boxNumsKey])

  const periodOptions = useMemo(
    () =>
      buildPeriodOptions(
        periodUnits ?? [],
        derivePeriodUnitState(data),
        hasLimitTime
      ),
    [periodUnits, data, hasLimitTime]
  )

  return (
    <div ref={listRef} className="flex flex-col gap-3 mt-4 w-full">
      {boxBySize.map(({ boxNum, label, items }) => {
        if (!items.length) return null
        return (
          <BoxCard
            key={boxNum}
            boxNum={boxNum}
            cardRef={(el) => boxRefs.current.set(boxNum, el)}
            label={label}
            items={items}
            allRows={data}
            periodOptions={periodOptions}
            periodUnits={periodUnits ?? []}
            forceShowErrors={forceShowErrors}
            onChangeRow={onChangeRow}
            onRemoveRow={onRemoveRow}
            onAddRow={onAddRow}
            showExtraTax={showExtraTax}
            extra={findExtraTaxByBox(extraTax, boxNum)}
            onExtraTaxChange={onExtraTaxChange}
            theme={theme}
          />
        )
      })}
    </div>
  )
}

const BoxCard: FC<{
  boxNum: number
  cardRef: (el: HTMLDivElement | null) => void
  label: string
  items: DataBillingPeriods[]
  allRows: DataBillingPeriods[]
  periodOptions: { value: string; label: string }[]
  periodUnits: PeriodItem[]
  forceShowErrors: boolean
  onChangeRow: (uid: string, patch: Partial<DataBillingPeriods>) => void
  onRemoveRow: (uid: string) => void
  onAddRow: (box: number) => void
  showExtraTax: boolean
  extra?: BillingTax
  onExtraTaxChange?: (box: number, patch: Partial<BillingTax>) => void
  theme: Theme
}> = ({
  boxNum,
  cardRef,
  label,
  items,
  allRows,
  periodOptions,
  periodUnits,
  forceShowErrors,
  onChangeRow,
  onRemoveRow,
  onAddRow,
  showExtraTax,
  extra,
  onExtraTaxChange,
  theme
}) => {
  const [isOpen, setIsOpen] = useState(true)
  const [rowsRef] = useAutoAnimate()

  return (
    <div
      ref={cardRef}
      className="rounded-lg border overflow-hidden"
      style={{ borderColor: theme.border.secondary }}
    >
      <div
        className="flex items-center justify-between px-4 py-3 gap-3"
        style={{ backgroundColor: theme.background.secondary }}
      >
        <button
          type="button"
          className="flex items-center gap-3 cursor-pointer flex-1 text-left"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span
            className="text-2xl font-bold"
            style={{ color: theme.text.primary }}
          >
            {label}
          </span>
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            {formatBoxTotal(items)}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <Tooltip text="Incluir período" direction="left">
            <button
              type="button"
              disabled={!canAddRowToBox(allRows, boxNum)}
              onClick={() => {
                setIsOpen(true)
                onAddRow(boxNum)
              }}
              className="p-1 rounded transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                color: theme.white,
                backgroundColor: theme.decoration.main
              }}
            >
              <IconTimeDuration10 size={16} />
            </button>
          </Tooltip>
          <button
            type="button"
            className="cursor-pointer"
            onClick={() => setIsOpen((prev) => !prev)}
          >
            {isOpen ? (
              <IconChevronUp size={18} style={{ color: theme.text.opacity }} />
            ) : (
              <IconChevronDown
                size={18}
                style={{ color: theme.text.opacity }}
              />
            )}
          </button>
        </div>
      </div>

      <div
        className="grid transition-[grid-template-rows] duration-300 ease-in-out"
        style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden min-h-0">
          <div ref={rowsRef}>
            {items.map((row) => (
              <BillingRow
                key={row.uid}
                row={row}
                allRows={allRows}
                periodOptions={periodOptions}
                periodUnits={periodUnits}
                forceShowError={forceShowErrors}
                onChange={onChangeRow}
                onRemove={onRemoveRow}
                theme={theme}
              />
            ))}

            {showExtraTax && extra && (
              <ExtraTaxFooter
                extra={extra}
                periodUnits={periodUnits}
                onChange={(patch) => onExtraTaxChange?.(boxNum, patch)}
                theme={theme}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const fieldLabelClass = 'block text-[11px] mb-1 font-medium'

const BillingRow: FC<{
  row: DataBillingPeriods
  allRows: DataBillingPeriods[]
  periodOptions: { value: string; label: string }[]
  periodUnits: PeriodItem[]
  forceShowError: boolean
  onChange: (uid: string, patch: Partial<DataBillingPeriods>) => void
  onRemove: (uid: string) => void
  theme: Theme
}> = ({
  row,
  allRows,
  periodOptions,
  periodUnits,
  forceShowError,
  onChange,
  onRemove,
  theme
}) => {
  const uid = row.uid as string
  const single = isSinglePriceRow(row)
  const error = validateBillingRow(row, allRows)

  const [touched, setTouched] = useState(false)
  const [editing, setEditing] = useState(() => !row.periodUnitId)

  const showError = (touched || forceShowError) && !!error

  const inputStyle = {
    borderColor: showError ? '#ef4444' : theme.border.secondary,
    color: theme.text.primary,
    backgroundColor: 'transparent'
  }
  const inputClass = 'w-full border rounded px-2 py-1 text-sm'

  const handleConfirm = () => {
    if (error) {
      setTouched(true)
      return
    }
    setEditing(false)
  }

  return (
    <div
      className="px-4 py-2"
      style={{ borderTopWidth: 1, borderTopColor: theme.border.secondary }}
    >
      <div
        className="flex items-end gap-2"
        onKeyDown={
          editing
            ? (e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleConfirm()
                }
              }
            : undefined
        }
      >
        {editing ? (
          <>
            <div className="flex-1">
              <Label
                label="Período"
                className={fieldLabelClass}
                style={{ color: theme.text.secondary }}
              />
              <select
                value={row.periodUnitId ?? ''}
                onBlur={() => setTouched(true)}
                onChange={(e) =>
                  onChange(
                    uid,
                    buildPeriodUnitPatch(periodUnits, e.target.value)
                  )
                }
                className={inputClass}
                style={{
                  ...inputStyle,
                  backgroundColor: theme.background.secondary
                }}
              >
                <option value="">Selecionar...</option>
                {periodOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {!single && (
              <div className="w-20 shrink-0">
                <Label
                  label="Qtd."
                  className={fieldLabelClass}
                  style={{ color: theme.text.secondary }}
                />
                <input
                  type="number"
                  min={1}
                  value={row.periodTime ?? 0}
                  onBlur={() => setTouched(true)}
                  onChange={(e) =>
                    onChange(uid, buildPeriodTimePatch(e.target.value))
                  }
                  className={`${inputClass} text-right`}
                  style={inputStyle}
                />
              </div>
            )}

            <div className="flex-1">
              <Label
                label="Preço (R$)"
                className={fieldLabelClass}
                style={{ color: theme.text.secondary }}
              />
              <input
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={centsToInputValue(row.price)}
                onBlur={() => setTouched(true)}
                onChange={(e) => onChange(uid, buildPricePatch(e.target.value))}
                className={`${inputClass} text-right`}
                style={inputStyle}
              />
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-between gap-4 min-w-0">
            <ViewField
              label="Período"
              value={formatBillingPeriodLabel(row)}
              theme={theme}
            />
            <ViewField
              label="Preço"
              value={formatCurrency(row.price)}
              theme={theme}
            />
          </div>
        )}

        <div className="flex items-center gap-1 mb-0.5 shrink-0">
          {editing ? (
            <Tooltip text="Concluir">
              <button
                type="button"
                onClick={handleConfirm}
                className="p-1 rounded text-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 transition-colors cursor-pointer"
              >
                <IconCheck size={16} />
              </button>
            </Tooltip>
          ) : (
            <Tooltip text="Editar">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="p-1 rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <IconPencil size={16} />
              </button>
            </Tooltip>
          )}
          <Tooltip text="Excluir">
            <button
              type="button"
              onClick={() => onRemove(uid)}
              className="p-1 rounded text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
            >
              <IconTrash size={16} />
            </button>
          </Tooltip>
        </div>
      </div>

      {showError && <div className="text-xs text-red-500 mt-1">{error}</div>}
    </div>
  )
}

const ViewField: FC<{ label: string; value: string; theme: Theme }> = ({
  label,
  value,
  theme
}) => (
  <div className="flex flex-col min-w-0">
    <span className={fieldLabelClass} style={{ color: theme.text.secondary }}>
      {label}
    </span>
    <span
      className="text-sm truncate"
      style={{ color: theme.text.primary }}
      title={value}
    >
      {value}
    </span>
  </div>
)

const ExtraTaxFooter: FC<{
  extra: BillingTax
  periodUnits: PeriodItem[]
  onChange: (patch: Partial<BillingTax>) => void
  theme: Theme
}> = ({ extra, periodUnits, onChange, theme }) => {
  const availableUnits = getCollectionPeriodUnits(periodUnits)
  const inputStyle = {
    borderColor: theme.border.secondary,
    color: theme.text.primary,
    backgroundColor: 'transparent'
  }

  return (
    <div
      className="px-4 py-3 flex flex-col gap-2"
      style={{
        borderTopWidth: 1,
        borderTopColor: theme.border.secondary,
        backgroundColor: theme.border.secondary + '20'
      }}
    >
      <div
        className="flex items-center gap-1.5 text-xs font-semibold uppercase"
        style={{ color: theme.text.opacity }}
      >
        <IconReceiptTax size={14} />
        Tarifa adicional
      </div>
      <div className="grid grid-cols-12 gap-2 items-end">
        <div className="col-span-12 sm:col-span-5 flex flex-col gap-1">
          <Label
            label="Tarifa (R$)"
            className="mb-0 text-xs font-normal"
            style={{ color: theme.text.secondary }}
          />
          <input
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={centsToInputValue(extra.price)}
            onChange={(e) => onChange(buildPricePatch(e.target.value))}
            className="border rounded px-2 py-1 text-sm"
            style={inputStyle}
          />
        </div>
        <div className="col-span-5 sm:col-span-3 flex flex-col gap-1">
          <Label
            label="A cada"
            className="mb-0 text-xs font-normal"
            style={{ color: theme.text.secondary }}
          />
          <input
            type="number"
            min={0}
            value={extra.periodTime ?? 0}
            onChange={(e) => onChange(buildPeriodTimePatch(e.target.value))}
            className="border rounded px-2 py-1 text-sm"
            style={inputStyle}
          />
        </div>
        <div className="col-span-7 sm:col-span-4 flex flex-col gap-1">
          <Label
            label="Período de coleta"
            className="mb-0 text-xs font-normal"
            style={{ color: theme.text.secondary }}
          />
          <select
            value={extra.periodUnitId ?? ''}
            onChange={(e) =>
              onChange(buildExtraTaxUnitPatch(availableUnits, e.target.value))
            }
            className="border rounded px-2 py-1 text-sm"
            style={{
              ...inputStyle,
              backgroundColor: theme.background.secondary
            }}
          >
            <option value="">Selecionar...</option>
            {availableUnits.map((p) => (
              <option key={p.id} value={p.id}>
                {p.unit}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}

export { BillingContainer }
