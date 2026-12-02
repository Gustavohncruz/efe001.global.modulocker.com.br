/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconCircleCheck, IconTrash } from '@tabler/icons-react'
import {
  AddItemButton,
  CustomTable,
  Modal,
  RefreshButton,
  Search,
  SelectionToolbar
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import type { ColumnDef } from '@tanstack/react-table'
import { useListingFilters } from '@/contexts/filters-context'
import { useSelection } from '@/hooks/useSelection'
import { PageTitles } from '@/services/filters'
import { useLoginStore } from '@/store'
import { useGetOperationsService, useOperationsActions } from '../services'
import { customColumns, OperationsContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const operationsHeader: ContentHeader = commonHeaders.selfStorage.operations

const OperationsList = () => {
  const { activeFilters } = useListingFilters()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const accountType = useLoginStore().currentAccount?.type
  const isGvOwner = accountType === 'gvowner'

  const [pendingAction, setPendingAction] = useState<'activate' | 'delete'>()

  const {
    operationsData,
    operationsInfo,
    refetchOperations,
    loadingOperations,
    refreshingOperations
  } = useGetOperationsService(activeFilters, { enabled: true })

  const { activateOperation, loadingActivate, deleteOperation, loadingDelete } =
    useOperationsActions()

  const data = useMemo(
    () => ({
      list: operationsData ?? [],
      info: operationsInfo
    }),
    [operationsData, operationsInfo]
  )

  const selectable = !isGvOwner

  const {
    selected: selectedItems,
    count,
    isPlural,
    toggle: handleSelectItem,
    toggleAll: handleSelectAll,
    clear: clearSelection
  } = useSelection(data.list.map((op: any) => op.id))

  const columns = useMemo<ColumnDef<any>[]>(
    () =>
      data.list.length
        ? customColumns(
            selectable
              ? { selectedItems, onSelectItem: handleSelectItem }
              : undefined
          )
        : [],
    [data.list, selectable, selectedItems, handleSelectItem]
  )

  const refreshing = useMemo(
    () => refreshingOperations || loadingActivate || loadingDelete,
    [refreshingOperations, loadingActivate, loadingDelete]
  )

  const selectedItemsData = useMemo(
    () => data.list.filter((op: any) => selectedItems.includes(op.id)),
    [data.list, selectedItems]
  )

  const ableToActivate = useMemo(
    () =>
      selectedItemsData.length > 0 &&
      selectedItemsData.every((op: any) => op.state === 'inactive'),
    [selectedItemsData]
  )

  const ableToDelete = useMemo(
    () =>
      selectedItemsData.length > 0 &&
      selectedItemsData.every((op: any) => op.state === 'active'),
    [selectedItemsData]
  )

  const bulkActions = {
    activate: {
      run: activateOperation,
      loading: loadingActivate,
      confirmText: 'Ativar',
      title: isPlural ? 'Ativar Operações' : 'Ativar Operação',
      text: isPlural
        ? `Confirma a ativação de ${count} operações?`
        : 'Confirma a ativação da operação?',
      toast: {
        loading: 'Ativando...',
        success: isPlural ? 'Operações ativadas!' : 'Operação ativada!',
        error: 'Falha ao ativar operação(ões).'
      }
    },
    delete: {
      run: deleteOperation,
      loading: loadingDelete,
      confirmText: 'Excluir',
      title: isPlural ? 'Excluir Operações' : 'Excluir Operação',
      text: isPlural
        ? `Confirma a exclusão de ${count} operações?`
        : 'Confirma a exclusão da operação?',
      toast: {
        loading: 'Excluindo...',
        success: isPlural ? 'Operações excluídas!' : 'Operação excluída!',
        error: 'Falha ao excluir operação(ões).'
      }
    }
  }

  const current = pendingAction ? bulkActions[pendingAction] : undefined

  const confirmAction = () => {
    if (!current) return
    setPendingAction(undefined)
    const ids = selectedItems.map((id) => ({ id }))
    toast.promise(current.run(ids), current.toast).then(() => {
      clearSelection()
      refetchOperations()
    })
  }

  return (
    <ContentWrapper contentHeader={operationsHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => refetchOperations()}
            refreshing={loadingOperations || refreshing}
            filters={PageTitles.GV_OPERATION}
          />
          <AddItemButton
            onClick={() => navigate('add', { state: { from: origin } })}
            permission={['backoffice']}
          />
        </div>

        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {selectable && (
              <SelectionToolbar
                total={data.list.length}
                selectedCount={count}
                onToggleAll={handleSelectAll}
                actions={[
                  {
                    key: 'activate',
                    icon: <IconCircleCheck size={18} />,
                    label: 'Ativar',
                    color: 'success',
                    available: ableToActivate,
                    onClick: () => setPendingAction('activate')
                  },
                  {
                    key: 'delete',
                    icon: <IconTrash size={18} />,
                    label: 'Excluir',
                    color: 'error',
                    available: ableToDelete,
                    onClick: () => setPendingAction('delete')
                  }
                ]}
              />
            )}
          </div>
          <RefreshButton
            onClick={() => refetchOperations()}
            loading={loadingOperations || refreshing}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data.list}
          loading={loadingOperations || refreshingOperations}
          paginated
          paginationInfo={data.info}
          // Como no legado, o menu só existe para o registro ativo.
          renderRowAction={(row) =>
            row.original.state === 'active' ? (
              <OperationsContextMenu
                data={row.original}
                refetch={refetchOperations}
              />
            ) : null
          }
        />
      </PageContent>

      {current && (
        <Modal
          open
          title={current.title}
          text={current.text}
          confirmText={current.confirmText}
          onClose={() => setPendingAction(undefined)}
          onConfirm={confirmAction}
          loading={current.loading}
        />
      )}
    </ContentWrapper>
  )
}

export { OperationsList }
