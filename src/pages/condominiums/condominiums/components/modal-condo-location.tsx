import { useMemo, type FC } from 'react'
import { useFormikContext } from 'formik'
import toast from 'react-hot-toast'
import * as Yup from 'yup'
import { IconMapSearch, IconTrash } from '@tabler/icons-react'
import { Button, Input } from '@/components/form'
import { LocationPicker, ModalContainer } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { useSearchAddressService } from '@/services/geocoder'
import { useTheme } from '@/theme'
import type { ICondominiumResponse } from '../../types'
import { useServicesPutCondoLocation } from '../services'
import { useServicesCondoContext } from '../../helpers/condo-context'

interface ModalCondoLocationProps {
  condoId: string
  open: boolean
  onClose: () => void
  onSaved?: () => void
}

interface ILocationFormValues {
  latitude: number | ''
  longitude: number | ''
}

const locationSchema = Yup.object().shape({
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

const coordinate = (value: number | '') =>
  value === '' || Number.isNaN(Number(value)) ? undefined : Number(value)

const addressOf = (condo?: ICondominiumResponse) =>
  [
    [condo?.rua, condo?.numero].filter(Boolean).join(', '),
    condo?.bairro,
    condo?.cidade,
    condo?.uf,
    condo?.cep
  ]
    .filter(Boolean)
    .join(' - ')

const LocationFields: FC<{ condo?: ICondominiumResponse }> = ({ condo }) => {
  const { theme } = useTheme()
  const { values, setFieldValue } = useFormikContext<ILocationFormValues>()
  const { searchAddress, searchingAddress } = useSearchAddressService()

  const address = useMemo(() => addressOf(condo), [condo])

  const setPoint = (latitude: number, longitude: number) => {
    setFieldValue('latitude', Number(latitude.toFixed(7)))
    setFieldValue('longitude', Number(longitude.toFixed(7)))
  }

  const handleSearch = async () => {
    const place = await searchAddress(address).catch(() => null)

    if (!place) {
      toast.error('Endereço não encontrado. Marque o ponto no mapa.')
      return
    }

    setPoint(place.latitude, place.longitude)
  }

  const handleClear = () => {
    setFieldValue('latitude', '')
    setFieldValue('longitude', '')
  }

  return (
    <div className="flex flex-col gap-4">
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        {address || 'Condomínio sem endereço cadastrado.'}
      </span>

      <LocationPicker
        latitude={coordinate(values.latitude)}
        longitude={coordinate(values.longitude)}
        onChange={setPoint}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input name="latitude" label="Latitude" placeholder="-23.5505199" />
        <Input name="longitude" label="Longitude" placeholder="-46.6333094" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          label="Buscar pelo endereço"
          variant="outline"
          type="button"
          onClick={handleSearch}
          disabled={!address || searchingAddress}
          icon={<IconMapSearch size={16} />}
        />

        <Button
          label="Limpar local"
          variant="outline"
          type="button"
          onClick={handleClear}
          disabled={values.latitude === '' && values.longitude === ''}
          icon={<IconTrash size={16} />}
        />
      </div>

      <span className="text-sm" style={{ color: theme.text.opacity }}>
        Arraste o pino ou clique no mapa para ajustar o ponto. Sem coordenadas o
        condomínio continua valendo, mas não aparece no mapa.
      </span>
    </div>
  )
}

/**
 * @param condoId condomínio que está sendo posicionado
 * @param onSaved recarrega a listagem depois de gravar
 */
const ModalCondoLocation: FC<ModalCondoLocationProps> = ({
  condoId,
  open,
  onClose,
  onSaved
}) => {
  const { condo, loadingCondo } = useServicesCondoContext(condoId, undefined, {
    enabled: open,
    revalidateOnFocus: false
  })
  const { putCondoLocation, savingLocation } = useServicesPutCondoLocation()

  const initialValues = useMemo<ILocationFormValues>(
    () => ({
      latitude: condo?.latitude ?? '',
      longitude: condo?.longitude ?? ''
    }),
    [condo]
  )

  const formSubmit = (values: ILocationFormValues) => {
    const latitude = coordinate(values.latitude)
    const longitude = coordinate(values.longitude)

    if ((latitude === undefined) !== (longitude === undefined)) {
      toast.error('Informe latitude e longitude, ou nenhuma das duas.')
      return
    }

    toast
      .promise(putCondoLocation({ condo: condoId, latitude, longitude }), {
        loading: 'Salvando...',
        success: latitude === undefined ? 'Local removido!' : 'Local atualizado!',
        error: 'Não foi possível salvar o local.'
      })
      .then(() => {
        onSaved?.()
        onClose()
      })
  }

  return (
    <ModalContainer open={open} onClose={onClose} title="Editar local" size="xl">
      <FormWrapper
        initialValues={initialValues}
        validationSchema={locationSchema}
        onSubmit={formSubmit}
        onCancel={onClose}
        confirmLabel="Salvar"
        loading={loadingCondo || savingLocation}
        enableReinitialize
      >
        <LocationFields condo={condo} />
      </FormWrapper>
    </ModalContainer>
  )
}

export { ModalCondoLocation }
