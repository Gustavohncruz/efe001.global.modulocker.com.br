import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { IconBox, IconWifi, IconWifiOff } from '@tabler/icons-react'
import {
  Accordion,
  CodeValue,
  FunctionalButton,
  SelectSheet,
  Tooltip,
  type SelectSheetOption
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import type { ICondoModulockerResponse } from '@/pages/condominiums/types'
import { useGetDevicesServices } from '../services'
import { FunctionalityView } from '../functionalities'
import { useCommandButtons, useCommandMethods } from '../transformers'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'

const COMMANDS_PATH = '/condominiums/commands'

const commandsHeader: ContentHeader = commonHeaders.condominiums.commands

const deviceMeta = (device: ICondoModulockerResponse): string => {
  const boxes = device.modules.reduce(
    (total, module) => total + (module.boxes?.length ?? 0),
    0
  )
  return `${boxes} boxes · ${device.modules.length} módulo · ${device.isOnline ? 'online' : 'offline'}`
}

const CommandsList = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>()
  const navigate = useNavigate()
  const { isMobile } = useTheme()

  const { devicesList, devicesLoading } = useGetDevicesServices()

  const devices = useMemo(() => devicesList ?? [], [devicesList])

  const deviceOptions = useMemo<SelectSheetOption[]>(
    () =>
      devices.map((device) => ({
        value: device.serialNumber,
        title: device.serialNumber,
        subtitle: `${device.mlGroup?.ownerDescription ?? '-'} - ${device.description.toUpperCase()}`,
        meta: deviceMeta(device),
        online: device.isOnline
      })),
    [devices]
  )

  const selectedDevice = useMemo(
    () => devices.find((device) => device.serialNumber === serialNumber),
    [devices, serialNumber]
  )

  const condoId = selectedDevice?.mlGroup?.ownerId ?? ''
  const isOnline = selectedDevice?.isOnline ?? false

  const methods = useCommandMethods(serialNumber ?? '', condoId)
  const { filteredButtons } = useCommandButtons(serialNumber, methods)

  const activeButton = filteredButtons.find(
    (button) => !!button.view && methods.currentView === button.view
  )

  const buttonsGrid = (
    <div className="my-3 flex w-full flex-wrap justify-center gap-2 md:justify-start">
      {filteredButtons.map((button, idx) => (
        <div className="flex justify-center" key={idx}>
          <FunctionalButton
            label={button.label}
            Icon={button.Icon}
            fn={button.fn}
            disabled={button.disabled}
            active={button === activeButton}
          />
        </div>
      ))}
    </div>
  )

  return (
    <>
      <ContentWrapper contentHeader={commandsHeader}>
        <PageContent>
          <div className="flex flex-col gap-4">
            <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="w-full md:w-1/2">
                <SelectSheet
                  value={serialNumber}
                  options={deviceOptions}
                  onChange={(serial) => navigate(`${COMMANDS_PATH}/${serial}`)}
                  icon={<IconBox size={22} />}
                  sheetTitle="Selecionar Modulocker"
                  placeholder="Selecione o modulocker"
                  searchPlaceholder="Buscar por serial, nome ou descrição..."
                  countLabel={(total) => `${total} dispositivos disponíveis`}
                  emptyText="Nenhum dispositivo encontrado"
                  loading={devicesLoading}
                />
              </div>

              {serialNumber && (
                <div className="flex items-center justify-end gap-2">
                  {selectedDevice && (
                    <Tooltip text={isOnline ? 'Online' : 'Offline'}>
                      <span
                        className={`flex items-center ${isOnline ? 'text-green-500' : 'text-gray-400'}`}
                      >
                        {isOnline ? (
                          <IconWifi size={20} />
                        ) : (
                          <IconWifiOff size={20} />
                        )}
                      </span>
                    </Tooltip>
                  )}
                  <CodeValue valueType="copy">{serialNumber}</CodeValue>
                </div>
              )}
            </div>

            <div>
              {isMobile && activeButton ? (
                <Accordion
                  key={methods.currentView}
                  title={
                    <FunctionalButton
                      size="medium"
                      Icon={activeButton.Icon}
                      fn={activeButton.fn}
                      active
                    />
                  }
                >
                  {buttonsGrid}
                </Accordion>
              ) : (
                buttonsGrid
              )}
            </div>

            <div>
              {serialNumber && (
                <FunctionalityView
                  view={methods.currentView}
                  serialNumber={serialNumber}
                  condoId={condoId}
                />
              )}
            </div>
          </div>
        </PageContent>
      </ContentWrapper>
      {methods.modal}
    </>
  )
}

export { CommandsList }
