import type { FC } from 'react'
import toast from 'react-hot-toast'
import * as Yup from 'yup'
import { Input } from '@/components/form'
import { ModalContainer } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { MESSAGES } from '@/constants/messages'
import { useTheme } from '@/theme'
import type { IInstallationSite, ISaveSitePayload } from '../../types'
import { useServicesSaveSite } from '../services'

interface ModalSaveSiteProps {
  site: IInstallationSite | null
  open: boolean
  onClose: () => void
  onSaved: () => void
}

const siteSchema = Yup.object().shape({
  name: Yup.string().trim().max(120).required(MESSAGES.validation.required),
  description: Yup.string().trim().max(250).nullable(),
  address: Yup.string().trim().max(250).nullable(),
  latitude: Yup.number()
    .transform((value, original) => (original === '' ? undefined : value))
    .min(-90, 'Latitude fica entre -90 e 90')
    .max(90, 'Latitude fica entre -90 e 90')
    .nullable(),
  longitude: Yup.number()
    .transform((value, original) => (original === '' ? undefined : value))
    .min(-180, 'Longitude fica entre -180 e 180')
    .max(180, 'Longitude fica entre -180 e 180')
    .nullable()
})

/**
 * @param site `null` para cadastrar, o local para editar
 * @param open controla a exibição
 * @param onClose fecha o modal
 * @param onSaved recarrega a lista depois de gravar
 */
const ModalSaveSite: FC<ModalSaveSiteProps> = ({
  site,
  open,
  onClose,
  onSaved
}) => {
  const { theme } = useTheme()

  const { saveSite, savingSite } = useServicesSaveSite(site?.id)

  const initialValues: ISaveSitePayload = {
    name: site?.name ?? '',
    description: site?.description ?? '',
    address: site?.address ?? '',
    latitude: site?.latitude ?? '',
    longitude: site?.longitude ?? ''
  }

  const formSubmit = (values: ISaveSitePayload) => {
    const payload = Object.fromEntries(
      Object.entries(values).filter(([, value]) => value !== '')
    )

    toast
      .promise(saveSite({ data: payload }), {
        loading: 'Salvando...',
        success: site ? 'Local atualizado!' : 'Local cadastrado!',
        error: 'Não foi possível salvar o local.'
      })
      .then(() => {
        onSaved()
        onClose()
      })
  }

  return (
    <ModalContainer
      open={open}
      onClose={onClose}
      title={site ? 'Editar local' : 'Novo local'}
    >
      <FormWrapper
        initialValues={initialValues}
        validationSchema={siteSchema}
        onSubmit={formSubmit}
        onCancel={onClose}
        confirmLabel="Salvar"
        loading={savingSite}
        enableReinitialize
      >
        <Input
          name="name"
          label="Nome"
          required
          placeholder="Como o local é chamado na operação"
        />

        <Input name="address" label="Endereço" />

        <Input name="description" label="Descrição" />

        <Input
          name="latitude"
          label="Latitude"
          placeholder="-23.5505199"
        />

        <Input
          name="longitude"
          label="Longitude"
          placeholder="-46.6333094"
        />

        <span className="text-sm" style={{ color: theme.text.opacity }}>
          As coordenadas podem ser coladas do mapa. Sem elas o local continua
          valendo, mas não aparece na visão de mapa.
        </span>
      </FormWrapper>
    </ModalContainer>
  )
}

export { ModalSaveSite }
