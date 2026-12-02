import { useMemo } from 'react'
import { IconBuildingWarehouse } from '@tabler/icons-react'
import { SelectSheet, type SelectSheetOption } from '@/components/common'
import type { IMlsw } from '../types'
import { useServicesMlswOptions } from '../modulockers/services'

interface SelectMlswProps {
  /** Número de série do equipamento selecionado. */
  serialNumber?: string
  onChange: (serialNumber: string, mlsw?: IMlsw) => void
}

/**
 * O seletor de Modulocker SW das telas de operação (painel, espelhamento).
 *
 * A lista vem da mesma busca da listagem, com o teto alto: são poucas dezenas
 * de equipamentos e a tela precisa de todos de uma vez para achar o serial que
 * veio pela rota.
 */
const SelectMlsw = ({ serialNumber = '', onChange }: SelectMlswProps) => {
  const { mlswData, loadingMlsw } = useServicesMlswOptions()

  const options = useMemo<SelectSheetOption[]>(
    () =>
      ((mlswData ?? []) as IMlsw[]).map((mlsw) => ({
        value: mlsw.serialNumber,
        title: mlsw.description?.toUpperCase() || mlsw.serialNumber,
        subtitle: mlsw.venue?.name,
        meta: mlsw.serialNumber,
        online: mlsw.presence?.online
      })),
    [mlswData]
  )

  return (
    <SelectSheet
      value={serialNumber}
      options={options}
      onChange={(value) =>
        onChange(
          value,
          ((mlswData ?? []) as IMlsw[]).find(
            (mlsw) => mlsw.serialNumber === value
          )
        )
      }
      icon={<IconBuildingWarehouse size={22} />}
      sheetTitle="Selecionar Modulocker SW"
      placeholder="Selecione o equipamento"
      searchPlaceholder="Buscar por descrição, local ou serial..."
      countLabel={(total) => `${total} equipamento(s) disponível(is)`}
      emptyText="Nenhum Modulocker SW cadastrado"
      loading={loadingMlsw}
    />
  )
}

export { SelectMlsw }
