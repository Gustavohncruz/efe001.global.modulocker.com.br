import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { IconDeviceDesktopAnalytics } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { DataTable, EmptyState, RefreshButton } from '@/components/common'
import { InputSearch } from '@/components/form'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ParkSelfStorageFilter } from '@/pages/dashboard/types'
import { modulockerColumns } from '../components'
import {
  useServicesGetParkSelfStorageCheckoutModulockers,
  useServicesGetParkSelfStorageModulockers
} from '../services'
import {
  FILTROS,
  JANELA_PADRAO,
  ROTULO_JANELA,
  filtrarModulockers,
  intervaloDaJanela,
  isFiltro,
  isJanela
} from '../helpers'

const ParkSelfStorageModulockerList = () => {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const { filtro: parametroFiltro } = useParams()
  const [searchParams] = useSearchParams()

  const [busca, setBusca] = useState('')
  const [marco] = useState(() => Date.now())

  const filtro: ParkSelfStorageFilter = isFiltro(parametroFiltro)
    ? parametroFiltro
    : 'todos'
  const parametroJanela = searchParams.get('janela')
  const janela = isJanela(parametroJanela) ? parametroJanela : JANELA_PADRAO
  const range = useMemo(() => intervaloDaJanela(janela, marco), [janela, marco])

  const definicao = FILTROS[filtro]

  const {
    modulockers,
    loadingModulockers,
    refreshingModulockers,
    refreshModulockers
  } = useServicesGetParkSelfStorageModulockers()
  const { idsComPagamento, loadingCheckouts, refreshingCheckouts } =
    useServicesGetParkSelfStorageCheckoutModulockers(filtro, range)

  const fetchingModulockers =
    loadingModulockers ||
    refreshingModulockers ||
    loadingCheckouts ||
    refreshingCheckouts

  const recorte = useMemo(
    () => filtrarModulockers(modulockers, filtro, idsComPagamento),
    [modulockers, filtro, idsComPagamento]
  )

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    if (!termo) return recorte

    return recorte.filter(
      (modulocker) =>
        modulocker.serialNumber.toLowerCase().includes(termo) ||
        (modulocker.description ?? '').toLowerCase().includes(termo)
    )
  }, [recorte, busca])

  const columns = useMemo(() => modulockerColumns(theme), [theme])

  const header = childHeader(commonHeaders.dashboard.parkSelfStorage, {
    title: definicao.titulo,
    goBack: `/dashboards/park-selfstorage?janela=${janela}`,
    extraCrumbs: [definicao.titulo]
  })

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-row flex-wrap items-center justify-between gap-3">
              <span className="text-sm" style={{ color: theme.text.opacity }}>
                {definicao.descricao}
                {definicao.porPagamento
                  ? ` · ${ROTULO_JANELA[janela]}`
                  : ''} · {visiveis.length.toLocaleString('pt-BR')} de{' '}
                {modulockers.length.toLocaleString('pt-BR')}
              </span>
              <RefreshButton
                onClick={() => refreshModulockers()}
                loading={fetchingModulockers}
              />
            </div>

            <InputSearch
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              placeholder="Buscar por serial ou descrição"
            />

            {!fetchingModulockers && !visiveis.length ? (
              <EmptyState
                message="Nenhum modulocker neste recorte"
                icon={<IconDeviceDesktopAnalytics size={32} />}
              />
            ) : (
              <DataTable
                data={visiveis}
                loading={fetchingModulockers}
                getRowKey={(modulocker) => modulocker.id}
                columns={columns}
                onRowClick={(modulocker) =>
                  navigate(
                    `/guarda-volumes/control-panel/${modulocker.serialNumber}`
                  )
                }
              />
            )}
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default ParkSelfStorageModulockerList
