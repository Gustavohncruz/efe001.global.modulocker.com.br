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
import { useListingFilters } from '@/contexts/filters-context'
import { useSelection } from '@/hooks/useSelection'
import { PageTitles } from '@/services/filters'
import { useLoginStore } from '@/store'
import { useGetOwnersService, useOwnersActions } from '../services'
import type { ColumnDef } from '@tanstack/react-table'
import { customColumns, OwnersContextMenu } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const ownersHeader: ContentHeader = commonHeaders.selfStorage.owners

const OwnersList = () => {
  const { activeFilters } = useListingFilters()

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const isGvOwner = useLoginStore().currentAccount?.type === 'gvowner'

  const [deleteModal, setDeleteModal] = useState(false)
  const [activateModal, setActivateModal] = useState(false)

  const {
    ownersData,
    ownersInfo,
    getSelfStorageOwners,
    loadingSsOwners,
    refreshingSsOwners
  } = useGetOwnersService(activeFilters)

  const { deleteOwners, loadingDelete, activateOwners, loadingActivate } =
    useOwnersActions()

  const data = useMemo(
    () => ({
      list: ownersData || [],
      info: ownersInfo
    }),
    [ownersData, ownersInfo]
  )

  const selectable = !isGvOwner

  const {
    selected: selectedItems,
    isPlural,
    toggle: handleSelectItem,
    toggleAll: handleSelectAll,
    clear: clearSelection
  } = useSelection(data.list.map((owner: any) => owner.id))

  const columns = useMemo<ColumnDef<any>[]>(
    () =>
      data?.list?.length
        ? customColumns(
            selectable
              ? { selectedItems, onSelectItem: handleSelectItem }
              : undefined
          )
        : [],
    [data, selectable, selectedItems, handleSelectItem]
  )

  const refreshing = useMemo(
    () => refreshingSsOwners || loadingDelete || loadingActivate,
    [refreshingSsOwners, loadingDelete, loadingActivate]
  )

  const selectedOwners = useMemo(
    () => data.list.filter((owner: any) => selectedItems.includes(owner.id)),
    [data.list, selectedItems]
  )

  // Regras do legado: a ação só aparece quando TODOS os selecionados estão
  // no estado correspondente (seleção homogênea).
  const { canActivate, canDelete } = useMemo(() => {
    const allInState = (state: string) =>
      selectedOwners.length > 0 &&
      selectedOwners.every((owner: any) => owner.state === state)

    return {
      canActivate: allInState('inactive'),
      canDelete: allInState('active')
    }
  }, [selectedOwners])

  const handleDelete = () => {
    setDeleteModal(false)
    toast
      .promise(deleteOwners(selectedItems), {
        loading: 'Excluindo...',
        success: isPlural
          ? 'Empresas excluídas com sucesso!'
          : 'Empresa excluída com sucesso!',
        error: 'Falha ao excluir empresa(s).'
      })
      .then(() => {
        clearSelection()
        getSelfStorageOwners()
      })
  }

  const handleActivate = () => {
    setActivateModal(false)
    toast
      .promise(activateOwners(selectedItems), {
        loading: 'Ativando...',
        success: isPlural
          ? 'Empresas ativadas com sucesso!'
          : 'Empresa ativada com sucesso!',
        error: 'Falha ao ativar empresa(s).'
      })
      .then(() => {
        clearSelection()
        getSelfStorageOwners()
      })
  }
  return (
    <ContentWrapper contentHeader={ownersHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => getSelfStorageOwners()}
            refreshing={loadingSsOwners || refreshing}
            filters={PageTitles.GV_OWNERS}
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
                selectedCount={selectedItems.length}
                onToggleAll={handleSelectAll}
                actions={[
                  {
                    key: 'activate',
                    icon: <IconCircleCheck size={18} />,
                    label: 'Ativar',
                    color: 'success',
                    available: canActivate,
                    onClick: () => setActivateModal(true)
                  },
                  {
                    key: 'delete',
                    icon: <IconTrash size={18} />,
                    label: 'Excluir',
                    color: 'error',
                    available: canDelete,
                    onClick: () => setDeleteModal(true)
                  }
                ]}
              />
            )}
          </div>
          <RefreshButton
            onClick={() => getSelfStorageOwners()}
            loading={loadingSsOwners || refreshing}
            desktopOnly
          />
        </div>

        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={loadingSsOwners || refreshingSsOwners}
          paginated={true}
          paginationInfo={data?.info}
          // Como no legado, o menu só existe para o registro ativo.
          renderRowAction={(row) =>
            row.original.state === 'active' ? (
              <OwnersContextMenu
                data={row.original}
                refetch={getSelfStorageOwners}
              />
            ) : null
          }
        />
      </PageContent>

      <Modal
        open={deleteModal}
        title={isPlural ? 'Excluir Empresas' : 'Excluir Empresa'}
        text={
          isPlural
            ? `Confirma a exclusão de ${selectedItems.length} empresas?`
            : 'Confirma a exclusão da empresa?'
        }
        confirmText="Excluir"
        onClose={() => setDeleteModal(false)}
        onConfirm={handleDelete}
        loading={loadingDelete}
      />

      <Modal
        open={activateModal}
        title={isPlural ? 'Ativar Empresas' : 'Ativar Empresa'}
        text={
          isPlural
            ? `Confirma a ativação de ${selectedItems.length} empresas?`
            : 'Confirma a ativação da empresa?'
        }
        confirmText="Ativar"
        onClose={() => setActivateModal(false)}
        onConfirm={handleActivate}
        loading={loadingActivate}
      />
    </ContentWrapper>
  )
}

export { OwnersList }
