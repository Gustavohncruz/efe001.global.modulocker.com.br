import type { FC } from 'react'
import { IconRouter } from '@tabler/icons-react'
import { Button } from '@/components/form'
import { CodeValue, SkeletonBlock } from '@/components/common'
import { useTheme } from '@/theme'
import { useServicesModemSettingsCode } from '../services'

interface SettingsCodeCardProps {
  modemId: string
  serialNumber: string | null
  ssid: string | null
  onDone: () => void
}

/**
 * O que o operador leva do cadastro para a bancada.
 *
 * Série e código aparecem juntos só aqui: o código fica fora da listagem, e é
 * ele que baixa a configuração inteira do aparelho. A série é mostrada porque é
 * por ela que o modem passa a ser identificado em toda a plataforma.
 *
 * @param modemId identificador do modem recém-cadastrado
 * @param serialNumber a série gerada no cadastro
 * @param ssid o nome da rede gerado no cadastro
 * @param onDone chamado quando o operador termina de anotar
 */
const SettingsCodeCard: FC<SettingsCodeCardProps> = ({
  modemId,
  serialNumber,
  ssid,
  onDone
}) => {
  const { theme } = useTheme()

  const { settingsCode, loadingSettingsCode } =
    useServicesModemSettingsCode(modemId)

  return (
    <div
      className="flex w-full max-w-xl flex-col gap-6 rounded-lg p-6"
      style={{ backgroundColor: theme.background.secondary }}
    >
      <div className="flex items-center gap-3">
        <IconRouter size={26} color={theme.text.secondary} />
        <span className="text-lg font-semibold">Modem cadastrado</span>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Número de série
        </span>
        <CodeValue valueType="copy">{serialNumber ?? '-'}</CodeValue>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Rede Wi-Fi
        </span>
        <CodeValue valueType="copy">{ssid ?? '-'}</CodeValue>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Código de fabricação
        </span>

        {loadingSettingsCode ? (
          <SkeletonBlock className="h-9 w-full rounded-md" />
        ) : (
          <CodeValue valueType="code">
            {settingsCode?.settingsCode ?? '-'}
          </CodeValue>
        )}
      </div>

      <span className="text-sm" style={{ color: theme.text.opacity }}>
        Na bancada, o operador digita o código de fabricação. O restante da
        configuração, inclusive a série, é baixado pelo próprio script.
      </span>

      <Button label="Concluir" onClick={onDone} />
    </div>
  )
}

export { SettingsCodeCard }
