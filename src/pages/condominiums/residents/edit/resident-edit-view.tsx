import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconHistory } from '@tabler/icons-react'
import { InfoBanner, SectionTitle } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { fixNameCase, upperToFirstLetter } from '@/utils'
import type { ICondoResidentResponse, IResidentUnit } from '../../types'
import {
  useAccountResidentsService,
  useGetResidentsService,
  useResidentsBulkServices,
  useServicesResidentHistory
} from '../services'
import { useServicesCondoSelectOptions } from '../../helpers/condo-options'
import {
  FormResident,
  ResidentHistory,
  type ResidentFormValues
} from '../components'

interface ResidentEditViewProps {
  buildHeader: (condoName: string) => ContentHeader
  listPath: string
}

const dedupeUnits = (units: IResidentUnit[]): IResidentUnit[] => {
  const seen = new Set<string>()
  return units.filter(({ kindId }) => {
    if (seen.has(kindId)) return false
    seen.add(kindId)
    return true
  })
}

const toLocalPhone = (phone?: string) => {
  const digits = (phone ?? '').replace(/\D/g, '')
  return digits.startsWith('55') &&
    (digits.length === 12 || digits.length === 13)
    ? digits.slice(2)
    : digits
}

const ResidentEditView = ({ buildHeader, listPath }: ResidentEditViewProps) => {
  const { residentId } = useParams<{ residentId: string }>()
  const navigate = useNavigate()

  const { residentsData, loadingResidents } = useGetResidentsService({
    'id[eq]': residentId
  })
  const { putResidentsBulk, loadingBulk } = useResidentsBulkServices()
  const { condoOptions, loadingCondos } = useServicesCondoSelectOptions()
  const history = useServicesResidentHistory(residentId)

  const resident = useMemo(
    () =>
      (residentsData as ICondoResidentResponse[] | undefined)?.find(
        (item) => item.id === residentId
      ),
    [residentsData, residentId]
  )

  const {
    residents: accountResidents,
    bulkItems,
    loadingAccountResidents
  } = useAccountResidentsService(resident?.phone, resident?.condoId)

  const editable = accountResidents.some((item) => item.id === resident?.id)
  const notEditable = Boolean(resident) && !loadingAccountResidents && !editable

  const condoName = useMemo(
    () => (resident?.condoName ? upperToFirstLetter(resident.condoName) : ''),
    [resident]
  )

  const initialValues: ResidentFormValues = useMemo(
    () => ({
      id: resident?.id ?? '',
      name: resident?.name ?? '',
      phone: toLocalPhone(resident?.phone),
      condoId: resident?.condoId ?? '',
      units: dedupeUnits(
        resident?.units?.map(({ kindId, value }) => ({ kindId, value })) ?? []
      ),
      isHandicap: Boolean(resident?.isHandicap),
      receiveOnlyOnHandiBoxes: Boolean(resident?.receiveOnlyOnHandiBoxes),
      isIfoodUser: Boolean(resident?.isIfoodUser)
    }),
    [resident]
  )

  const handleSubmit = (values: ResidentFormValues) => {
    if (!resident || !editable) return

    const edited = {
      id: resident.id,
      name: fixNameCase(values.name),
      units: values.units,
      isHandicap: values.isHandicap,
      receiveOnlyOnHandiBoxes: values.receiveOnlyOnHandiBoxes,
      isIfoodUser: values.isIfoodUser
    }

    const payload = {
      accountId: resident.accountId,
      condoId: resident.condoId,
      residents: bulkItems.map((item) =>
        item.id === resident.id ? edited : item
      )
    }

    toast
      .promise(putResidentsBulk(payload), {
        loading: 'Salvando...',
        success: 'Destinatário atualizado com sucesso!',
        error: 'Falha ao atualizar destinatário.'
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={buildHeader(condoName)}>
      <PageContent>
        {notEditable && (
          <div className="mx-auto mb-3.5 w-full lg:w-4/5">
            <InfoBanner variant="warning">
              Só é possível editar um destinatário ativo. Reative ou aprove o
              cadastro antes de editar.
            </InfoBanner>
          </div>
        )}
        <FormResident
          initialValues={initialValues}
          onSubmit={handleSubmit}
          condoOptions={condoOptions}
          loadingCondos={loadingCondos}
          loading={loadingBulk || loadingResidents || loadingAccountResidents}
          confirmDisabled={notEditable}
          cancelPath={listPath}
        />
        <div className="mx-auto mt-6 flex w-full flex-col gap-3 lg:w-4/5">
          <SectionTitle title="Histórico" icon={<IconHistory size={20} />} />
          <ResidentHistory
            entries={history.historyEntries}
            loading={history.loadingHistory}
            failed={history.historyFailed}
            hasMore={history.hasMoreHistory}
            onLoadMore={history.loadMoreHistory}
            onRetry={history.retryHistory}
          />
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export { ResidentEditView }
