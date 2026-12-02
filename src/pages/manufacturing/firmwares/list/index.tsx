import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataTable,
  FilterPills,
  RefreshButton,
  Search,
  type FilterPillOption
} from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import {
  ARTIFACT_DEVICE_TYPE_ORDER,
  artifactDeviceTypeLabel,
  type IArtifact
} from '../../types'
import { useServicesGetArtifacts } from '../services'
import { firmwareColumns, FirmwareDownloadButton } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const firmwaresHeader: ContentHeader = commonHeaders.manufacturing.firmwares

const deviceTypePill = (type: string): FilterPillOption => ({
  label: artifactDeviceTypeLabel(type),
  attribute: 'deviceType',
  operator: 'eq',
  value: type
})

const FirmwaresList = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()

  const {
    artifactsData,
    artifactsInfo,
    getArtifacts,
    isLoading,
    isValidating
  } = useServicesGetArtifacts(activeFilters)
  const fetching = isLoading || isValidating

  const columns = useMemo(() => firmwareColumns(theme), [theme])

  // As pílulas vêm do catálogo canônico, não da página carregada: derivar da
  // lista faria a própria pílula sumir assim que o filtro fosse aplicado, e
  // esconderia o tipo que ainda não tem release. Tipo só do backend entra no fim.
  const deviceTypePills = useMemo<FilterPillOption[]>(() => {
    const known = new Set<string>(ARTIFACT_DEVICE_TYPE_ORDER)
    const extras = new Set<string>()

    ;((artifactsData ?? []) as IArtifact[]).forEach((artifact) => {
      if (artifact.deviceType && !known.has(artifact.deviceType))
        extras.add(artifact.deviceType)
    })

    return [...ARTIFACT_DEVICE_TYPE_ORDER, ...Array.from(extras).sort()].map(
      deviceTypePill
    )
  }, [artifactsData])

  return (
    <ContentWrapper contentHeader={firmwaresHeader}>
      <PageContent>
        <div className="flex items-start mb-3.5 gap-2">
          <Search
            onRefresh={() => getArtifacts()}
            refreshing={fetching}
            filters={PageTitles.MANUFACTURING_FIRMWARES}
          />
        </div>

        <div className="flex justify-between mb-3.5">
          <FilterPills options={deviceTypePills} allLabel="Todos" />
          <RefreshButton
            onClick={() => getArtifacts()}
            loading={fetching}
            desktopOnly
          />
        </div>

        <DataTable
          columns={columns}
          data={artifactsData ?? []}
          getRowKey={(artifact) => artifact.id}
          loading={fetching}
          minWidth={1000}
          paginated
          paginationInfo={artifactsInfo}
          onRowClick={(artifact) =>
            navigate(`/fabricacao/firmwares/${artifact.id}`, {
              state: { from: origin }
            })
          }
          renderRowAction={(artifact) => (
            <FirmwareDownloadButton data={artifact} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { FirmwaresList }
