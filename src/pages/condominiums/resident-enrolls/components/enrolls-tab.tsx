/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import { CustomTable, RowOptions } from '@/components/common'
import { IconEye } from '@tabler/icons-react'
import { useListingFilters } from '@/contexts/filters-context'
import {
  omitKeys,
  withoutUnknownClauses,
  withoutUnknownOrder
} from '@/helpers/filters'
import { useGetFiltersAndOrders, PageTitles } from '@/services/filters'
import type { IPreEnrollSummary } from '../../types'
import { customColumns } from './custom-columns'
import { EnrollFilters } from './enroll-filters'
import { useServicesSearchPreEnrolls } from '../services'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

const CONDO_CLAUSE = 'preEnrollCondoId[eq]'

const DEFAULT_ORDER = { 'order[desc]': 'preEnrollCreatedAt' }

interface EnrollsTabProps {
  /** Com condomínio, a busca fica restrita aos convites dele. */
  condoId?: string
  filtersOpen?: boolean
}

/**
 * A aba de convites da listagem de destinatários, pela busca do ec025.
 */
const EnrollsTab: FC<EnrollsTabProps> = ({ condoId, filtersOpen = false }) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { activeFilters, filtersFetched } = useListingFilters()

  const { data: descriptor } = useGetFiltersAndOrders(
    PageTitles.CONDO_RESIDENT_ENROLLS
  )

  const { filters, orders } = (descriptor ?? {}) as {
    filters?: { attribute: string }[]
    orders?: { attribute: string }[]
  }

  /**
   * A cláusula e a ordenação que o índice não conhece ficam de fora: o ec025
   * responde 400 à requisição inteira, e a URL salva de um operador pode
   * carregar um atributo que a busca não declara.
   */
  const searchFilters = useMemo(() => {
    const known = withoutUnknownOrder(
      withoutUnknownClauses(
        activeFilters,
        new Set((filters ?? []).map((filter: any) => filter.attribute))
      ),
      new Set((orders ?? []).map((order: any) => order.attribute))
    )

    const hasOrder = Object.keys(known).some((key) => key.startsWith('order['))

    return {
      ...omitKeys(known, ['search']),
      ...(!hasOrder && DEFAULT_ORDER),
      ...(condoId && { [CONDO_CLAUSE]: condoId })
    }
  }, [activeFilters, filters, orders, condoId])

  const {
    preEnrollsData,
    preEnrollsInfo,
    searchPreEnrolls,
    loadingSearch,
    refreshingSearch
  } = useServicesSearchPreEnrolls(searchFilters)

  useDebouncedSearch(searchPreEnrolls, [searchFilters, filtersFetched])

  const rows = useMemo<IPreEnrollSummary[]>(
    () => preEnrollsData ?? [],
    [preEnrollsData]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (rows.length ? customColumns() : []),
    [rows]
  )

  return (
    <>
      <EnrollFilters open={filtersOpen} resultsCount={preEnrollsInfo?.total} />
      <CustomTable
        columns={columns}
        data={rows}
        loading={loadingSearch || refreshingSearch}
        paginated
        paginationInfo={preEnrollsInfo}
        renderRowAction={(row) => (
          <RowOptions
            items={[
              {
                Icon: <IconEye size={14} />,
                label: 'Acompanhar',
                fn: () =>
                  navigate(
                    `/condominiums/condominiums/resident-enrolls/${row.original.condo?.id}/detail/${row.original.id}`,
                    { state: { from: origin } }
                  )
              }
            ]}
          />
        )}
      />
    </>
  )
}

export { EnrollsTab }
