import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconBraces,
  IconBrandUbuntu,
  IconChargingPile,
  IconRotateClockwise
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { CodeValue, FunctionalButton, Modal } from '@/components/common'
import type { ContentHeader } from '@/types/common'
import { DeviceView, DraftSettingsView, SelectVoltstation } from '../components'
import { useServicesVoltsControlPanel } from '../services'
import { commonHeaders } from '@/helpers/headers'

const controlPanelHeader: ContentHeader = commonHeaders.voltstation.controlPanel

type ViewMode = 'device' | 'draftsettings'
type ResetKind = 'app' | 'linux' | null

const ControlPanelList = ({ serialNumber }: { serialNumber?: string }) => {
  const { theme, isMobile } = useTheme()
  const navigate = useNavigate()

  const [selected, setSelected] = useState(serialNumber ?? '')
  const [view, setView] = useState<ViewMode>('device')
  const [resetKind, setResetKind] = useState<ResetKind>(null)

  const { postResetApp, loadingResetApp, postResetLinux, loadingResetLinux } =
    useServicesVoltsControlPanel()

  useEffect(() => {
    if (serialNumber && serialNumber !== selected) setSelected(serialNumber)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  const onChangeVoltstation = (value: string) => {
    setSelected(value)
    navigate(`/voltstation/control-panel/${value}`)
  }

  const handleResetApp = () =>
    toast
      .promise(postResetApp({ serialNumber: selected }), {
        loading: 'Reiniciando aplicativo...',
        success: 'Aplicativo reiniciado com sucesso!',
        error: 'Falha ao reiniciar o aplicativo.'
      })
      .finally(() => setResetKind(null))

  const handleResetLinux = () =>
    toast
      .promise(postResetLinux({ serialNumber: selected }), {
        loading: 'Reiniciando Linux...',
        success: 'Linux reiniciado com sucesso!',
        error: 'Falha ao reiniciar o Linux.'
      })
      .finally(() => setResetKind(null))

  const controlButtons = useMemo(
    () => [
      {
        label: 'Dispositivo',
        Icon: <IconChargingPile size={18} color={theme.text.secondary} />,
        active: view === 'device',
        disabled: !selected,
        fn: () => setView('device')
      },
      {
        label: 'DraftSettings',
        Icon: <IconBraces size={18} color={theme.text.secondary} />,
        active: view === 'draftsettings',
        disabled: !selected,
        fn: () => setView('draftsettings')
      },
      {
        label: 'Reset App',
        Icon: <IconRotateClockwise size={18} color={theme.text.secondary} />,
        active: false,
        disabled: !selected,
        fn: () => setResetKind('app')
      },
      {
        label: 'Linux Reset',
        Icon: <IconBrandUbuntu size={18} color={theme.text.secondary} />,
        active: false,
        disabled: !selected,
        fn: () => setResetKind('linux')
      }
    ],
    [theme, view, selected]
  )

  const loading = loadingResetApp || loadingResetLinux

  return (
    <>
      <ContentWrapper contentHeader={controlPanelHeader}>
        <PageContent>
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-6">
              <SelectVoltstation
                voltstation={selected}
                onChange={onChangeVoltstation}
              />
            </div>
            {!isMobile && selected && (
              <div className="col-span-12 flex items-end justify-end md:col-span-6">
                <CodeValue valueType="copy">{selected}</CodeValue>
              </div>
            )}

            <div className="col-span-12">
              <div
                className="flex flex-wrap gap-3 rounded-lg p-3"
                style={{ backgroundColor: theme.background.primary }}
              >
                {controlButtons.map((button) => (
                  <FunctionalButton
                    key={button.label}
                    label={button.label}
                    Icon={button.Icon}
                    fn={button.fn}
                    active={button.active}
                    disabled={button.disabled}
                  />
                ))}
              </div>
            </div>

            {selected && (
              <div className="col-span-12">
                {view === 'device' ? (
                  <DeviceView serialNumber={selected} />
                ) : (
                  <DraftSettingsView serialNumber={selected} />
                )}
              </div>
            )}
          </div>
        </PageContent>
      </ContentWrapper>

      {resetKind === 'app' && (
        <Modal
          open
          title="Reset do App"
          text="Tem certeza que deseja reiniciar o aplicativo?"
          onConfirm={handleResetApp}
          onClose={() => setResetKind(null)}
          loading={loading}
        />
      )}

      {resetKind === 'linux' && (
        <Modal
          open
          title="Reset do Linux"
          text="Tem certeza que deseja reiniciar o Linux?"
          onConfirm={handleResetLinux}
          onClose={() => setResetKind(null)}
          loading={loading}
        />
      )}
    </>
  )
}

export { ControlPanelList }
