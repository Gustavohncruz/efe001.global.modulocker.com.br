import { IconBlocks, IconDeviceDesktopAnalytics } from '@tabler/icons-react'
import { FormTitle } from '@/components/form'
import { useTheme } from '@/theme'
import { formatConnection, formatModulockerStatus } from '../transformers'
import type { IModulockerResponse } from '../../types'

interface ViewModulockerProps {
  modulocker?: IModulockerResponse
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

/** Visualização somente leitura do modulocker (detalhe). */
const ViewModulocker = ({ modulocker }: ViewModulockerProps) => {
  const { theme } = useTheme()
  const modules = modulocker?.modules ?? []
  const boxesCount = modules.reduce(
    (total, module) => total + (module.boxes?.length ?? 0),
    0
  )

  return (
    <div className="flex flex-col gap-6 w-full lg:w-4/5 self-center">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <ViewItem label="Descrição" value={modulocker?.description} />
        </div>
        <div className="sm:col-span-3">
          <ViewItem label="Modelo" value={modulocker?.code} />
        </div>
        <div className="sm:col-span-3">
          <ViewItem label="Número de Série" value={modulocker?.serialNumber} />
        </div>
        <div className="sm:col-span-3">
          <ViewItem
            label="Status"
            value={formatModulockerStatus(modulocker?.state)}
          />
        </div>
        <div className="sm:col-span-3">
          <ViewItem
            label="Conexão"
            value={formatConnection(modulocker?.online)}
          />
        </div>
        <div className="sm:col-span-3">
          <ViewItem
            label="TEF"
            value={modulocker?.useElginPayment ? 'Habilitado' : 'Desabilitado'}
          />
        </div>
        <div className="sm:col-span-3">
          <ViewItem
            label="Template"
            value={modulocker?.template?.description || modulocker?.template?.code}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <FormTitle
          title="Módulos"
          icon={<IconDeviceDesktopAnalytics size={20} />}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <ViewItem label="Total de módulos" value={String(modules.length)} />
          </div>
          <div className="sm:col-span-3">
            <ViewItem label="Total de boxes" value={String(boxesCount)} />
          </div>
        </div>

        {modules.length ? (
          modules.map((module) => (
            <div
              key={module.id}
              className="grid grid-cols-1 gap-4 rounded-md border border-solid p-4 sm:grid-cols-12"
              style={{ borderColor: theme.border.secondary }}
            >
              <div className="sm:col-span-4">
                <ViewItem label="Módulo" value={module.code} />
              </div>
              <div className="sm:col-span-5">
                <ViewItem label="Descrição" value={module.description} />
              </div>
              <div className="sm:col-span-3">
                <ViewItem
                  label="Boxes"
                  value={String(module.boxes?.length ?? 0)}
                />
              </div>
            </div>
          ))
        ) : (
          <span
            className="flex items-center gap-2"
            style={{ color: theme.text.opacity }}
          >
            <IconBlocks size={16} /> Nenhum módulo cadastrado.
          </span>
        )}
      </div>
    </div>
  )
}

export { ViewModulocker }
