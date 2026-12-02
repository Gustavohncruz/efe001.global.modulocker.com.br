import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { IconBuildingCommunity, IconBoxMultiple } from '@tabler/icons-react'
import {
  RefreshButton,
  SelectSheet,
  Spinner,
  type SelectSheetOption
} from '@/components/common'
import { Switch } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import {
  BoxSizesModal,
  SiteModulockersListModal,
  SiteStatCards
} from '../components'
import {
  useServicesGetSiteCondominiums,
  useServicesGetSiteInfo,
  useServicesGetSiteModulockerOptions
} from '../services'
import {
  isSiteDetailInfo,
  type IBoxQuantityInfo,
  type SiteModulockersOption
} from '../../types'

const ALL_CONDOS = ''
const ALL_MODULOCKERS = ''

const sitesHeader: ContentHeader = commonHeaders.dashboard.sites

const timestamp = () => dayjs().format('DD/MM/YYYY HH:mm')

const SitesList = () => {
  const { theme } = useTheme()

  const [condoId, setCondoId] = useState(ALL_CONDOS)
  const [modulockerId, setModulockerId] = useState(ALL_MODULOCKERS)
  const [showInactive, setShowInactive] = useState(false)
  const [updatedAt, setUpdatedAt] = useState(timestamp)
  const [boxesModal, setBoxesModal] = useState<{
    title: string
    boxes?: IBoxQuantityInfo
  }>()
  const [listModal, setListModal] = useState<SiteModulockersOption>()

  const { condominiums, loadingCondominiums } = useServicesGetSiteCondominiums()
  const { setModulockers, loadingSetModulockers } =
    useServicesGetSiteModulockerOptions(condoId || undefined)
  const { siteInfo, getSiteInfo, loadingSiteInfo } = useServicesGetSiteInfo(
    condoId || undefined,
    modulockerId || undefined
  )

  // O cadastro traz condomínios ativos e inativos na mesma resposta; o filtro do
  // switch é aplicado aqui para não refazer a busca a cada troca.
  const condoOptions = useMemo<SelectSheetOption[]>(
    () => [
      { value: ALL_CONDOS, title: 'Todos os condomínios' },
      ...condominiums
        .filter((condo) => showInactive || condo.state === 'active')
        .map((condo) => ({
          value: condo.id,
          title: condo.name,
          subtitle: condo.cnpj,
          meta: condo.state === 'active' ? undefined : 'Inativo'
        }))
    ],
    [condominiums, showInactive]
  )

  const modulockerOptions = useMemo<SelectSheetOption[]>(
    () => [
      { value: ALL_MODULOCKERS, title: 'Todos os modulockers' },
      ...setModulockers.map((modulocker) => ({
        value: modulocker.id,
        title: modulocker.description,
        subtitle: modulocker.serialNumber,
        online: modulocker.online
      }))
    ],
    [setModulockers]
  )

  const selectedModulocker = setModulockers.find(
    (modulocker) => modulocker.id === modulockerId
  )

  const address = isSiteDetailInfo(siteInfo) ? siteInfo.condoAddress : undefined
  const online = isSiteDetailInfo(siteInfo)
    ? siteInfo.modulocker.online
    : undefined

  const handleChangeCondo = (value: string) => {
    setCondoId(value)
    setModulockerId(ALL_MODULOCKERS)
  }

  const handleShowInactive = () => {
    setShowInactive((prev) => !prev)
    setCondoId(ALL_CONDOS)
    setModulockerId(ALL_MODULOCKERS)
  }

  const handleRefresh = () => {
    getSiteInfo()
    setUpdatedAt(timestamp())
  }

  return (
    <ContentWrapper contentHeader={sitesHeader}>
      <PageContent>
        <Spinner active={loadingCondominiums || loadingSiteInfo} />

        <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
          <div className="flex w-full flex-col gap-3 lg:w-1/2">
            <SelectSheet
              value={condoId}
              options={condoOptions}
              onChange={handleChangeCondo}
              icon={<IconBuildingCommunity size={22} />}
              sheetTitle="Selecionar Condomínio"
              placeholder="Selecione um condomínio"
              searchPlaceholder="Buscar por nome ou CNPJ..."
              countLabel={(total) => `${total} condomínios disponíveis`}
              emptyText="Nenhum condomínio encontrado"
              loading={loadingCondominiums}
            />

            {!!condoId && (
              <SelectSheet
                value={modulockerId}
                options={modulockerOptions}
                onChange={setModulockerId}
                icon={<IconBoxMultiple size={22} />}
                sheetTitle="Selecionar Modulocker"
                placeholder="Selecione um modulocker"
                searchPlaceholder="Buscar por descrição ou série..."
                countLabel={(total) => `${total} modulockers disponíveis`}
                emptyText="Nenhum modulocker encontrado"
                loading={loadingSetModulockers}
              />
            )}

            <Switch
              label="Ver Condomínios Inativos"
              checked={showInactive}
              onCheck={handleShowInactive}
            />
          </div>

          <div className="flex flex-1 flex-col items-start gap-3 lg:items-end">
            <RefreshButton onClick={handleRefresh} loading={loadingSiteInfo} />
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              Atualizado em {updatedAt}
            </span>

            {address && (
              <span
                className="text-sm lg:text-right"
                style={{ color: theme.text.primary }}
              >
                {address}
              </span>
            )}

            {selectedModulocker && online !== undefined && (
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{
                    backgroundColor: online
                      ? (theme.text.success ?? theme.decoration.main)
                      : (theme.text.error ?? theme.decoration.main)
                  }}
                />
                <span
                  className="text-sm font-semibold"
                  style={{
                    color: online
                      ? (theme.text.success ?? theme.decoration.main)
                      : (theme.text.error ?? theme.decoration.main)
                  }}
                >
                  {online ? 'Online' : 'Offline'}
                </span>
              </div>
            )}
          </div>
        </div>

        <SiteStatCards
          info={siteInfo}
          onListOffline={() => setListModal('offline')}
          onListTampered={() => setListModal('tampered')}
          onShowBoxes={(title, boxes) => setBoxesModal({ title, boxes })}
        />
      </PageContent>

      {boxesModal && (
        <BoxSizesModal
          open
          title={boxesModal.title}
          boxes={boxesModal.boxes}
          onClose={() => setBoxesModal(undefined)}
        />
      )}

      {listModal && (
        <SiteModulockersListModal
          open
          option={listModal}
          onClose={() => setListModal(undefined)}
        />
      )}
    </ContentWrapper>
  )
}

export { SitesList }
