/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { IconFileTypeCsv, IconFileTypeXls } from '@tabler/icons-react'
import {
  CustomTable,
  IconButton,
  RefreshButton,
  Search,
  Tooltip
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import { commonHeaders } from '@/helpers/headers'
import { PageTitles } from '@/services/filters'
import { useTheme } from '@/theme'
import type { ContentHeader, PaginationInfo } from '@/types/common'
import type { IMlswRentRow, MlswExportType } from '../../types'
import { customColumns } from '../components'
import { DescriptorFilters } from '../../components'
import { withoutUnknownClauses, withoutUnknownOrder } from '@/helpers/filters'
import {
  useServicesExportRents,
  useServicesSearchRents,
  useServicesRentFilters,
  useServicesRentReferences
} from '../services'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

const rentsHeader: ContentHeader = commonHeaders.mlsw.rents

const MlswRentsList = () => {
  const { theme } = useTheme()

  const { activeFilters, filtersFetched, setSearchPlaceholder } =
    useListingFilters()

  const [filtersOpen, setFiltersOpen] = useState(false)

  const { descriptor } = useServicesRentFilters()
  const { devices, venues, withNames } = useServicesRentReferences()
  const { exportRents, loadingExport } = useServicesExportRents()

  useEffect(() => {
    setSearchPlaceholder('Documento, código da reserva ou serial')
  }, [setSearchPlaceholder])

  /**
   * A cláusula e a ordenação que o índice não conhece ficam de fora: o ec025
   * responde 400 à requisição inteira, e tanto a URL salva de um operador
   * quanto o menu de ordenação (alimentado pelo `/filters`) podem carregar um
   * atributo que a busca não declara.
   */
  const searchFilters = useMemo(
    () =>
      withoutUnknownOrder(
        withoutUnknownClauses(
          activeFilters,
          new Set((descriptor?.filters ?? []).map((filter) => filter.attribute))
        ),
        new Set((descriptor?.orders ?? []).map((order) => order.attribute))
      ),
    [activeFilters, descriptor]
  )

  const { rentsData, rentsInfo, searchRents, loadingRents, refreshingRents } =
    useServicesSearchRents(searchFilters)
  const fetchingRents = loadingRents || refreshingRents

  useDebouncedSearch(searchRents, [searchFilters, filtersFetched])

  const rows = useMemo<IMlswRentRow[]>(
    () => withNames(rentsData),
    [rentsData, withNames]
  )

  // O descritor diz o tipo e os operadores; de qual cadastro sai a opção de um
  // atributo de referência é conhecimento da tela.
  const referenceOptions = useMemo(
    () => ({
      mlswId: devices.map((device) => ({
        value: device.id,
        label: device.description?.toUpperCase() || device.serialNumber
      })),
      venueId: venues.map((venue) => ({ value: venue.id, label: venue.name }))
    }),
    [devices, venues]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (rows.length ? customColumns(theme) : []),
    [rows, theme]
  )

  const handleExport = (type: MlswExportType) =>
    exportRents(type, searchFilters)

  return (
    <ContentWrapper contentHeader={rentsHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => searchRents()}
            refreshing={fetchingRents || loadingExport}
            filters={PageTitles.MLSW_RENTS}
            filtersOpen={filtersOpen}
            onToggleFilters={() => setFiltersOpen((prev) => !prev)}
          />

          <div className="flex items-center gap-1">
            <Tooltip text="Exportar Excel">
              <IconButton onClick={() => handleExport('excel')}>
                <IconFileTypeXls
                  size={18}
                  style={{ color: theme.text.primary }}
                />
              </IconButton>
            </Tooltip>

            <Tooltip text="Exportar CSV">
              <IconButton onClick={() => handleExport('csv')}>
                <IconFileTypeCsv
                  size={18}
                  style={{ color: theme.text.primary }}
                />
              </IconButton>
            </Tooltip>

            <RefreshButton
              onClick={() => searchRents()}
              loading={fetchingRents || loadingExport}
              desktopOnly
            />
          </div>
        </div>

        <DescriptorFilters
          open={filtersOpen}
          descriptor={descriptor}
          referenceOptions={referenceOptions}
          resultsCount={(rentsInfo as PaginationInfo)?.total}
        />

        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Cada reserva abre no lugar, com a trilha do que aconteceu no
          equipamento e quanto tempo levou para chegar ao servidor.
        </span>

        <CustomTable
          columns={columns}
          data={rows}
          loading={fetchingRents}
          paginated={true}
          paginationInfo={rentsInfo}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { MlswRentsList }
