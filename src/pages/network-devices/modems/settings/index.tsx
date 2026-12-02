import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconRefresh, IconSettings } from '@tabler/icons-react'
import { Button } from '@/components/form'
import {
  CodeValue,
  DraftSettingsForm,
  DraftSettingsFormSkeleton,
  KeyValueGrid
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import type { KeyValue } from '@/types/common'
import { useTheme } from '@/theme'
import {
  useServicesAdminPassword,
  useServicesModemSettings,
  useServicesRotateAdminPassword,
  useServicesRotateWifiPassword,
  useServicesUpdateModemSettings,
  useServicesWifiPassword
} from '../services'

const header = childHeader(commonHeaders.networkDevices.modems, {
  title: 'Settings do modem',
  goBack: '/network-devices/modems',
  Icon: <IconSettings size={26} />,
  extraCrumbs: ['Settings do modem']
})

const NetworkDevicesModemsSettings = () => {
  const { id } = useParams()
  const { theme } = useTheme()

  const { modemSettings, loadingSettings } = useServicesModemSettings(id, !!id)
  const { updateSettings, savingSettings } = useServicesUpdateModemSettings(id)
  const { rotatePassword, rotatingPassword } = useServicesRotateWifiPassword(id)
  const network = modemSettings?.network

  const { wifiPassword, forbidden, loadingPassword } = useServicesWifiPassword(
    id,
    !!network?.hasWifiPassword
  )

  const localAccess = modemSettings?.localAccess
  const { rotateAdminPassword, rotatingAdminPassword } =
    useServicesRotateAdminPassword(id)
  const { adminUser, adminPassword, adminForbidden, loadingAdminPassword } =
    useServicesAdminPassword(id, !!localAccess?.hasAdminPassword)

  const reservations = network?.dhcpReservations ?? []

  const agentSettings = useMemo(
    () => modemSettings?.agentSettings ?? {},
    [modemSettings]
  )

  const list = useMemo<KeyValue[]>(
    () => Object.entries(agentSettings).map(([key, value]) => ({ key, value })),
    [agentSettings]
  )

  const initialValues = useMemo(() => ({ ...agentSettings }), [agentSettings])

  const handleSubmit = (values: Record<string, unknown>) => {
    const changed = Object.keys(values).some(
      (key) => values[key] !== agentSettings[key]
    )

    if (!changed) {
      toast.error('Nenhuma alteração para salvar.')
      return
    }

    toast.promise(updateSettings({ data: { settings: values } }), {
      loading: 'Salvando...',
      success: (result: { appliedNow?: boolean }) =>
        result?.appliedNow
          ? 'Settings gravadas e enviadas ao aparelho.'
          : 'Settings gravadas. O aparelho está offline e vai aplicá-las quando voltar.',
      error: 'Não foi possível gravar as settings.'
    })
  }

  const handleRotate = () => {
    toast.promise(rotatePassword({ data: {} }), {
      loading: 'Gerando...',
      success: (result: { appliedNow?: boolean }) =>
        result?.appliedNow
          ? 'Senha nova gerada e enviada ao aparelho.'
          : 'Senha nova gerada. O aparelho está offline e vai aplicá-la quando voltar.',
      error: 'Não foi possível gerar a senha.'
    })
  }

  const handleRotateAdmin = () => {
    toast.promise(rotateAdminPassword({ data: {} }), {
      loading: 'Gerando...',
      success: (result: { appliedNow?: boolean }) =>
        result?.appliedNow
          ? 'Senha nova gerada e enviada ao aparelho.'
          : 'Senha nova gerada. O aparelho está offline e vai aplicá-la quando voltar.',
      error: 'Não foi possível gerar a senha.'
    })
  }

  const dhcpLabel =
    network?.dhcpEnabled === false
      ? 'Desligado'
      : network?.dhcpStart && network?.dhcpEnd
        ? `${network.dhcpStart} a ${network.dhcpEnd}`
        : '-'

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h3
              className="text-lg font-semibold"
              style={{ color: theme.text.primary }}
            >
              Rede
            </h3>

            <div className="flex flex-col gap-1">
              <span className="text-sm" style={{ color: theme.text.opacity }}>
                Nome da rede
              </span>
              <CodeValue valueType="copy">{network?.ssid ?? '-'}</CodeValue>
              <span className="text-xs" style={{ color: theme.text.opacity }}>
                O nome é gerado no cadastro. Quem altera na página local do
                aparelho tem a mudança refletida aqui.
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm" style={{ color: theme.text.opacity }}>
                Senha da rede
              </span>

              {!network?.hasWifiPassword ? (
                <span className="text-sm" style={{ color: theme.text.primary }}>
                  -
                </span>
              ) : loadingPassword ? (
                <div
                  className="h-5 w-48 animate-pulse rounded-md"
                  style={{ backgroundColor: theme.border.secondary }}
                />
              ) : forbidden ? (
                <span className="text-sm" style={{ color: theme.text.error }}>
                  Seu perfil não tem permissão para ver a senha.
                </span>
              ) : (
                <CodeValue valueType="password">{wifiPassword ?? '-'}</CodeValue>
              )}

              <div className="flex items-center gap-3">
                <Button
                  label="Gerar nova senha"
                  variant="outline"
                  size="sm"
                  icon={<IconRefresh size={16} />}
                  disabled={rotatingPassword}
                  onClick={handleRotate}
                />
                <span className="text-xs" style={{ color: theme.text.opacity }}>
                  A senha nova não é exibida: o aparelho a busca sozinho.
                </span>
              </div>
            </div>

            <KeyValueGrid
              data={{
                Operadora: network?.operator ?? '-',
                APN: network?.apn ?? '-',
                Linha: network?.line ?? '-',
                'IP da LAN': network?.lanIp ?? '-',
                Máscara: network?.lanMask ?? '-',
                DHCP: dhcpLabel,
                'Concessão (horas)': network?.dhcpLeaseHours ?? '-',
                DNS: [network?.dns1, network?.dns2].filter(Boolean).join(', ') || '-',
                'Reservas de IP': reservations.length
                  ? reservations
                      .map((r) => `${r.name ? `${r.name} ` : ''}${r.mac} → ${r.ip}`)
                      .join('; ')
                  : '-'
              }}
            />
          </div>

          <div className="flex flex-col gap-3">
            <h3
              className="text-lg font-semibold"
              style={{ color: theme.text.primary }}
            >
              Acesso local
            </h3>

            <div className="flex flex-col gap-1">
              <span className="text-sm" style={{ color: theme.text.opacity }}>
                Endereço
              </span>
              <CodeValue valueType="copy">http://modulocker.modem</CodeValue>
              <span className="text-xs" style={{ color: theme.text.opacity }}>
                Abre a página do aparelho para quem está conectado na rede dele.
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm" style={{ color: theme.text.opacity }}>
                Usuário e senha
              </span>

              {!localAccess?.hasAdminPassword ? (
                <span className="text-sm" style={{ color: theme.text.primary }}>
                  -
                </span>
              ) : loadingAdminPassword ? (
                <div
                  className="h-5 w-48 animate-pulse rounded-md"
                  style={{ backgroundColor: theme.border.secondary }}
                />
              ) : adminForbidden ? (
                <span className="text-sm" style={{ color: theme.text.error }}>
                  Seu perfil não tem permissão para ver a senha.
                </span>
              ) : (
                <div className="flex flex-col gap-1">
                  <CodeValue valueType="copy">
                    {adminUser ?? localAccess?.adminUser ?? '-'}
                  </CodeValue>
                  <CodeValue valueType="password">{adminPassword ?? '-'}</CodeValue>
                </div>
              )}

              <div className="flex items-center gap-3">
                <Button
                  label="Gerar nova senha"
                  variant="outline"
                  size="sm"
                  icon={<IconRefresh size={16} />}
                  disabled={rotatingAdminPassword}
                  onClick={handleRotateAdmin}
                />
                <span className="text-xs" style={{ color: theme.text.opacity }}>
                  A senha nova não é exibida: o aparelho a busca sozinho.
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h3
              className="text-lg font-semibold"
              style={{ color: theme.text.primary }}
            >
              Agente
            </h3>

            {loadingSettings ? (
              <DraftSettingsFormSkeleton />
            ) : !list.length ? (
              <div className="text-sm" style={{ color: theme.text.secondary }}>
                Nenhuma configuração disponível.
              </div>
            ) : (
              <DraftSettingsForm
                initialValues={initialValues}
                list={list}
                formSubmit={handleSubmit}
                confirmLabel="Salvar e enviar"
                loading={savingSettings}
              />
            )}
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default NetworkDevicesModemsSettings
