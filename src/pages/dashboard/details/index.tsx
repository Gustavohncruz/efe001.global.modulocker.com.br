import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { CondominiumCard, EventHistory } from './components'
import { deconverter } from '@/helpers/crypto'
import { childHeader, commonHeaders } from '@/helpers/headers'

const detailsHeader = childHeader(commonHeaders.dashboard.events, {
  title: 'Detalhes',
  goBack: '/dashboards/park/offline'
})

const Details = () => {
  const { condominium } = useParams<{ condominium: string }>()

  const condoData = useMemo(() => {
    if (!condominium) return null
    try {
      return JSON.parse(deconverter(condominium))
    } catch {
      return null
    }
  }, [condominium])

  return (
    <ContentWrapper contentHeader={detailsHeader}>
      <PageContent>
        <CondominiumCard data={condoData} />
        <EventHistory mlId={condoData?.mlId} />
      </PageContent>
    </ContentWrapper>
  )
}

export default Details
