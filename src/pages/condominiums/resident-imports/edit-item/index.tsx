import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconRefresh } from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { Button } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import type { ContentHeader } from '@/types/common'
import type { IResidentImportRow } from '../../types'
import { ItemForm } from '../components'
import { IMPORTS_BASE_PATH } from '../constants'
import { useServicesResidentImportItem } from '../services'
import { useOriginPath } from '@/hooks/useOriginPath'

const ResidentImportItemEdit = () => {
  const {
    condominiumId = '',
    importId = '',
    itemId = ''
  } = useParams<{
    condominiumId: string
    importId: string
    itemId: string
  }>()

  const navigate = useNavigate()

  const {
    item,
    itemNotFound,
    itemFailed,
    getItem,
    unitKinds,
    loadingItem,
    putItem,
    savingItem
  } = useServicesResidentImportItem(importId, itemId)

  const detailPath = useOriginPath(
    `${IMPORTS_BASE_PATH}/${condominiumId}/detail/${importId}`
  )

  const handleSave = (row: IResidentImportRow) => {
    void toast
      .promise(putItem(importId, itemId, row), {
        loading: 'Salvando a correção...',
        success: 'Linha corrigida! Reprocesse o lote para cadastrá-la.',
        error: 'Falha ao salvar a correção.'
      })
      .then(() => navigate(detailPath))
      .catch(() => undefined)
  }

  const header: ContentHeader = childHeader(
    commonHeaders.condominiums.residentImports,
    {
      title: `Corrigir a linha ${item?.rowIndex ?? ''}`.trim(),
      goBack: detailPath
    }
  )

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingItem ? (
          <SkeletonCard mode="section" />
        ) : item ? (
          <ItemForm
            key={item.id}
            item={item}
            unitKinds={unitKinds}
            saving={savingItem}
            onSave={handleSave}
          />
        ) : itemFailed && !itemNotFound ? (
          <div className="flex flex-col items-center gap-3">
            <EmptyState
              className="w-full"
              message="Não foi possível carregar a linha"
            />
            <Button
              label="Tentar de novo"
              variant="outline"
              icon={<IconRefresh size={16} />}
              onClick={() => void getItem()}
            />
          </div>
        ) : (
          <EmptyState message="Linha não encontrada nesta importação." />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default ResidentImportItemEdit
