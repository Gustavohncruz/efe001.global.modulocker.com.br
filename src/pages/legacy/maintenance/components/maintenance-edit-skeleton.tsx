import type { JSX } from 'react'
import {
  IconBuildingCommunity,
  IconLayoutGrid,
  IconListDetails,
  IconMapPin,
  IconServer,
  IconTruckDelivery
} from '@tabler/icons-react'
import {
  DataTable,
  FieldCard,
  SkeletonBlock,
  type DataTableColumn
} from '@/components/common'
import { FormTitle, Label } from '@/components/form'

type SkeletonField = {
  label: string
  span: string
  kind?: 'input' | 'switch'
}

type SkeletonSection = {
  title: string
  icon: JSX.Element
  fields: SkeletonField[]
}

const SECTIONS: SkeletonSection[] = [
  {
    title: 'Condomínio',
    icon: <IconBuildingCommunity size={20} />,
    fields: [
      { label: 'Condomínio', span: 'md:col-span-5' },
      { label: 'CNPJ', span: 'md:col-span-3' },
      { label: 'Integrador', span: 'md:col-span-4' }
    ]
  },
  {
    title: 'Modulocker',
    icon: <IconServer size={20} />,
    fields: [
      { label: 'Modulocker', span: '' },
      { label: 'Serial Number', span: 'md:col-span-4' },
      { label: 'Status', span: 'md:col-span-4' },
      { label: 'Protobuffer', span: 'md:col-span-4' }
    ]
  },
  {
    title: 'Entrega e operação',
    icon: <IconTruckDelivery size={20} />,
    fields: [
      { label: 'Modo de Entrega', span: 'md:col-span-4' },
      { label: 'Tipo de Entrega', span: 'md:col-span-4' },
      { label: 'Validade da Credencial (min)', span: 'md:col-span-4' },
      { label: 'Aprovação Automática', span: 'md:col-span-4', kind: 'switch' },
      {
        label: 'Permite Acessibilidade',
        span: 'md:col-span-4',
        kind: 'switch'
      },
      { label: 'Visualizar o QR Code', span: 'md:col-span-4', kind: 'switch' }
    ]
  },
  {
    title: 'Endereço',
    icon: <IconMapPin size={20} />,
    fields: [
      { label: 'Logradouro', span: 'md:col-span-6' },
      { label: 'Número', span: 'md:col-span-2' },
      { label: 'Bairro', span: 'md:col-span-4' },
      { label: 'CEP', span: 'md:col-span-4' },
      { label: 'Cidade', span: 'md:col-span-8' }
    ]
  }
]

const SUMMARY = [
  { label: 'ID', span: 'col-span-6 md:col-span-2' },
  { label: 'Site', span: 'col-span-6 md:col-span-3' },
  { label: 'UUID', span: 'col-span-12 md:col-span-7' },
  { label: 'Instalação', span: 'col-span-12 md:col-span-4' },
  { label: 'Ativação', span: 'col-span-12 md:col-span-4' },
  { label: 'Desinstalação', span: 'col-span-12 md:col-span-4' }
]

const column = (
  id: string,
  header: string,
  width?: number,
  align?: 'center'
): DataTableColumn<never> => ({ id, header, width, align, cell: () => null })

const COMPLEMENT_COLUMNS = [
  column('order', 'Ordem', 80, 'center'),
  column('name', 'Descrição')
]

const BOX_COLUMNS = [
  column('tag', 'Box', 80, 'center'),
  column('parameter', 'Parâmetro'),
  column('column', 'Coluna', 90, 'center'),
  column('row', 'Linha', 90, 'center'),
  column('size', 'Tamanho', 100, 'center')
]

const FieldSkeleton = ({ label, span, kind = 'input' }: SkeletonField) => (
  <div className={`col-span-12 ${span}`}>
    {kind === 'switch' ? (
      <div className="flex items-center gap-2">
        <SkeletonBlock className="h-4 w-10 rounded-full" />
        <Label label={label} />
      </div>
    ) : (
      <div className="flex flex-col">
        <Label label={label} />
        <SkeletonBlock className="h-[38px] w-full rounded-md" />
      </div>
    )}
  </div>
)

export const MaintenanceEditSkeleton = () => (
  <div data-testid="maintenance-edit-skeleton" className="flex flex-col gap-6">
    <div className="grid w-full grid-cols-12 gap-3 self-center lg:w-4/5">
      {SUMMARY.map(({ label, span }) => (
        <div key={label} className={span}>
          <FieldCard label={label} value={null} loading />
        </div>
      ))}
    </div>

    <div className="flex w-full animate-pulse flex-col gap-6 self-center lg:w-4/5">
      {SECTIONS.map((section) => (
        <div key={section.title} className="flex flex-col gap-6">
          <FormTitle title={section.title} icon={section.icon} />
          <div className="grid grid-cols-12 gap-4">
            {section.fields.map((field) => (
              <FieldSkeleton key={field.label} {...field} />
            ))}
          </div>
        </div>
      ))}

      <FormTitle title="Complementos" icon={<IconListDetails size={20} />} />
      <DataTable<never>
        data={[]}
        getRowKey={() => ''}
        columns={COMPLEMENT_COLUMNS}
        loading
        skeletonCount={3}
        paginated={false}
        minWidth={0}
        headerAction={
          <SkeletonBlock className="ml-auto h-7 w-7 rounded-full" />
        }
      />

      <FormTitle title="Armários" icon={<IconLayoutGrid size={20} />} />
      <div className="flex gap-1 overflow-hidden px-2 py-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonBlock
            key={index}
            className="h-[322px] w-[180px] shrink-0 rounded-sm"
          />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {['Armário', 'Modelo', 'Bridge'].map((label) => (
          <FieldCard key={label} label={label} value={null} loading />
        ))}
      </div>
      <DataTable<never>
        data={[]}
        getRowKey={() => ''}
        columns={BOX_COLUMNS}
        loading
        skeletonCount={6}
        paginated={false}
        minWidth={560}
      />

      <div className="flex justify-end gap-3 pt-2">
        <SkeletonBlock className="h-[38px] w-[110px] rounded-md" />
        <SkeletonBlock className="h-[38px] w-[110px] rounded-md" />
      </div>
    </div>
  </div>
)
