import { useEffect, useMemo } from 'react'
import { Input, Select } from '@/components/form'
import type { ICondominiumUnitResponse, IResidentUnit } from '../../types'
import { useGetUnitKindsService, useGetUnitValuesService } from '../services'

interface UnitFieldsTypedLeafProps {
  condoId: string
  value: IResidentUnit[]
  onChange: (units: IResidentUnit[]) => void
  onCompleteChange?: (complete: boolean) => void
  error?: boolean
  helperText?: string | false
  disabled?: boolean
}

/**
 * Os níveis de complemento do condomínio para o cadastro pelo operador: os
 * níveis acima vêm de lista, porque precisam existir, e o último é digitado.
 *
 * O último nível é a unidade em si — a casa, o apartamento — e é justamente o
 * que ainda pode não estar cadastrado quando o operador inclui alguém. O back
 * cria o valor que faltar, então digitar aqui é o que permite cadastrar numa
 * unidade nova sem passar por outra tela.
 */
const UnitFieldsTypedLeaf = ({
  condoId,
  value,
  onChange,
  onCompleteChange,
  error,
  helperText,
  disabled = false
}: UnitFieldsTypedLeafProps) => {
  const { unitKinds, loadingUnitKinds } = useGetUnitKindsService(condoId)
  const { unitValues, loadingUnitValues } = useGetUnitValuesService(condoId)

  const loading = loadingUnitKinds || loadingUnitValues

  const valueByKindId = useMemo(
    () => new Map(value.map((unit) => [unit.kindId, unit.value])),
    [value]
  )

  // Opções de cada nível acima do último: os filhos do que foi escolhido no
  // nível anterior. Sem escolha no anterior, o nível seguinte fica vazio.
  const ancestorOptions = useMemo(() => {
    const result: { kindId: string; label: string; items: string[] }[] = []
    let nodes: ICondominiumUnitResponse[] | undefined = unitValues

    for (const kind of unitKinds.slice(0, -1)) {
      result.push({
        kindId: kind.id,
        label: kind.value,
        items: (nodes ?? []).map((node) => node.value)
      })

      const selected = valueByKindId.get(kind.id)
      if (!selected) break
      nodes = nodes?.find((node) => node.value === selected)?.items
    }

    return result
  }, [unitKinds, unitValues, valueByKindId])

  const leafKind = unitKinds[unitKinds.length - 1]

  // Trocar um nível invalida os que vêm depois: eles dependiam do valor antigo.
  const handleAncestor = (index: number, selected: string) => {
    const ancestors = ancestorOptions.slice(0, index).map((level) => ({
      kindId: level.kindId,
      value: valueByKindId.get(level.kindId) ?? ''
    }))
    onChange(
      selected
        ? [
            ...ancestors,
            { kindId: ancestorOptions[index].kindId, value: selected }
          ]
        : ancestors
    )
  }

  const handleLeaf = (typed: string) => {
    if (!leafKind) return
    const ancestors = ancestorOptions.map((level) => ({
      kindId: level.kindId,
      value: valueByKindId.get(level.kindId) ?? ''
    }))
    onChange(
      typed
        ? [...ancestors, { kindId: leafKind.id, value: typed.toUpperCase() }]
        : ancestors
    )
  }

  // O último nível só faz sentido depois que os de cima estão escolhidos: sem
  // eles não há a que pendurar a unidade digitada.
  const ancestorsComplete = ancestorOptions.every((level) =>
    valueByKindId.get(level.kindId)
  )

  const isComplete =
    unitKinds.length > 0 &&
    unitKinds.every((kind) => valueByKindId.get(kind.id)?.trim())

  useEffect(() => {
    onCompleteChange?.(isComplete)
  }, [isComplete, onCompleteChange])

  return (
    <div className="flex flex-col gap-1">
      <div className="grid grid-cols-12 gap-3">
        {ancestorOptions.map((level, index) => (
          <div className="col-span-12 md:col-span-6" key={level.kindId}>
            <Select
              searchable
              label={level.label}
              value={valueByKindId.get(level.kindId) ?? ''}
              options={[
                ...(valueByKindId.get(level.kindId)
                  ? [{ label: 'Limpar', value: '' }]
                  : []),
                ...level.items.map((item) => ({
                  label: `${level.label} ${item}`.trim(),
                  value: item
                }))
              ]}
              loading={loading}
              onChange={(next) => handleAncestor(index, next)}
              disabled={disabled}
              required
            />
          </div>
        ))}

        {leafKind && (
          <div className="col-span-12 md:col-span-6">
            <Input
              name="leafUnit"
              label={leafKind.value}
              value={valueByKindId.get(leafKind.id) ?? ''}
              onChange={(event) => handleLeaf(event.target.value)}
              disabled={disabled || !ancestorsComplete}
              required
            />
          </div>
        )}
      </div>
      {error && helperText && (
        <span className="text-xs text-red-500">{helperText}</span>
      )}
    </div>
  )
}

export { UnitFieldsTypedLeaf }
