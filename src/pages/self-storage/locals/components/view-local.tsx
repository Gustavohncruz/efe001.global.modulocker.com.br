import { IconBuildingWarehouse, IconDirections } from '@tabler/icons-react'
import { FormTitle } from '@/components/form'
import { useTheme } from '@/theme'
import type { LocalDetail } from '../types'

interface ViewLocalProps {
  local?: LocalDetail
}

const ViewItem = ({ label, value }: { label: string; value?: string }) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm uppercase" style={{ color: theme.text.opacity }}>
        {label}
      </span>
      <span className="uppercase">{value || '-'}</span>
    </div>
  )
}

/** Visualização somente leitura do local (perfil gvowner). */
const ViewLocal = ({ local }: ViewLocalProps) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-col gap-6 w-full lg:w-4/5 self-center">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <ViewItem label="Empresa" value={local?.ownerName} />
        </div>
        <div className="sm:col-span-6">
          <ViewItem label="Nome" value={local?.name} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <FormTitle title="Endereço" icon={<IconDirections size={20} />} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <ViewItem label="CEP" value={local?.address?.zipcode} />
          </div>
          <div className="sm:col-span-6">
            <ViewItem label="Logradouro" value={local?.address?.street} />
          </div>
          <div className="sm:col-span-2">
            <ViewItem label="Número" value={local?.address?.number} />
          </div>
          <div className="sm:col-span-4">
            <ViewItem label="Complemento" value={local?.address?.complement} />
          </div>
          <div className="sm:col-span-6">
            <ViewItem label="Bairro" value={local?.address?.neighborhood} />
          </div>
          <div className="sm:col-span-2">
            <ViewItem label="Estado" value={local?.address?.uf} />
          </div>
        </div>
      </div>

      {!!local?.maxConcurrentReservations && (
        <ViewItem
          label="Locações simultâneas por pessoa"
          value={String(local.maxConcurrentReservations)}
        />
      )}

      <div className="flex flex-col gap-3">
        <FormTitle
          title="Modulockers"
          icon={<IconBuildingWarehouse size={20} />}
        />
        {local?.modulockers?.length ? (
          local.modulockers.map((item) => (
            <div
              key={item.mlId}
              className="grid grid-cols-1 gap-4 rounded-md border border-solid p-4 sm:grid-cols-12"
              style={{ borderColor: theme.border.secondary }}
            >
              <div className="sm:col-span-3">
                <ViewItem label="Modulocker" value={item.modulocker} />
              </div>
              <div className="sm:col-span-3">
                <ViewItem label="Nr. de Série" value={item.serialNumber} />
              </div>
              <div className="sm:col-span-3">
                <ViewItem label="Descrição" value={item.description} />
              </div>
              <div className="sm:col-span-3">
                <ViewItem label="Operação" value={item.operation} />
              </div>
            </div>
          ))
        ) : (
          <span style={{ color: theme.text.opacity }}>
            Nenhum modulocker vinculado.
          </span>
        )}
      </div>
    </div>
  )
}

export { ViewLocal }
