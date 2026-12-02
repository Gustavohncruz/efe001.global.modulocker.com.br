import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { IconBox, IconDatabaseOff } from '@tabler/icons-react'
import {
  EmptyState,
  SelectSheet,
  type SelectSheetOption
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { commonHeaders } from '@/helpers/headers'
import { CrashCollections } from '../components'
import { useServicesGetCrashDevices } from '../services'
import { CRASH_ANALYSIS_PATH } from '../helpers'

const CrashAnalysisList = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>()
  const navigate = useNavigate()

  const { devicesList, loadingDevices } = useServicesGetCrashDevices()

  const deviceOptions = useMemo<SelectSheetOption[]>(
    () =>
      devicesList.map((device) => ({
        value: device.serialNumber,
        title: device.serialNumber,
        subtitle: `${device.mlGroup?.ownerDescription ?? '-'} - ${device.description.toUpperCase()}`,
        online: device.isOnline
      })),
    [devicesList]
  )

  return (
    <ContentWrapper contentHeader={commonHeaders.condominiums.crashAnalysis}>
      <PageContent>
        <div className="flex flex-1 flex-col gap-6">
          <div className="w-full md:w-1/2">
            <SelectSheet
              value={serialNumber}
              options={deviceOptions}
              onChange={(serial) =>
                navigate(`${CRASH_ANALYSIS_PATH}/${serial}`)
              }
              icon={<IconBox size={22} />}
              sheetTitle="Selecionar Modulocker"
              placeholder="Selecione o modulocker"
              searchPlaceholder="Buscar por serial, nome ou descrição..."
              countLabel={(total) => `${total} dispositivos disponíveis`}
              emptyText="Nenhum dispositivo encontrado"
              loading={loadingDevices}
            />
          </div>

          {serialNumber ? (
            <CrashCollections serialNumber={serialNumber} />
          ) : (
            <EmptyState
              className="flex-1"
              message="Não há informações disponíveis"
              icon={<IconDatabaseOff size={40} />}
            />
          )}
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export { CrashAnalysisList }
