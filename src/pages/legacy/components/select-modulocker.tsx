import { useEffect, useMemo, useRef } from 'react'
import { IconBox } from '@tabler/icons-react'
import { SelectSheet, type SelectSheetOption } from '@/components/common'
import { useServicesGetModulockerList } from '../control-panel/services'
import type { ILegacyModulockerResponse } from '../types'

interface SelectModulockerProps {
  modulocker: string | undefined
  /**
   * O valor selecionado é apenas o serialNumber. O mlId do modulocker
   * correspondente vai no segundo parâmetro, para quem precisar dele.
   */
  setModulocker: (serialNumber: string, mlId?: string) => void
}

const SelectModulocker = ({
  modulocker = '',
  setModulocker,
}: SelectModulockerProps) => {
  const { modulockerList, loadingModulockerList } = useServicesGetModulockerList()

  const options = useMemo<SelectSheetOption[]>(
    () =>
      (modulockerList || []).map((ml: ILegacyModulockerResponse) => ({
        value: ml.serialNumber,
        title: ml.description || ml.serialNumber,
        subtitle: `ID ${ml.mlId}`,
        meta: ml.serialNumber,
      })),
    [modulockerList],
  )

  const findMlId = (serialNumber: string) =>
    (modulockerList || []).find(
      (ml: ILegacyModulockerResponse) => ml.serialNumber === serialNumber,
    )?.mlId

  const selectedModulocker = useMemo(
    () =>
      modulocker && options.some((option) => option.value === modulocker)
        ? modulocker
        : '',
    [modulocker, options],
  )

  // Quando o serialNumber vem de fora (ex.: da rota), resolve o mlId assim que
  // a lista carregar para que o consumidor não fique sem essa informação.
  const resolvedFor = useRef<string | null>(null)
  useEffect(() => {
    if (!selectedModulocker || resolvedFor.current === selectedModulocker)
      return
    resolvedFor.current = selectedModulocker
    setModulocker(selectedModulocker, findMlId(selectedModulocker))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedModulocker, modulockerList])

  return (
    <SelectSheet
      value={selectedModulocker}
      options={options}
      onChange={(serialNumber) =>
        setModulocker(serialNumber, findMlId(serialNumber))
      }
      icon={<IconBox size={22} />}
      sheetTitle="Selecionar Modulocker"
      placeholder="Selecione um Modulocker"
      searchPlaceholder="Buscar por descrição, ID ou serial..."
      countLabel={(total) => `${total} modulockers disponíveis`}
      emptyText="Nenhum modulocker disponível"
      loading={loadingModulockerList}
    />
  )
}

export { SelectModulocker }
