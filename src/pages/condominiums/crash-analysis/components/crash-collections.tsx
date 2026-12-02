import type { FC } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconBug } from '@tabler/icons-react'
import { CardList, RefreshButton, SectionTitle } from '@/components/common'
import { Button } from '@/components/form'
import { FiltersProvider, useListingFilters } from '@/contexts/filters-context'
import type { ICrashCollection, TCrashApp } from '../../types'
import {
  useServicesGetCrashCollections,
  useServicesRequestCrashCollection
} from '../services'
import { CRASH_ANALYSIS_PATH } from '../helpers'
import { CollectionCard } from './collection-card'

interface CrashCollectionsProps {
  serialNumber: string
}

const CrashCollectionsContent: FC<CrashCollectionsProps> = ({
  serialNumber
}) => {
  const navigate = useNavigate()
  const { search } = useLocation()
  const { activeFilters } = useListingFilters()

  const fromSelfStorage =
    new URLSearchParams(search).get('deviceType') === 'selfStorage'
  const app: TCrashApp | undefined = fromSelfStorage
    ? 'self-storage'
    : undefined

  const {
    collections,
    collectionsInfo,
    getCollections,
    loadingCollections,
    refreshingCollections
  } = useServicesGetCrashCollections({
    serialNumber,
    offset: Number(activeFilters.offset) || 0,
    limit: Number(activeFilters.limit) || 0
  })

  const { requestCollection, requestingCollection } =
    useServicesRequestCrashCollection()

  const fetchingCollections = loadingCollections || refreshingCollections

  const openCollection = (collection: ICrashCollection) =>
    navigate(
      `${CRASH_ANALYSIS_PATH}/${serialNumber}/${collection.id}${fromSelfStorage ? '?deviceType=selfStorage' : ''}`
    )

  const handleCollect = () => {
    toast
      .promise(requestCollection(serialNumber, app), {
        loading: 'Pedindo a coleta...',
        success: 'Coleta agendada. Ela roda em segundo plano.',
        error: 'Falha ao pedir a coleta.'
      })
      .then(() => getCollections())
      .catch(() => undefined)
  }

  return (
    <div className="flex flex-col gap-3">
      <SectionTitle
        title="Coletas"
        action={
          <div className="flex items-center gap-2">
            <Button
              label="Coletar agora"
              icon={<IconBug size={18} />}
              disabled={requestingCollection}
              onClick={handleCollect}
            />
            <RefreshButton
              onClick={() => getCollections()}
              loading={fetchingCollections}
            />
          </div>
        }
      />

      <CardList<ICrashCollection>
        data={collections}
        loading={fetchingCollections}
        paginationInfo={collectionsInfo}
        skeletonCount={Number(activeFilters.limit) || undefined}
        emptyMessage="Nenhuma coleta de crash para este Modulocker."
        columns={3}
        renderCard={(collection) => (
          <CollectionCard data={collection} onOpen={openCollection} />
        )}
      />
    </div>
  )
}

const CrashCollections: FC<CrashCollectionsProps> = ({ serialNumber }) => (
  <FiltersProvider key={serialNumber} initialLimit={12} replaceHistory>
    <CrashCollectionsContent serialNumber={serialNumber} />
  </FiltersProvider>
)

export { CrashCollections }
