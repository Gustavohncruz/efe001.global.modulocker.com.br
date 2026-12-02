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
import { useGetLocalsService, useLocalsActions } from '../services'
import { customColumns, LocalsContextMenu } from '../components'
import { areAllLocalsInState, getSelectedLocals } from '../transformers'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const localsHeader: ContentHeader = commonHeaders.selfStorage.locals

const LocalsList = () => {
  const { activeFilters } = useListingFilters()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const accountType = useLoginStore().currentAccount?.type
  const isGvOwner = accountType === 'gvowner'

  const [pendingAction, setPendingAction] = useState<'activate' | 'delete'>()

  const {
    localsData,
    localsInfo,
    refetchLocals,
    loadingLocals,
    refreshingLocals
  } = useGetLocalsService(activeFilters, { enabled: true })

  const { activateLocal, loadingActivate, deleteLocal, loadingDelete } =
    useLocalsActions()

  const data = useMemo(
    () => ({
      list: localsData ?? [],
      info: localsInfo
    }),
    [localsData, localsInfo]
  )

  const selectable = !isGvOwner

  const {
    selected: selectedItems,
    count: selectedCount,
    isPlural,
    toggle: handleSelectItem,
    toggleAll: handleSelectAll,
    clear: clearSelection
  } = useSelection(data.list.map((local: any) => local.id))

  const selectedLocals = useMemo(
    () => getSelectedLocals(data.list, selectedItems),
    [data.list, selectedItems]
  )

  const canActivate = useMemo(
    () => areAllLocalsInState(selectedLocals, 'inactive'),
    [selectedLocals]
  )
  const canDelete = useMemo(
    () => areAllLocalsInState(selectedLocals, 'active'),
    [selectedLocals]
  )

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
    () => refreshingLocals || loadingActivate || loadingDelete,
    [refreshingLocals, loadingActivate, loadingDelete]
  )

  const bulkActions = {
    activate: {
      run: activateLocal,
      loading: loadingActivate,
      confirmText: 'Ativar',
      title: isPlural ? 'Ativar Locais' : 'Ativar Local',
      text: isPlural
        ? `Confirma a ativação de ${selectedCount} locais?`
        : 'Confirma a ativação do local?',
      toast: {
        loading: 'Ativando...',
        success: isPlural ? 'Locais ativados!' : 'Local ativado!',
        error: 'Falha ao ativar local(is).'
      }
    },
    delete: {
      run: deleteLocal,
      loading: loadingDelete,
      confirmText: 'Excluir',
      title: isPlural ? 'Excluir Locais' : 'Excluir Local',
      text: isPlural
        ? `Confirma a exclusão de ${selectedCount} locais?`
        : 'Confirma a exclusão do local?',
      toast: {
        loading: 'Excluindo...',
        success: isPlural ? 'Locais excluídos!' : 'Local excluído!',
        error: 'Falha ao excluir local(is).'
      }
    }
  }

  const current = pendingAction ? bulkActions[pendingAction] : undefined

  const confirmAction = () => {
    if (!current || !pendingAction) return
    setPendingAction(undefined)
    toast.promise(current.run(selectedItems), current.toast).then(() => {
      clearSelection()
      refetchLocals()
    })
  }

  return (
    <ContentWrapper contentHeader={localsHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => refetchLocals()}
            refreshing={loadingLocals || refreshing}
            filters={PageTitles.GV_LOCATION}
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
                selectedCount={selectedCount}
                onToggleAll={handleSelectAll}
                actions={[
                  {
                    key: 'activate',
                    icon: <IconCircleCheck size={18} />,
                    label: 'Ativar',
                    color: 'success',
                    available: canActivate,
                    onClick: () => setPendingAction('activate')
                  },
                  {
                    key: 'delete',
                    icon: <IconTrash size={18} />,
                    label: 'Excluir',
                    color: 'error',
                    available: canDelete,
                    onClick: () => setPendingAction('delete')
                  }
                ]}
              />
            )}
          </div>
          <RefreshButton
            onClick={() => refetchLocals()}
            loading={loadingLocals || refreshing}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data.list}
          loading={loadingLocals || refreshingLocals}
          paginated
          paginationInfo={data.info}
          // Como no legado, o menu só existe para o registro ativo: local
          // inativo não é editável.
          renderRowAction={(row) =>
            row.original.state === 'active' ? (
              <LocalsContextMenu data={row.original} refetch={refetchLocals} />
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

export { LocalsList }
