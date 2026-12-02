import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { ModulockerFormSkeleton, ModulockerStep } from '../components'
import { useGetModulockerBySerial, useModulockerForm } from '../services'
import type { ModulockerFormValues } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { withFinishNotice } from '@/helpers/platform-notifications'

const LIST_PATH = '/condominiums/modulockers'

const editHeader: ContentHeader = childHeader(
  commonHeaders.condominiums.modulockers,
  {
    title: 'Editar Modulocker',
    goBack: LIST_PATH
  }
)

const CondoModulockerEdit = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>()
  const navigate = useNavigate()

  const listPath = useOriginPath(LIST_PATH)

  const { modulocker, loadingModulocker } =
    useGetModulockerBySerial(serialNumber)
  const { putModulocker, savingModulocker } = useModulockerForm()

  const initialValues = useMemo<ModulockerFormValues>(
    () => ({
      ownerId: modulocker?.mlGroup?.ownerId ?? '',
      description: modulocker?.description ?? ''
    }),
    [modulocker]
  )

  const handleSubmit = (values: ModulockerFormValues) => {
    if (!modulocker?.id) return
    toast
      .promise(
        putModulocker({
          id: modulocker.id,
          ownerId: values.ownerId,
          description: values.description.toUpperCase()
        }),
        {
          loading: 'Salvando...',
          success: withFinishNotice('Modulocker atualizado com sucesso!'),
          error: 'Erro ao atualizar modulocker.'
        }
      )
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={editHeader}>
      <PageContent>
        {loadingModulocker ? (
          <ModulockerFormSkeleton />
        ) : (
          !!modulocker && (
            <ModulockerStep
              initialValues={initialValues}
              onSubmit={handleSubmit}
              confirmLabel="Salvar"
              loading={savingModulocker}
            />
          )
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default CondoModulockerEdit
