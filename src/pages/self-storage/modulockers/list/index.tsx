/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconCircleCheck,
  IconLock,
  IconLockOpen,
  IconTrash
} from '@tabler/icons-react'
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
import { MODULOCKER_STATES } from '../../types'
import { useGetModulockersGvService, useModulockersActions } from '../services'
import { customColumns, ModulockersContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const modulockersHeader: ContentHeader = commonHeaders.selfStorage.modulockers

type BulkAction = 'activate' | 'block' | 'unblock' | 'delete'

const ModulockersList = () => {
  const { activeFilters } = useListingFilters()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const isGvOwner = useLoginStore().currentAccount?.type === 'gvowner'

  const [pendingAction, setPendingAction] = useState<BulkAction>()

  const {
    modulockersGvData,
    modulockersGvInfo,
    getModulockersGv,
    loadingModulockersGv,
    refreshingModulockersGv
  } = useGetModulockersGvService(activeFilters, { enabled: true })

  const { putModulockerStatus, loadingStatus } = useModulockersActions()

  const data = useMemo(
    () => ({ list: modulockersGvData ?? [], info: modulockersGvInfo }),
    [modulockersGvData, modulockersGvInfo]
  )

  const selectable = !isGvOwner

  const {
    selected: selectedItems,
    count,
    toggle: handleSelectItem,
    toggleAll: handleSelectAll,
    clear: clearSelection
  } = useSelection(data.list.map((modulocker: any) => modulocker.id))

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
    () => refreshingModulockersGv || loadingStatus,
    [refreshingModulockersGv, loadingStatus]
  )

  const s = count > 1 ? 's' : ''

  const selectedModulockers = useMemo(
    () => data.list.filter((item: any) => selectedItems.includes(item.id)),
    [data.list, selectedItems]
  )

  // Regras de visibilidade: a ação só aparece quando TODOS os itens
  // selecionados estão no estado correspondente (seleção homogênea).
  const { canActivate, canBlock, canUnblock, canDelete } = useMemo(() => {
    const allInState = (state: string) =>
      selectedModulockers.length > 0 &&
      selectedModulockers.every((item: any) => item.state === state)

    return {
      canActivate: allInState(MODULOCKER_STATES.INACTIVE),
      canBlock: allInState(MODULOCKER_STATES.ACTIVE),
      canUnblock: allInState(MODULOCKER_STATES.LOCKED),
      canDelete: allInState(MODULOCKER_STATES.ACTIVE)
    }
  }, [selectedModulockers])

  const bulkActions: Record<
    BulkAction,
    {
      state: (typeof MODULOCKER_STATES)[keyof typeof MODULOCKER_STATES]
      confirmText: string
      title: string
      text: string
      toast: { loading: string; success: string; error: string }
    }
  > = {
    activate: {
      state: MODULOCKER_STATES.ACTIVE,
      confirmText: 'Ativar',
      title: `Ativar Modulocker${s}`,
      text: `Confirma a ativação do${s} modulocker${s}?`,
      toast: {
        loading: 'Ativando...',
        success: `Modulocker${s} ativado${s}!`,
        error: 'Falha ao ativar modulocker(s).'
      }
    },
    block: {
      state: MODULOCKER_STATES.LOCKED,
      confirmText: 'Bloquear',
      title: `Bloquear Modulocker${s}`,
      text: `Confirma o bloqueio do${s} modulocker${s}?`,
      toast: {
        loading: 'Bloqueando...',
        success: `Modulocker${s} bloqueado${s}!`,
        error: 'Falha ao bloquear modulocker(s).'
      }
    },
    unblock: {
      state: MODULOCKER_STATES.ACTIVE,
      confirmText: 'Desbloquear',
      title: `Desbloquear Modulocker${s}`,
      text: `Confirma o desbloqueio do${s} modulocker${s}?`,
      toast: {
        loading: 'Desbloqueando...',
        success: `Modulocker${s} desbloqueado${s}!`,
        error: 'Falha ao desbloquear modulocker(s).'
      }
    },
    delete: {
      state: MODULOCKER_STATES.INACTIVE,
      confirmText: 'Excluir',
      title: `Excluir Modulocker${s}`,
      text: `Confirma a exclusão do${s} modulocker${s}?`,
      toast: {
        loading: 'Excluindo...',
        success: `Modulocker${s} excluído${s}!`,
        error: 'Falha ao excluir modulocker(s).'
      }
    }
  }

  const current = pendingAction ? bulkActions[pendingAction] : undefined

  const confirmAction = () => {
    if (!current) return
    setPendingAction(undefined)
    toast
      .promise(putModulockerStatus(current.state, selectedItems), current.toast)
      .then(() => {
        clearSelection()
        getModulockersGv()
      })
  }

  return (
    <ContentWrapper contentHeader={modulockersHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => getModulockersGv()}
            refreshing={loadingModulockersGv || refreshing}
            filters={PageTitles.GV_MODULOCKERS}
          />
          <AddItemButton
            onClick={() => navigate('add', { state: { from: origin } })}
            permission={['backoffice']}
          />
        </div>

        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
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
                    available: canActivate,
                    onClick: () => setPendingAction('activate')
                  },
                  {
                    key: 'block',
                    icon: <IconLock size={18} />,
                    label: 'Bloquear',
                    color: 'warning',
                    available: canBlock,
                    onClick: () => setPendingAction('block')
                  },
                  {
                    key: 'unblock',
                    icon: <IconLockOpen size={18} />,
                    label: 'Desbloquear',
                    color: 'primary',
                    available: canUnblock,
                    onClick: () => setPendingAction('unblock')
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
            onClick={() => getModulockersGv()}
            loading={loadingModulockersGv || refreshing}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data.list}
          loading={loadingModulockersGv || refreshingModulockersGv}
          paginated
          paginationInfo={data.info}
          // Como no legado, o menu só existe para o registro ativo.
          renderRowAction={(row) =>
            row.original.state === MODULOCKER_STATES.ACTIVE ? (
              <ModulockersContextMenu
                data={row.original}
                refetch={getModulockersGv}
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
          loading={loadingStatus}
        />
      )}
    </ContentWrapper>
  )
}

export { ModulockersList }
