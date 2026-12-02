import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  AddItemButton,
  CardList,
  RefreshButton,
  Search,
  type FilterPillOption
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { useLoginStore } from '@/store'
import { useAgentAccess } from '../hooks'
import type { INewAgentResponse } from '../../types'
import { useGetAgentsService } from '../services'
import { AgentCard } from '../components'
import {
  useServicesCondoAdmin,
  useServicesCondoContext
} from '../../helpers/condo-context'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters, useOriginPath } from '@/hooks/useOriginPath'

const LIST_PATH = '/condominiums/condominiums'

const STATE_PILLS: FilterPillOption[] = [
  { label: 'Ativos', attribute: 'state', operator: 'eq', value: '0' },
  { label: 'Inativos', attribute: 'state', operator: 'eq', value: '1' },
  { label: 'Bloqueados', attribute: 'state', operator: 'eq', value: '3' }
]

const agentsHeader = (goBack: string, condo?: string): ContentHeader => ({
  ...commonHeaders.condominiums.agents,
  breadcrumbs: condo ? ['Condomínios', condo] : ['Condomínios'],
  goBack
})

const AgentsList = () => {
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const condoListPath = useOriginPath(LIST_PATH)
  const { activeFilters } = useListingFilters()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { user } = useLoginStore()
  const { isDevops, isSupport } = useAgentAccess()

  const { adminData, loadingAdmin } = useServicesCondoAdmin(condominiumId)
  const isAdmin = useMemo(
    () => Boolean(user?.id) && adminData?.userId === user?.id,
    [adminData, user?.id]
  )

  const { agentsData, agentsInfo, getAgents, loadingAgents, refreshingAgents } =
    useGetAgentsService(activeFilters, undefined, condominiumId)

  const data = useMemo(
    () => ({
      list: ((agentsData as INewAgentResponse[]) || []).map((agent) => ({
        ...agent,
        isAdmin
      })),
      info: agentsInfo
    }),
    [agentsData, agentsInfo, isAdmin]
  )

  const patchAgent = (id: string, patch: Partial<INewAgentResponse>) =>
    getAgents(
      (current: { data?: INewAgentResponse[] } | undefined) =>
        current && {
          ...current,
          data: current.data?.map((agent) =>
            agent.id === id ? { ...agent, ...patch } : agent
          )
        },
      { revalidate: false }
    )

  const { condoName } = useServicesCondoContext(condominiumId)

  const loading = loadingAgents || loadingAdmin
  const fetchingAgents = loading || refreshingAgents

  const hasMasterAdmin = useMemo(
    () => data.list.some((agent) => agent.masterAdmin),
    [data.list]
  )

  const canManage = useMemo(() => {
    if (isAdmin || isDevops) return true
    if (isSupport) return !hasMasterAdmin
    if (loadingAgents) return true
    return false
  }, [isAdmin, isDevops, isSupport, hasMasterAdmin, loadingAgents])

  return (
    <ContentWrapper contentHeader={agentsHeader(condoListPath, condoName)}>
      <PageContent>
        <div className="flex items-end justify-between gap-2">
          <Search
            onRefresh={() => getAgents()}
            noSearchInput
            filterMode="text"
            orderbyMode="text"
            refreshing={fetchingAgents}
            filters={PageTitles.CONDO_AGENTS}
            filterPills={{ options: STATE_PILLS, required: true }}
          />

          <div className="flex flex-col items-end gap-2">
            {canManage && (
              <>
                <div className="flex flex-col gap-2 md:flex-row">
                  <AddItemButton
                    label="+ Telefone"
                    permission={['backoffice', 'condomanager']}
                    onClick={() =>
                      navigate(
                        `/condominiums/condominiums/agents/phone/${condominiumId}`,
                        { state: { from: origin } }
                      )
                    }
                  />
                  <AddItemButton
                    label="+ Agente"
                    permission={['backoffice', 'condomanager']}
                    onClick={() =>
                      navigate(
                        `/condominiums/condominiums/agents/add/${condominiumId}`,
                        { state: { from: origin } }
                      )
                    }
                  />
                </div>
              </>
            )}
            <div className="flex w-full items-center justify-end">
              <RefreshButton
                onClick={() => getAgents()}
                loading={fetchingAgents}
                desktopOnly
              />
            </div>
          </div>
        </div>

        <CardList<INewAgentResponse & { isAdmin?: boolean }>
          skeletonCount={Number(activeFilters.limit) || undefined}
          data={data.list}
          loading={fetchingAgents}
          paginationInfo={data.info}
          renderCard={(agent) => (
            <AgentCard data={agent} refetch={getAgents} onPatch={patchAgent} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { AgentsList }
