import type { FC } from 'react'
import toast from 'react-hot-toast'
import { Input, Select } from '@/components/form'
import { ModalContainer } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type {
  INetworkAsset,
  ISaveNetworkAssetPayload
} from '@/pages/network-devices/types'
import { assetSchema } from '../schema'
import { useServicesSaveAsset } from '../services'
import { assetKindLabel, assetStatusLabel } from './labels'

interface ModalSaveAssetProps {
  asset: INetworkAsset | null
  open: boolean
  onClose: () => void
  onSaved: () => void
}

const kindOptions = Object.entries(assetKindLabel).map(([value, label]) => ({
  label,
  value
}))

const statusOptions = Object.entries(assetStatusLabel).map(
  ([value, label]) => ({ label, value })
)

/**
 * @param asset `null` para cadastrar, o equipamento para editar
 * @param onSaved recarrega a listagem depois de gravar
 */
const ModalSaveAsset: FC<ModalSaveAssetProps> = ({
  asset,
  open,
  onClose,
  onSaved
}) => {
  const { theme } = useTheme()

  const { saveAsset, savingAsset } = useServicesSaveAsset(asset?.id)

  const initialValues = {
    kind: asset?.kind ?? 'router',
    brand: asset?.brand ?? '',
    model: asset?.model ?? '',
    assetTag: asset?.assetTag ?? '',
    serialNumber: asset?.serialNumber ?? '',
    status: asset?.status ?? 'stock',
    notes: asset?.notes ?? ''
  }

  const formSubmit = (values: typeof initialValues) => {
    const payload = Object.fromEntries(
      Object.entries(values).filter(([, value]) => value !== '')
    ) as unknown as ISaveNetworkAssetPayload

    toast
      .promise(saveAsset({ data: payload }), {
        loading: 'Salvando...',
        success: asset ? 'Equipamento atualizado!' : 'Equipamento cadastrado!'
      })
      .then(() => {
        onSaved()
        onClose()
      })
      .catch(() => undefined)
  }

  return (
    <ModalContainer
      open={open}
      onClose={onClose}
      title={asset ? 'Editar equipamento' : 'Novo equipamento'}
    >
      <FormWrapper
        initialValues={initialValues}
        validationSchema={assetSchema}
        onSubmit={formSubmit}
        onCancel={onClose}
        confirmLabel="Salvar"
        loading={savingAsset}
        enableReinitialize
      >
        <Select name="kind" label="Tipo" required options={kindOptions} />

        <Input name="brand" label="Marca" placeholder="Mikrotik" />

        <Input name="model" label="Modelo" placeholder="hEX S" />

        <Input name="assetTag" label="Patrimônio" />

        <Input name="serialNumber" label="Série do fabricante" />

        <Select name="status" label="Situação" options={statusOptions} />

        <Input name="notes" label="Observação" />

        <span className="text-sm" style={{ color: theme.text.opacity }}>
          A situação é declarada, e não deduzida de estar ou não no diagrama: um
          equipamento pode estar em manutenção sem ter saído da topologia, ou
          reservado em estoque para um local.
        </span>
      </FormWrapper>
    </ModalContainer>
  )
}

export { ModalSaveAsset }
