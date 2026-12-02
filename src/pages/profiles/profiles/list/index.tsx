/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  CustomTable,
  RefreshButton,
  Search
} from '@/components/common'
import { PageTitles } from '@/services/filters'
import type { ContentHeader } from '@/types/common'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useTheme } from '@/theme'
import { customColumns, ProfileContextMenu } from '../components'
import { useServicesProfilesWithResources } from '../services'

const profilesHeader: ContentHeader = commonHeaders.profiles.profiles

const ProfilesList = () => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()

  const { profilesData, getProfiles, loadingProfiles, refreshingProfiles } =
    useServicesProfilesWithResources()
  const fetchingProfiles = loadingProfiles || refreshingProfiles

  const columns = useMemo<ColumnDef<any>[]>(
    () => (profilesData.length ? customColumns(theme) : []),
    [profilesData, theme]
  )

  return (
    <ContentWrapper contentHeader={profilesHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => getProfiles()}
            refreshing={fetchingProfiles}
            filters={PageTitles.PROFILES}
            noFilterButton
            noSortByButton
            noSearchInput
          />
          <AddItemButton
            onClick={() => navigate('add', { state: { from: origin } })}
          />
        </div>
        <div className="flex w-full items-center justify-end">
          <RefreshButton
            onClick={() => getProfiles()}
            loading={fetchingProfiles}
            desktopOnly
          />
        </div>
        <CustomTable
          columns={columns}
          data={profilesData}
          loading={fetchingProfiles}
          paginated={true}
          renderRowAction={(row) => (
            <ProfileContextMenu data={row.original} refetch={getProfiles} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ProfilesList }
