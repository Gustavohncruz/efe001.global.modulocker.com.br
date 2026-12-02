/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import { AddItemButton, CustomTable, RefreshButton } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import type { ContentHeader } from '@/types/common'
import { RESIDENT_ENROLLS_TEXTS as T } from '../constants/texts'
import { customColumns, PreEnrollContextMenu } from '../components'
import { useServicesGetPreEnrolls } from '../services'
import { useServicesCondoContext } from '../../helpers/condo-context'
import { useCurrentPathWithFilters, useOriginPath } from '@/hooks/useOriginPath'

const CONDO_LIST_PATH = '/condominiums/condominiums'

const ResidentEnrollsList = () => {
  const { condominiumId = '' } = useParams<{ condominiumId: string }>()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const condoListPath = useOriginPath(CONDO_LIST_PATH)

  const {
    preEnrollsData,
    getPreEnrolls,
    loadingPreEnrolls,
    refreshingPreEnrolls
  } = useServicesGetPreEnrolls(condominiumId)
  const fetchingPreEnrolls = loadingPreEnrolls || refreshingPreEnrolls

  const { condoName, condoPlatform, condoEnrollMode, loadingCondo } =
    useServicesCondoContext(condominiumId)
  const isLegacyCondo = condoPlatform !== 'new'

  const addPath = isLegacyCondo
    ? `/condominiums/condominiums/legacy-complements/add/${condominiumId}`
    : `/condominiums/condominiums/resident-enrolls/add/${condominiumId}`

  const data = useMemo(() => preEnrollsData ?? [], [preEnrollsData])

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data.length ? customColumns() : []),
    [data]
  )

  const header: ContentHeader = childHeader(
    commonHeaders.condominiums.residents,
    {
      title: T.form.title,
      goBack: condoListPath,
      crumb: condoName || undefined
    }
  )

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="mb-3.5 flex flex-col items-end justify-end gap-2">
          {!loadingCondo && condoEnrollMode !== 'direct' && (
            <AddItemButton
              label={T.list.add}
              onClick={() => navigate(addPath, { state: { from: origin } })}
            />
          )}
          <RefreshButton
            onClick={() => getPreEnrolls()}
            loading={fetchingPreEnrolls}
          />
        </div>

        <CustomTable
          columns={columns}
          data={data}
          loading={fetchingPreEnrolls}
          paginated
          renderRowAction={(row) => (
            <PreEnrollContextMenu
              data={row.original}
              condominiumId={condominiumId}
            />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ResidentEnrollsList }
