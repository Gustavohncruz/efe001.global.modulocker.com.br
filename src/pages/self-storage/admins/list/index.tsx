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
import { ADMIN_STATES } from '../../types'
import { useGetAdminsService, useAdminsActions } from '../services'
import { customColumns, AdminsContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const adminsHeader: ContentHeader = commonHeaders.selfStorage.admins

type BulkAction = 'activate' | 'block' | 'unblock' | 'delete'

const AdminsList = () => {
  const { activeFilters } = useListingFilters()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const accountType = useLoginStore().currentAccount?.type
  const isGvOwner = accountType === 'gvowner'

  const [pendingAction, setPendingAction] = useState<BulkAction>()

  const {
    adminsData,
    adminsInfo,
    refetchAdmins,
    loadingAdmins,
    refreshingAdmins
  } = useGetAdminsService(activeFilters, { enabled: true })

  const { putAdminStatus, loadingStatus } = useAdminsActions()

  const data = useMemo(
    () => ({ list: adminsData ?? [], info: adminsInfo }),
    [adminsData, adminsInfo]
  )

  const selectable = !isGvOwner

  const {
    selected: selectedItems,
    count,
    isPlural,
    toggle: handleSelectItem,
    toggleAll: handleSelectAll,
    clear: clearSelection
  } = useSelection(data.list.map((admin: any) => admin.id))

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
    () => refreshingAdmins || loadingStatus,
    [refreshingAdmins, loadingStatus]
  )

  const suffix = isPlural ? 'es' : ''

  const selectedAdmins = useMemo(
    () => data.list.filter((admin: any) => selectedItems.includes(admin.id)),
    [data.list, selectedItems]
  )

  // Regras do legado (SelectedItems): a ação só aparece quando TODOS os
  // selecionados estão no estado correspondente (seleção homogênea).
  const { canActivate, canBlock, canUnblock, canDelete } = useMemo(() => {
    const allInState = (state: string) =>
      selectedAdmins.length > 0 &&
      selectedAdmins.every((admin: any) => admin.state === state)

    return {
      canActivate: allInState(ADMIN_STATES.INACTIVE),
      canBlock: allInState(ADMIN_STATES.ACTIVE),
      canUnblock: allInState(ADMIN_STATES.LOCKED),
      canDelete: allInState(ADMIN_STATES.ACTIVE)
    }
  }, [selectedAdmins])

  const bulkActions: Record<
    BulkAction,
    {
      state: (typeof ADMIN_STATES)[keyof typeof ADMIN_STATES]
      confirmText: string
      title: string
      text: string
      toast: { loading: string; success: string; error: string }
    }
  > = {
    activate: {
      state: ADMIN_STATES.ACTIVE,
      confirmText: 'Ativar',
      title: `Ativar Administrador${suffix}`,
      text: `Confirma a ativação do${isPlural ? 's' : ''} administrador${suffix}?`,
      toast: {
        loading: 'Ativando...',
        success: `Administrador${suffix} ativado${isPlural ? 's' : ''}!`,
        error: 'Falha ao ativar administrador(es).'
      }
    },
    block: {
      state: ADMIN_STATES.LOCKED,
      confirmText: 'Bloquear',
      title: `Bloquear Administrador${suffix}`,
      text: `Confirma o bloqueio do${isPlural ? 's' : ''} administrador${suffix}?`,
      toast: {
        loading: 'Bloqueando...',
        success: `Administrador${suffix} bloqueado${isPlural ? 's' : ''}!`,
        error: 'Falha ao bloquear administrador(es).'
      }
    },
    unblock: {
      state: ADMIN_STATES.ACTIVE,
      confirmText: 'Desbloquear',
      title: `Desbloquear Administrador${suffix}`,
      text: `Confirma o desbloqueio do${isPlural ? 's' : ''} administrador${suffix}?`,
      toast: {
        loading: 'Desbloqueando...',
        success: `Administrador${suffix} desbloqueado${isPlural ? 's' : ''}!`,
        error: 'Falha ao desbloquear administrador(es).'
      }
    },
    delete: {
      state: ADMIN_STATES.INACTIVE,
      confirmText: 'Excluir',
      title: `Excluir Administrador${suffix}`,
      text: `Confirma a exclusão do${isPlural ? 's' : ''} administrador${suffix}?`,
      toast: {
        loading: 'Excluindo...',
        success: `Administrador${suffix} excluído${isPlural ? 's' : ''}!`,
        error: 'Falha ao excluir administrador(es).'
      }
    }
  }

  const current = pendingAction ? bulkActions[pendingAction] : undefined

  const confirmAction = () => {
    if (!current) return
    setPendingAction(undefined)
    toast
      .promise(putAdminStatus(current.state, selectedItems), current.toast)
      .then(() => {
        clearSelection()
        refetchAdmins()
      })
  }

  return (
    <ContentWrapper contentHeader={adminsHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => refetchAdmins()}
            refreshing={loadingAdmins || refreshing}
            filters={PageTitles.GV_ADMINISTRATORS}
          />
          <AddItemButton
            label="Convidar +"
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
            onClick={() => refetchAdmins()}
            loading={loadingAdmins || refreshing}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data.list}
          loading={loadingAdmins || refreshingAdmins}
          paginated
          paginationInfo={data.info}
          // Como no legado, o menu só existe para o registro ativo.
          renderRowAction={(row) =>
            row.original.state === ADMIN_STATES.ACTIVE ? (
              <AdminsContextMenu data={row.original} refetch={refetchAdmins} />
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

export { AdminsList }
