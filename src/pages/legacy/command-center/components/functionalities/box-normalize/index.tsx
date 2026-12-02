import { useCallback, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { IconRefresh } from '@tabler/icons-react'
import { CustomTable, Modal, SelectionToolbar } from '@/components/common'
import type { IStatusHistory, StatusBridges } from '@/pages/legacy/types'
import { useTheme } from '@/theme'
import { useCommandCenter } from '../../../context/command-center-context'
import { useServicesCommandCenter } from '../../../services'
import { FuncContainerTitle } from '../../view-components'
import { customColumns, type BoxRow } from './custom-columns'

type NormalizeResult = {
  tag: number
  result: {
    local_state: number
    new_state: number
    result: string
    tag: number
  }
}

const BoxNormalizeViewer = ({ serialNumber }: { serialNumber: string }) => {
  const [selectedItems, setSelectedItems] = useState<number[]>([])
  const [modalOpen, setModalOpen] = useState(false)

  const { isMobile } = useTheme()
  const { data } = useCommandCenter()
  const boxNormalize = data.boxNormalize as IStatusHistory

  const { normalizeBox, postNormalizeBox, loadingNormalizeBox } =
    useServicesCommandCenter()

  const bridges = useMemo(() => boxNormalize?.results?.bridges, [boxNormalize])

  const normalizeListResponse: NormalizeResult[] = useMemo(
    () =>
      (normalizeBox as { payload?: { result?: NormalizeResult[] } })?.payload
        ?.result ?? [],
    [normalizeBox]
  )

  const successTags = useMemo(
    () =>
      normalizeListResponse
        .filter((row) => row?.result?.result === 'success')
        .map((row) => row.tag),
    [normalizeListResponse]
  )

  const boxesToNormalize: BoxRow[] = useMemo(
    () =>
      bridges
        ?.map(({ boxes }: StatusBridges, idx: number) =>
          boxes
            .filter(({ status }) => status === 6 || status === 8)
            .map(({ tag, height, status, opened }) => {
              const result =
                normalizeListResponse.find((row) => row?.tag === tag)?.result
                  ?.result ?? undefined
              return {
                result,
                bridge: idx + 1,
                tag,
                height,
                status,
                opened: opened ? 'ABERTA' : 'FECHADA'
              }
            })
        )
        .flat(1) ?? [],
    [bridges, normalizeListResponse]
  )

  const selectableBoxes = useMemo(
    () =>
      boxesToNormalize.filter(
        (box) => !successTags.includes(box.tag) && box.result !== 'success'
      ),
    [boxesToNormalize, successTags]
  )

  const handleSelectItem = (tag: number) => {
    setSelectedItems((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const handleSelectAll = () => {
    const selectableTags = selectableBoxes.map((box) => box.tag)
    setSelectedItems((prev) =>
      prev.length === selectableTags.length ? [] : selectableTags
    )
  }

  const handleConfirmNormalize = useCallback(() => {
    if (!selectedItems.length) return
    setModalOpen(false)
    toast.promise(postNormalizeBox({ serialNumber, boxes: selectedItems }), {
      loading: 'Enviando...',
      success: 'Normalização enviada com sucesso!',
      error: 'Erro ao normalizar.'
    })
  }, [selectedItems, serialNumber, postNormalizeBox])

  const columns = customColumns({
    isMobile,
    successTags,
    selectedItems,
    onSelectItem: handleSelectItem
  })
  return (
    <>
      <FuncContainerTitle title="Box Normalize">
        <div className="mb-3 flex items-center gap-2">
          <SelectionToolbar
            total={selectableBoxes.length}
            selectedCount={selectedItems.length}
            onToggleAll={handleSelectAll}
            actions={[
              {
                key: 'normalize',
                icon: <IconRefresh size={18} />,
                label: 'Normalizar',
                onClick: () => setModalOpen(true)
              }
            ]}
          />
        </div>
        <div className="[&>div]:flex-none [&>div]:overflow-visible [&>div>div]:overflow-visible">
          <CustomTable
            columns={columns}
            data={boxesToNormalize}
            paginated={false}
            loading={loadingNormalizeBox}
          />
        </div>
      </FuncContainerTitle>

      <Modal
        open={modalOpen}
        title="Normalizar Boxes"
        text={`Confirma a normalização de ${selectedItems.length} box(es)?`}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmNormalize}
        loading={loadingNormalizeBox}
      />
    </>
  )
}

export { BoxNormalizeViewer }
