import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useFormik } from 'formik'
import toast from 'react-hot-toast'
import { IconDeviceFloppy, IconRestore } from '@tabler/icons-react'
import { Modal } from '@/components/common'
import {
  ContentWrapper,
  FormWrapper,
  PageContent
} from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { isDirty, toDraft, type MaintenanceDraft } from '@/services/legacy'
import type { ILegacyMaintenanceModulocker } from '../../types'
import {
  ComplementsField,
  LockersField,
  MaintenanceEditSkeleton,
  MaintenanceFields,
  MaintenanceSummary
} from '../components'
import { MAINTENANCE_PATH } from '../helpers'
import { maintenanceSchema } from '../schema'
import {
  useServicesGetMaintenanceModulocker,
  useServicesMaintenanceCatalogs,
  useServicesSaveMaintenance,
  type MaintenanceCatalogs
} from '../services'

type Confirm = 'save' | 'cancel' | 'leave'

const CONFIRM_TEXT: Record<Confirm, { title: string; text: string }> = {
  save: {
    title: 'Salvar alterações',
    text: 'Deseja salvar as alterações realizadas?'
  },
  cancel: {
    title: 'Descartar alterações',
    text: 'Deseja cancelar as alterações realizadas?'
  },
  leave: {
    title: 'Descartar alterações',
    text: 'Deseja cancelar as alterações realizadas?'
  }
}

const title = (data?: ILegacyMaintenanceModulocker) =>
  data?.condo?.description
    ? `${data.condo.description} : ${data.description ?? ''}`
    : (data?.description ?? '')

const MaintenanceEditForm = ({
  data,
  catalogs,
  refetch
}: {
  data: ILegacyMaintenanceModulocker
  catalogs: MaintenanceCatalogs
  refetch: () => Promise<ILegacyMaintenanceModulocker | undefined>
}) => {
  const navigate = useNavigate()
  const listPath = useOriginPath(MAINTENANCE_PATH)
  const { saveMaintenance, savingMaintenance } = useServicesSaveMaintenance(
    data.id
  )
  const [confirm, setConfirm] = useState<Confirm | null>(null)

  const initialValues = useMemo(() => toDraft(data), [data])

  const formik = useFormik<MaintenanceDraft>({
    initialValues,
    validationSchema: maintenanceSchema(initialValues),
    onSubmit: () => setConfirm('save')
  })

  const dirty = isDirty(formik.initialValues, formik.values)

  const save = () => {
    setConfirm(null)
    const base = formik.initialValues
    const draft = formik.values

    const run = saveMaintenance(base, draft).then(async (failed) => {
      const fresh = await refetch()
      const saved = fresh ? toDraft(fresh) : base
      formik.resetForm({ values: saved })
      if (!failed.length) return
      const kept = { ...saved }
      for (const { area } of failed)
        Object.assign(kept, { [area]: draft[area] })
      formik.setValues(kept)
      throw new Error(failed.map((item) => item.message).join('\n'))
    })

    toast.promise(run, {
      loading: 'Salvando...',
      success: 'Registro salvo com sucesso',
      error: (error: Error) => error.message
    })
  }

  const discard = () => {
    const leaving = confirm === 'leave'
    setConfirm(null)
    if (leaving) navigate(listPath)
    else formik.resetForm()
  }

  const header = {
    ...childHeader(commonHeaders.legacy.maintenance, {
      title: 'Editar Modulocker',
      goBack: listPath,
      extraCrumbs: [title(data)]
    }),
    ...(dirty && { onGoBack: () => setConfirm('leave') })
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex flex-col gap-6">
          <MaintenanceSummary data={data} />
          <FormWrapper<MaintenanceDraft>
            formik={formik}
            onCancel={() => setConfirm('cancel')}
            confirmDisabled={!dirty}
            confirmIcon={<IconDeviceFloppy size={16} />}
            loading={savingMaintenance}
          >
            <MaintenanceFields catalogs={catalogs} />
            <ComplementsField complementTypes={catalogs.complementTypes} />
            <LockersField
              data={data}
              templates={catalogs.templates}
              boxParameters={catalogs.boxParameters}
            />
          </FormWrapper>
        </div>
        <Modal
          open={confirm !== null}
          title={confirm ? CONFIRM_TEXT[confirm].title : ''}
          text={confirm ? CONFIRM_TEXT[confirm].text : ''}
          Icon={
            confirm === 'save' ? (
              <IconDeviceFloppy size={24} />
            ) : (
              <IconRestore size={24} />
            )
          }
          confirmText={confirm === 'save' ? 'Salvar' : 'Descartar'}
          closeText="Voltar"
          onClose={() => setConfirm(null)}
          onConfirm={confirm === 'save' ? save : discard}
        />
      </PageContent>
    </ContentWrapper>
  )
}

const LegacyMaintenanceEdit = () => {
  const { id } = useParams<{ id: string }>()
  const listPath = useOriginPath(MAINTENANCE_PATH)
  const { modulockerData, getModulocker, loadingModulocker } =
    useServicesGetMaintenanceModulocker(id)
  const catalogs = useServicesMaintenanceCatalogs()

  if (!modulockerData || loadingModulocker)
    return (
      <ContentWrapper
        contentHeader={childHeader(commonHeaders.legacy.maintenance, {
          title: 'Editar Modulocker',
          goBack: listPath
        })}
      >
        <PageContent>
          <MaintenanceEditSkeleton />
        </PageContent>
      </ContentWrapper>
    )

  return (
    <MaintenanceEditForm
      key={modulockerData.id}
      data={modulockerData}
      catalogs={catalogs}
      refetch={() => getModulocker()}
    />
  )
}

export default LegacyMaintenanceEdit
