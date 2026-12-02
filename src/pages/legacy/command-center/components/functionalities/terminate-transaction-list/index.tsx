/* eslint-disable @typescript-eslint/no-explicit-any */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { IconSquareX } from '@tabler/icons-react'
import toast from 'react-hot-toast'
import { CustomTable, Modal, SelectionToolbar } from '@/components/common'
import { useTheme } from '@/theme'
import { FuncContainerTitle } from '../../view-components'
import type { ColumnDef } from '@tanstack/react-table'
import { customColumns } from './custom-columns'
import { useServicesCommandCenter } from '../../../services'

const TerminateTransactionListViewer = ({
  serialNumber
}: {
  serialNumber: string
}) => {
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [modalOpen, setModalOpen] = useState(false)

  const { isMobile } = useTheme()

  const {
    listTransactions,
    postListTransactions,
    loadingListTransactions,
    postReleaseTransactions,
    loadingReleaseTransactions
  } = useServicesCommandCenter()

  const list = useMemo(
    () => listTransactions?.payload?.transactions ?? [],
    [listTransactions]
  )

  const handleSelectItem = (id: string) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    )
  }
  const handleSelectAll = () => {
    const allIds = list.map((t: any) => t.id_transaction)
    setSelectedItems((prev) => (prev.length === allIds.length ? [] : allIds))
  }

  const columns = useMemo<ColumnDef<any>[]>(
    () =>
      list.length
        ? customColumns({
            isMobile,
            selectedItems,
            onSelectItem: handleSelectItem
          })
        : [],
    [list, selectedItems, isMobile]
  )

  const handlePostTransactions = () => {
    postListTransactions(serialNumber)
  }

  const handleConfirmRelease = useCallback(() => {
    if (!selectedItems.length) return
    setModalOpen(false)
    Promise.all([
      toast.promise(
        postReleaseTransactions({
          serialNumber,
          transactions: selectedItems
        }),
        {
          loading: 'Enviando...',
          success: () => {
            setSelectedItems([])
            return 'Transações finalizadas com sucesso!'
          },
          error: 'Falha ao finalizar transações.'
        }
      ),
      postListTransactions(serialNumber)
    ])
  }, [
    selectedItems,
    serialNumber,
    postReleaseTransactions,
    postListTransactions
  ])

  useEffect(() => {
    handlePostTransactions()
  }, [])

  const loading = useMemo(
    () => loadingListTransactions || loadingReleaseTransactions,
    [loadingListTransactions, loadingReleaseTransactions]
  )
  return (
    <>
      <FuncContainerTitle
        title="Finalizar Transações Ativas"
        fn={handlePostTransactions}
        loading={loading}
      >
        <div className="mb-3 flex items-center gap-2">
          <SelectionToolbar
            total={list.length}
            selectedCount={selectedItems.length}
            onToggleAll={handleSelectAll}
            actions={[
              {
                key: 'terminate',
                icon: <IconSquareX size={18} />,
                label: 'Finalizar',
                onClick: () => setModalOpen(true)
              }
            ]}
          />
        </div>
        <div className="[&>div]:flex-none [&>div]:overflow-visible [&>div>div]:overflow-visible">
          <CustomTable
            columns={columns}
            data={list}
            loading={loading}
            paginated={false}
          />
        </div>
      </FuncContainerTitle>

      <Modal
        open={modalOpen}
        title="Finalizar Transações"
        text={`Confirma a finalização de ${selectedItems.length} transação(ões)?`}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmRelease}
        loading={loadingReleaseTransactions}
      />
    </>
  )
}

export { TerminateTransactionListViewer }
