import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { useAnimatedViewer } from '@/hooks/useAnimatedViewer'
import { useSelection } from '@/hooks/useSelection'
import {
  IconDeviceGamepad3,
  IconRestore,
  IconVolumeOff,
  IconHistory,
  IconDeviceTablet,
  IconUserScreen,
  IconBolt,
  IconClock,
  IconAppWindow,
  IconAperture
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  CodeValue,
  CustomTable,
  FunctionalButton,
  Modal,
  RefreshButton
} from '@/components/common'
import type { ContentHeader } from '@/types/common'
import { useServicesControlPanel, useServicesGetConnState } from '../services'
import { useResponseData } from '../transformers'
import {
  ModulockerStatus,
  Modules,
  customColumns,
  History,
  KeyValueData,
  BoxesActionsBar
} from '../components'
import { SelectModulocker } from '../../components'
import { commonHeaders } from '@/helpers/headers'

const controlPanelHeader: ContentHeader = commonHeaders.legacy.controlPanel

const ControlPanelList = ({ serialNumber }: { serialNumber?: string }) => {
  const [modulocker, setModulocker] = useState<{
    serialNumber?: string
    mlId?: string
  }>({ serialNumber, mlId: undefined })
  const [selectValue, setSelectValue] = useState('')
  const [viewerMode, setViewerMode] = useState<
    | 'history'
    | 'tablet'
    | 'ui'
    | 'energy'
    | 'clock'
    | 'system'
    | 'camera'
    | null
  >(null)

  const { visible: viewerVisible, content: viewerContent } =
    useAnimatedViewer(viewerMode)

  const memoSN = useMemo(
    () => modulocker.serialNumber ?? undefined,
    [modulocker]
  )

  const [modalConfirm, setModalConfirm] = useState<{
    title: string
    message: string
    fn: () => void
  } | null>(null)

  const { pathname, state } = useLocation()
  const navigate = useNavigate()

  const {
    postResetApp,
    loadingResetApp,
    postSilenceSiren,
    loadingSilenceSiren,
    postNormalizeBox,
    loadingNormalizeBox,
    postReleaseTransactions,
    loadingReleaseTransactions
  } = useServicesControlPanel()

  const { connState, getConnState, refreshingConnState } =
    useServicesGetConnState(memoSN)

  const { theme, isMobile } = useTheme()
  const {
    handleChange,
    timestamp,
    cachedDate,
    setCachedDate,
    data,
    loading: responseLoading,
    historySize,
    boxes
  } = useResponseData(memoSN)

  const selectable = !!memoSN && cachedDate === null

  const boxIds = useMemo(() => boxes.map((box) => String(box.tag)), [boxes])

  const {
    selected: selectedItems,
    toggle: handleSelectItem,
    toggleAll: handleSelectAll,
    clear: clearSelection
  } = useSelection(boxIds)

  useEffect(() => {
    clearSelection()
  }, [boxes, clearSelection])

  const selectedBoxes = useMemo(
    () => boxes.filter((box) => selectedItems.includes(String(box.tag))),
    [boxes, selectedItems]
  )

  const runBoxesAction = (
    request: Promise<unknown>,
    messages: { success: string; error: string }
  ) =>
    toast
      .promise(request, { loading: 'Enviando...', ...messages })
      .then(() => {
        clearSelection()
        handleChange?.(memoSN ?? '')
      })
      .catch(() => undefined)
      .finally(() => setModalConfirm(null))

  const handleNormalize = () =>
    setModalConfirm({
      title: 'Normalizar Boxes',
      message: 'Tem certeza que deseja normalizar os boxes selecionados?',
      fn: () =>
        runBoxesAction(
          postNormalizeBox({
            serialNumber: memoSN!,
            boxes: selectedBoxes.map((box) => box.tag)
          }),
          {
            success: 'Normalização enviada com sucesso!',
            error: 'Erro ao normalizar os boxes.'
          }
        )
    })

  const handleCancelTransactions = () =>
    setModalConfirm({
      title: 'Cancelar Transações',
      message:
        'Tem certeza que deseja cancelar as transações dos boxes selecionados?',
      fn: () =>
        runBoxesAction(
          postReleaseTransactions({
            serialNumber: memoSN!,
            transactions: selectedBoxes.flatMap((box) =>
              box.transaction ? [String(box.transaction.idtransaction)] : []
            )
          }),
          {
            success: 'Cancelamento enviado com sucesso!',
            error: 'Erro ao cancelar as transações.'
          }
        )
    })

  const columns = useMemo(
    () =>
      customColumns(
        selectable
          ? { selectedItems, onSelectItem: handleSelectItem }
          : undefined
      ),
    [selectable, selectedItems, handleSelectItem]
  )

  // O painel é alcançado de três telas diferentes — a volta tem que respeitar
  // de onde o usuário veio, não um destino fixo.
  const controlPanelRef = useMemo(() => {
    if (pathname.includes('/legacy/controlpanel')) return null
    if (pathname.split('/')[1] === 'legacy') return '/legacy/modulocker'
    if (pathname.split('/')[1] === 'dashboards')
      return '/dashboards/park/offline'
    if (pathname.split('/')[1] === 'support') return '/support/legacy'
    return null
  }, [pathname])

  const availableSections = useMemo(
    () => ({
      history: !!historySize?.intervals?.length,
      tablet: !!data?.results?.tablet,
      ui: !!data?.results?.ui,
      energy: !!data?.results?.power,
      camera: !!data?.results?.cameraInfo?.android_camera_count,
      clock: !!data?.results?.clock,
      system: !!data?.results?.version
    }),
    [data, historySize]
  )

  const controlPanelViewers = [
    {
      label: isMobile ? 'Central' : 'Central de Comandos',
      fn: () =>
        !memoSN
          ? navigate('/legacy/commandcenter')
          : navigate(`/legacy/commandcenter/${memoSN}`),
      Icon: <IconDeviceGamepad3 size={18} color={theme.text.secondary} />,
      disabled: !memoSN
    },
    {
      label: 'Reset',
      fn: () =>
        setModalConfirm({
          title: 'Reset App',
          message: 'Tem certeza que deseja efetuar o Reset do App?',
          fn: () =>
            toast
              .promise(postResetApp(modulocker.serialNumber!), {
                loading: 'Enviando...',
                success: 'Reset do App enviado!',
                error: 'Erro ao enviar Reset do App.'
              })
              .finally(() => setModalConfirm(null))
        }),
      Icon: <IconRestore size={18} color={theme.text.secondary} />,
      disabled: !memoSN
    },
    {
      label: isMobile ? 'Silenciar' : 'Silenciar Sirene',
      fn: () =>
        setModalConfirm({
          title: 'Silenciar Sirene',
          message: 'Tem certeza que deseja Silenciar a Sirene?',
          fn: () =>
            toast
              .promise(postSilenceSiren(modulocker.serialNumber!), {
                loading: 'Enviando...',
                success: 'Silenciar Sirene enviado!',
                error: 'Erro ao enviar Silenciar Sirene.'
              })
              .finally(() => setModalConfirm(null))
        }),
      Icon: <IconVolumeOff size={18} color={theme.text.secondary} />,
      disabled: !modulocker.serialNumber
    },
    {
      label: 'Histórico',
      fn: () =>
        setViewerMode((view) => (view === 'history' ? null : 'history')),
      Icon: <IconHistory size={18} color={theme.text.secondary} />,
      disabled: !modulocker.serialNumber || !availableSections.history,
      viewMode: 'history' as const
    },
    {
      label: 'Tablet',
      fn: () => setViewerMode((view) => (view === 'tablet' ? null : 'tablet')),
      Icon: <IconDeviceTablet size={18} color={theme.text.secondary} />,
      disabled: !modulocker.serialNumber || !availableSections.tablet,
      viewMode: 'tablet' as const
    },
    {
      label: isMobile ? 'UI' : 'Interface do Usuário',
      fn: () => setViewerMode((view) => (view === 'ui' ? null : 'ui')),
      Icon: <IconUserScreen size={18} color={theme.text.secondary} />,
      disabled: !modulocker.serialNumber || !availableSections.ui,
      viewMode: 'ui' as const
    },
    {
      label: 'Energia',
      fn: () => setViewerMode((view) => (view === 'energy' ? null : 'energy')),
      Icon: <IconBolt size={18} color={theme.text.secondary} />,
      disabled: !modulocker.serialNumber || !availableSections.energy,
      viewMode: 'energy' as const
    },
    {
      label: 'Câmera',
      fn: () => setViewerMode((view) => (view === 'camera' ? null : 'camera')),
      Icon: <IconAperture size={18} color={theme.text.secondary} />,
      disabled: !modulocker.serialNumber || !availableSections.camera,
      viewMode: 'camera' as const
    },
    {
      label: 'Relógio',
      fn: () => setViewerMode((view) => (view === 'clock' ? null : 'clock')),
      Icon: <IconClock size={18} color={theme.text.secondary} />,
      disabled: !modulocker.serialNumber || !availableSections.clock,
      viewMode: 'clock' as const
    },
    {
      label: 'Sistema',
      fn: () => setViewerMode((view) => (view === 'system' ? null : 'system')),
      Icon: <IconAppWindow size={18} color={theme.text.secondary} />,
      disabled: !modulocker.serialNumber || !availableSections.system,
      viewMode: 'system' as const
    }
  ]

  const loading = useMemo(
    () =>
      responseLoading ||
      loadingResetApp ||
      loadingSilenceSiren ||
      loadingNormalizeBox ||
      loadingReleaseTransactions,
    [
      responseLoading,
      loadingResetApp,
      loadingSilenceSiren,
      loadingNormalizeBox,
      loadingReleaseTransactions
    ]
  )

  const boxesCount = useMemo(() => boxes.length, [boxes])

  const onChangeModulocker = (serialNumber: string, mlId?: string) => {
    setModulocker({ serialNumber, mlId })
    setSelectValue(serialNumber)
    handleChange?.(serialNumber)
  }

  useEffect(() => {
    const redirectByPath = {
      '/legacy/controlpanel': () =>
        navigate(`/legacy/controlpanel/${memoSN}`, { state }),
      '/dashboards/park/controlpanel': () =>
        navigate(`/dashboards/park/controlpanel/${memoSN}`, { state })
    }
    if (memoSN) {
      redirectByPath[pathname as keyof typeof redirectByPath]?.()
    }
  }, [memoSN, pathname, state])

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (cachedDate !== null) {
        setViewerMode('history')
      } else {
        setViewerMode((prev) => (prev === 'history' ? null : prev))
      }
    }, 0)
    return () => clearTimeout(timeout)
  }, [cachedDate])
  return (
    <>
      <ContentWrapper
        contentHeader={
          controlPanelRef !== null
            ? { ...controlPanelHeader, goBack: controlPanelRef }
            : controlPanelHeader
        }
      >
        <PageContent>
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-5">
              <SelectModulocker
                modulocker={selectValue || memoSN}
                setModulocker={onChangeModulocker}
              />
            </div>
            {!isMobile && (
              <div className="col-span-12 md:col-span-7">
                <div className=" flex justify-end items-end gap-2">
                  {memoSN && <CodeValue valueType="copy">{memoSN}</CodeValue>}
                </div>
              </div>
            )}
            <div className="col-span-6">
              <ModulockerStatus connState={connState} ttOffline={timestamp} />
            </div>
            {isMobile && (
              <div className="col-span-6">
                <div className=" flex justify-end items-center gap-2">
                  {memoSN && <CodeValue valueType="copy">{memoSN}</CodeValue>}
                </div>
              </div>
            )}
            <div className="col-span-12">
              <div className="flex flex-row gap-3">
                <Modules data={data} />
              </div>
            </div>
            <div className="col-span-12">
              <div className="flex flex-wrap gap-2">
                {controlPanelViewers.map((viewer) => (
                  <FunctionalButton
                    key={viewer.label}
                    label={viewer.label}
                    Icon={viewer.Icon}
                    fn={viewer.fn}
                    active={
                      'viewMode' in viewer && viewerMode === viewer.viewMode
                    }
                    disabled={viewer.disabled}
                  />
                ))}
              </div>
            </div>
            {viewerContent !== null && (
              <div
                className="col-span-12"
                style={{
                  opacity: viewerVisible ? 1 : 0,
                  transform: viewerVisible
                    ? 'translateY(0)'
                    : 'translateY(-8px)',
                  transition: 'opacity 300ms ease, transform 300ms ease'
                }}
              >
                {viewerContent === 'history' && (
                  <History
                    history={historySize}
                    cachedDate={cachedDate}
                    setFrom={setCachedDate}
                  />
                )}
                {viewerContent === 'tablet' && (
                  <KeyValueData title="Tablet" list={data.results?.tablet} />
                )}
                {viewerContent === 'ui' && (
                  <KeyValueData
                    title="Interface do Usuário"
                    list={data.results?.ui}
                  />
                )}
                {viewerContent === 'energy' && (
                  <KeyValueData title="Energia" list={data?.results?.power} />
                )}
                {viewerContent === 'camera' && (
                  <KeyValueData
                    title="Câmera"
                    list={data?.results?.cameraInfo}
                  />
                )}
                {viewerContent === 'clock' && (
                  <KeyValueData title="Relógio" list={data.results?.clock} />
                )}
                {viewerContent === 'system' && (
                  <KeyValueData
                    title="Sistema"
                    list={{
                      at: dayjs(data?.at).format('DD/MM/YYYY HH:mm'),
                      version: data?.results?.version
                    }}
                  />
                )}
              </div>
            )}

            <div className="col-span-12">
              <div className="flex h-full items-end justify-between gap-2">
                <div>
                  {selectable && (
                    <BoxesActionsBar
                      rows={boxes}
                      selected={selectedBoxes}
                      onToggleAll={handleSelectAll}
                      onNormalize={handleNormalize}
                      onCancel={handleCancelTransactions}
                    />
                  )}
                </div>
                <RefreshButton
                  onClick={() => {
                    handleChange?.(memoSN ?? '')
                    getConnState()
                  }}
                  loading={loading || refreshingConnState}
                  refreshOff={!memoSN}
                />
              </div>
            </div>

            <div className="col-span-12">
              <CustomTable
                columns={columns}
                data={boxes ?? []}
                loading={memoSN ? loading : undefined}
                paginated={false}
                pageSize={boxesCount}
              />
            </div>
          </div>
        </PageContent>
      </ContentWrapper>

      {modalConfirm && (
        <Modal
          open={!!modalConfirm}
          title={modalConfirm.title}
          text={modalConfirm.message}
          onConfirm={modalConfirm.fn}
          onClose={() => setModalConfirm(null)}
          loading={loading}
        />
      )}
    </>
  )
}

export { ControlPanelList }
