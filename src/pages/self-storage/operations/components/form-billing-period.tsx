import { type FC, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { IconBox, IconCheck } from '@tabler/icons-react'
import { FormTitle } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import { usePeriodUnit } from '../services'
import type { BillingTax, DataBillingPeriods } from '../types'
import { BOX_SIZE_OPTIONS } from '../types'
import {
  canAddRowToBox,
  hydrateBillingPeriodIds,
  hasIncompleteExtraTax,
  hasInvalidBillingRows,
  isSinglePriceBilling,
  makeEmptyBillingRow,
  normalizeBox,
  reconcileExtraTaxRows,
  updateExtraTaxRow
} from '../transformers'
import { BillingContainer } from './billing-container'

interface FormBillingPeriodProps {
  loading?: boolean
  hasLimitTime: boolean
  dataBillingPeriod: DataBillingPeriods[]
  setDataBillingPeriod: (data: DataBillingPeriods[]) => void
  billingTax: BillingTax[]
  setBillingTax: (data: BillingTax[]) => void
  formSubmit: () => void
  onBack: () => void
  onCancel: () => void
  confirmLabel?: string
}

const FormBillingPeriod: FC<FormBillingPeriodProps> = ({
  loading = false,
  hasLimitTime,
  dataBillingPeriod,
  setDataBillingPeriod,
  billingTax,
  setBillingTax,
  formSubmit,
  onBack,
  onCancel,
  confirmLabel = 'Salvar'
}) => {
  const { theme } = useTheme()
  const { periodUnits, loadingPeriodUnit } = usePeriodUnit()
  const [forceShowErrors, setForceShowErrors] = useState(false)

  const singlePrice = isSinglePriceBilling(dataBillingPeriod)
  const addedBoxes = new Set(dataBillingPeriod.map((r) => normalizeBox(r.box)))

  // Linhas vindas da API trazem o nome do período, mas não o id; preenche o
  // `periodUnitId` assim que as unidades carregam (necessário p/ select/validação).
  useEffect(() => {
    if (!periodUnits?.length) return
    const hydrated = hydrateBillingPeriodIds(dataBillingPeriod, periodUnits)
    const changed = hydrated.some(
      (row, i) => row.periodUnitId !== dataBillingPeriod[i]?.periodUnitId
    )
    if (changed) setDataBillingPeriod(hydrated)
  }, [periodUnits, dataBillingPeriod, setDataBillingPeriod])

  const addRow = (box: number) => {
    if (!canAddRowToBox(dataBillingPeriod, box)) return
    const next = [...dataBillingPeriod, makeEmptyBillingRow(box)]
    setDataBillingPeriod(next)
    setBillingTax(reconcileExtraTaxRows(billingTax, next, periodUnits ?? []))
  }

  const changeRow = (uid: string, patch: Partial<DataBillingPeriods>) => {
    setDataBillingPeriod(
      dataBillingPeriod.map((r) => (r.uid === uid ? { ...r, ...patch } : r))
    )
  }

  const removeRow = (uid: string) => {
    const next = dataBillingPeriod.filter((r) => r.uid !== uid)
    setDataBillingPeriod(next)
    setBillingTax(reconcileExtraTaxRows(billingTax, next, periodUnits ?? []))
  }

  const handleExtraTaxChange = (box: number, patch: Partial<BillingTax>) => {
    setBillingTax(updateExtraTaxRow(billingTax, box, patch))
  }

  const handleSubmit = () => {
    if (!dataBillingPeriod.length) {
      toast.error('É obrigatório criar, ao menos, uma operação')
      return
    }

    if (hasInvalidBillingRows(dataBillingPeriod)) {
      setForceShowErrors(true)
      toast.error('Revise os períodos de cobrança destacados')
      return
    }

    if (!singlePrice && hasIncompleteExtraTax(dataBillingPeriod, billingTax)) {
      toast.error(
        'É obrigatório o preenchimento do valor e do tempo de cobrança para cada tarifa adicional'
      )
      return
    }

    formSubmit()
  }

  const isLoading = loading || loadingPeriodUnit

  return (
    <FormWrapper
      initialValues={{}}
      onSubmit={handleSubmit}
      onBack={onBack}
      onCancel={onCancel}
      confirmLabel={confirmLabel}
      loading={isLoading}
    >
      <div className="flex flex-col gap-4">
        <FormTitle title="Adicionar Box" icon={<IconBox size={20} />} />
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {BOX_SIZE_OPTIONS.map((opt) => {
            const boxNum = Number(opt.value)
            const added = addedBoxes.has(boxNum)
            return (
              <button
                key={opt.value}
                type="button"
                disabled={added}
                onClick={() => addRow(boxNum)}
                className={`rounded-lg border-2 py-3 flex flex-col items-center gap-1 transition-colors ${
                  added
                    ? 'cursor-default'
                    : 'cursor-pointer hover:border-[#FF6500]'
                }`}
                style={{
                  borderColor: added
                    ? theme.decoration.main
                    : theme.border.secondary,
                  backgroundColor: added
                    ? theme.decoration.opacity
                    : 'transparent',
                  color: theme.text.primary
                }}
              >
                <span className="text-lg sm:text-xl font-bold">
                  {opt.label}
                </span>
                {added ? (
                  <span
                    className="text-[11px] flex items-center gap-0.5"
                    style={{ color: theme.text.secondary }}
                  >
                    <IconCheck size={12} /> Adicionado
                  </span>
                ) : (
                  <span
                    className="text-[11px]"
                    style={{ color: theme.text.opacity }}
                  >
                    Adicionar
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {dataBillingPeriod.length > 0 && (
        <BillingContainer
          data={dataBillingPeriod}
          hasLimitTime={hasLimitTime}
          forceShowErrors={forceShowErrors}
          onChangeRow={changeRow}
          onRemoveRow={removeRow}
          onAddRow={addRow}
          showExtraTax={!singlePrice}
          extraTax={billingTax}
          onExtraTaxChange={handleExtraTaxChange}
        />
      )}
    </FormWrapper>
  )
}

export { FormBillingPeriod }
