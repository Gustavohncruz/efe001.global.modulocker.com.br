import {
  IconBuildingCommunity,
  IconMapPin,
  IconServer,
  IconTruckDelivery
} from '@tabler/icons-react'
import { FormTitle, Input, InputMask, Select, Switch } from '@/components/form'
import { cepMask, cnpjMask } from '@/constants/masks'
import { catalogOptions } from '../helpers'
import type { MaintenanceCatalogs } from '../services'

export const MaintenanceFields = ({
  catalogs
}: {
  catalogs: MaintenanceCatalogs
}) => (
  <>
    <FormTitle title="Condomínio" icon={<IconBuildingCommunity size={20} />} />
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 md:col-span-5">
        <Input name="modulocker.condoDescription" label="Condomínio" />
      </div>
      <div className="col-span-12 md:col-span-3">
        <InputMask name="owner.cnpj" label="CNPJ" mask={cnpjMask} />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Select
          name="modulocker.integratorId"
          label="Integrador"
          searchable
          options={[
            { value: '', label: 'Sem integrador' },
            ...catalogOptions(catalogs.integrators)
          ]}
        />
      </div>
    </div>

    <FormTitle title="Modulocker" icon={<IconServer size={20} />} />
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12">
        <Input name="modulocker.description" label="Modulocker" />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Input name="modulocker.serialNumber" label="Serial Number" />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Select
          name="modulocker.statusId"
          label="Status"
          options={catalogOptions(catalogs.statuses)}
        />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Select
          name="modulocker.protobufferId"
          label="Protobuffer"
          options={catalogOptions(catalogs.protobuffers)}
        />
      </div>
    </div>

    <FormTitle
      title="Entrega e operação"
      icon={<IconTruckDelivery size={20} />}
    />
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 md:col-span-4">
        <Select
          name="delivery.deliverer"
          label="Modo de Entrega"
          options={catalogOptions(catalogs.deliverers)}
        />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Select
          name="delivery.regularDeliveryMode"
          label="Tipo de Entrega"
          options={catalogOptions(catalogs.regularDeliveryModes)}
        />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Input
          name="modulocker.cahtaValidityMinutes"
          label="Validade da Credencial (min)"
          type="number"
          min={0}
        />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Switch
          name="modulocker.automaticApprove"
          label="Aprovação Automática"
        />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Switch
          name="modulocker.allowHandicap"
          label="Permite Acessibilidade"
        />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Switch name="delivery.viewQrCode" label="Visualizar o QR Code" />
      </div>
    </div>

    <FormTitle title="Endereço" icon={<IconMapPin size={20} />} />
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 md:col-span-6">
        <Input name="address.street" label="Logradouro" />
      </div>
      <div className="col-span-12 md:col-span-2">
        <Input name="address.number" label="Número" />
      </div>
      <div className="col-span-12 md:col-span-4">
        <Input name="address.district" label="Bairro" />
      </div>
      <div className="col-span-12 md:col-span-4">
        <InputMask name="address.zipCode" label="CEP" mask={cepMask} />
      </div>
      <div className="col-span-12 md:col-span-8">
        <Select
          name="address.cityId"
          label="Cidade"
          searchable
          options={(catalogs.cities ?? []).map((city) => ({
            value: String(city.id),
            label: city.uf ? `${city.name} - ${city.uf}` : city.name
          }))}
        />
      </div>
    </div>
  </>
)
