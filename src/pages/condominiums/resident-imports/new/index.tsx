import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconBuildingCommunity, IconUpload } from '@tabler/icons-react'
import { SelectSheet } from '@/components/common'
import { Label } from '@/components/form'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { useLoginStore } from '@/store'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { UploadStep } from '../components'
import { IMPORTS_BASE_PATH } from '../constants'
import { useServicesResidentImportPlanNew } from '../services'
import { useServicesCondoContext } from '../../helpers/condo-context'
import { useServicesCondoOptions } from '../../helpers/condo-options'
import type { ResidentEnrollMode } from '../../helpers'

const IMPORTS_LIST_PATH = '/condominiums/resident-imports'

const NEW_PLATFORM_ENROLL: ResidentEnrollMode[] = ['direct', 'invite']

const ResidentImportNew = () => {
  const { condominiumId } = useParams<{ condominiumId?: string }>()
  const navigate = useNavigate()
  const { theme } = useTheme()
  const listPath = useOriginPath(
    condominiumId ? `${IMPORTS_BASE_PATH}/${condominiumId}` : IMPORTS_LIST_PATH
  )

  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const { condoOptions, loadingCondos } = useServicesCondoOptions(
    { enabled: !condominiumId },
    NEW_PLATFORM_ENROLL
  )
  const { condoName, condoEnrollMode } = useServicesCondoContext(condominiumId)
  const { postPlan, uploading } = useServicesResidentImportPlanNew()

  const [file, setFile] = useState<File | null>(null)
  const [chosenCondo, setChosenCondo] = useState('')

  const showCondo =
    !condominiumId && (isBackoffice || loadingCondos || condoOptions.length > 1)

  const singleCondo =
    !condominiumId && !showCondo && condoOptions.length === 1
      ? condoOptions[0]
      : undefined

  const condoId =
    condominiumId ?? (showCondo ? chosenCondo : singleCondo?.value)

  const blockedReason = !condoId
    ? 'Escolha o condomínio para enviar.'
    : condoEnrollMode === 'legacy'
      ? 'A importação por planilha não está disponível para condomínios da plataforma legada.'
      : !file
        ? 'Anexe a planilha para enviar.'
        : undefined

  const header: ContentHeader = childHeader(
    commonHeaders.condominiums.residentImports,
    {
      title: 'Nova importação',
      goBack: listPath,
      extraCrumbs: singleCondo
        ? [singleCondo.title]
        : condoName
          ? [condoName]
          : []
    }
  )

  const handleSend = async () => {
    if (!file || !condoId) return

    const plan = await toast
      .promise(postPlan(condoId, file), {
        loading: 'Enviando a planilha...',
        success: 'Planilha recebida. A leitura começou.',
        error: 'Falha ao enviar a planilha.'
      })
      .catch(() => undefined)

    if (!plan?.id) return

    navigate(`${IMPORTS_BASE_PATH}/${condoId}/plan/${plan.id}`)
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="mx-auto w-full max-w-[40rem]">
          <FormWrapper
            initialValues={{}}
            onSubmit={handleSend}
            onCancel={() => navigate(listPath)}
            confirmLabel="Enviar planilha"
            confirmIcon={<IconUpload size={16} />}
            confirmDisabled={Boolean(blockedReason) || uploading}
          >
            <p className="text-sm" style={{ color: theme.text.opacity }}>
              A planilha é lida no servidor e você confere o resultado antes de
              qualquer cadastro ou convite.
            </p>

            {showCondo && (
              <div className="flex flex-col">
                <Label label="Condomínio" required />
                <SelectSheet
                  value={chosenCondo}
                  options={condoOptions}
                  onChange={setChosenCondo}
                  icon={<IconBuildingCommunity size={22} />}
                  sheetTitle="Escolher condomínio"
                  placeholder="Nenhum condomínio escolhido"
                  changeLabel={chosenCondo ? 'Trocar' : 'Escolher'}
                  searchPlaceholder="Buscar por nome ou endereço..."
                  countLabel={(total) => `${total} condomínios disponíveis`}
                  emptyText="Nenhum condomínio encontrado"
                  loading={loadingCondos}
                />
              </div>
            )}

            <UploadStep file={file} onFile={setFile} />

            {blockedReason && (
              <p
                className="text-right text-xs"
                style={{ color: theme.text.opacity }}
              >
                {blockedReason}
              </p>
            )}
          </FormWrapper>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default ResidentImportNew
