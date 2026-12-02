import { useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import { CommandPanel } from '../../components'
import { useGetDevicesServices, useServicesCommands } from '../../services'

const CounterToken: FC<{ value: string }> = ({ value }) => {
  const { theme } = useTheme()
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <span className="text-sm font-semibold">Counter Token</span>
      <div className="flex flex-wrap gap-2">
        {value.split('').map((digit, index) => (
          <div
            key={index}
            className="flex h-14 w-9 items-center justify-center rounded-lg border text-2xl font-bold sm:w-12"
            style={{
              borderColor: theme.border.secondary,
              backgroundColor: theme.background.primary,
              color: theme.text.primary
            }}
          >
            {digit}
          </div>
        ))}
      </div>
    </div>
  )
}

const OfflineAccess: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { postOfflineAccess, offlineAccessData, commandsLoading } =
    useServicesCommands()
  const { devicesList } = useGetDevicesServices()

  const [token, setToken] = useState('')

  const modulockerId = useMemo(
    () =>
      devicesList?.find((device) => device.serialNumber === serialNumber)?.id,
    [devicesList, serialNumber]
  )

  const counterToken = offlineAccessData?.counterToken

  const handleSubmit = () => {
    if (!modulockerId) return
    postOfflineAccess({ modulockerId, token }).then(() =>
      toast.success('Counter token gerado com sucesso!')
    )
  }

  return (
    <CommandPanel title="Acesso Offline" loading={commandsLoading}>
      <div className="flex w-full flex-col items-center gap-4">
        <div className="w-full sm:w-1/2">
          <Input
            name="token"
            label="Token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </div>
        <Button
          label="Enviar"
          variant="primary"
          disabled={!token.trim() || !modulockerId}
          onClick={handleSubmit}
        />

        {counterToken && <CounterToken value={counterToken} />}
      </div>
    </CommandPanel>
  )
}

export { OfflineAccess }
