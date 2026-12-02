import { useMemo, useState, type FC } from 'react'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type {
  ComplementValues,
  ICondominiumUnitResponse,
  ICondominiumUnitsPayload,
} from '../../../types'
import { useComplementsStore } from '../store'
import {
  buildUnitsPayload,
  filterTreeByExcludedIds,
} from '../transformers/units'
import { ComplementQuantitySettings } from './complement-quantity-settings'
import { ComplementsInfo } from './complements-info'
import { StructurePreview } from './structure-preview'

interface FormUnitsProps {
  list: ComplementValues[]
  setList: (list: ComplementValues[]) => void
  loading?: boolean
  tree?: ICondominiumUnitResponse[]
  onSubmit: (values: ICondominiumUnitsPayload[]) => void
  onUnchanged?: () => void
  onBack?: () => void
  onCancel?: () => void
}

/** Etapa 2: definição das quantidades e regras de cada complemento. */
const FormUnits: FC<FormUnitsProps> = ({
  list,
  setList,
  loading = false,
  tree,
  onSubmit,
  onUnchanged,
  onBack,
  onCancel,
}) => {
  const { theme } = useTheme()

  const {
    data: { complementDetails, complementTypes },
  } = useComplementsStore()

  const [changed, setChanged] = useState(false)
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set())
  const [editedValues, setEditedValues] = useState<Map<string, string>>(
    new Map()
  )

  const handleSubmit = () => {
    if (!changed && onUnchanged) {
      onUnchanged()
      return
    }

    if (tree?.length && (excludedIds.size > 0 || editedValues.size > 0)) {
      onSubmit(filterTreeByExcludedIds(tree, excludedIds, editedValues))
      return
    }
    onSubmit(buildUnitsPayload(list, complementDetails, complementTypes))
  }

  const handleDeleteUnit = (id: string) => {
    setChanged(true)
    setExcludedIds((prev) => new Set(prev).add(id))
    setEditedValues((prev) => {
      if (!prev.has(id)) return prev
      const next = new Map(prev)
      next.delete(id)
      return next
    })
  }

  const handleEditUnit = (id: string, value: string) => {
    setChanged(true)
    setEditedValues((prev) => new Map(prev).set(id, value))
  }

  const handleChangeQuantity = (complement: string, value: number) => {
    setChanged(true)
    setExcludedIds(new Set())
    setEditedValues(new Map())
    setList(
      list.map((item) =>
        item.complement === complement ? { ...item, quantity: value } : item
      )
    )
  }

  // O último complemento é opcional: pode ficar sem quantidade/regras.
  // Por isso ele é ignorado na validação (e não gera items no payload).
  const hasZeroQuantity = useMemo(
    () => list.slice(0, -1).some(({ quantity }) => !quantity || quantity <= 0),
    [list]
  )

  return (
    <FormWrapper
      initialValues={{}}
      onSubmit={handleSubmit}
      onBack={onBack}
      onCancel={onCancel}
      confirmDisabled={hasZeroQuantity}
      loading={loading}
    >
      <p className="text-sm" style={{ color: theme.text.opacity }}>
        Clique em "Regras" para definir os detalhes de cada complemento.
      </p>

      {list.map(({ complement, quantity }, idx) => (
        <ComplementQuantitySettings
          key={idx}
          parent={idx > 0 ? list[idx - 1].complement : undefined}
          complement={complement}
          value={quantity}
          setValue={handleChangeQuantity}
          isLastComplement={idx === list.length - 1}
        />
      ))}

      <div
        className="rounded-lg border p-4"
        style={{
          borderColor: '#FF6500',
          backgroundColor: theme.background.success,
        }}
      >
        <p
          className="mb-2 font-semibold"
          style={{ color: theme.text.primary }}
        >
          Resumo das Regras da Estrutura
        </p>
        <ComplementsInfo list={list} />
      </div>

      <StructurePreview
        list={list}
        tree={tree}
        excludedIds={excludedIds}
        editedValues={editedValues}
        onDeleteUnit={handleDeleteUnit}
        onEditUnit={handleEditUnit}
      />
    </FormWrapper>
  )
}

export { FormUnits }
