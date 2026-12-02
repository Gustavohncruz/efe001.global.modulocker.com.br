import type { FC } from 'react'
import { KpiItem, SectionCard } from '@/pages/dashboard/components'
import type { ConnectionKind } from '@/pages/dashboard/types'
import { connectionLabel, resumoRede, type Equipamento } from '../../helpers'
import { notas, tomDeEstado } from '../helpers'

interface EquipmentSectionProps {
  equipamento: Equipamento
  fallback: {
    appVersion: string | null
    connectionKind: ConnectionKind | null
    carrier: string | null
    iccid: string | null
  }
  loading: boolean
  leitura?: string
  onNetwork: () => void
}

const EquipmentSection: FC<EquipmentSectionProps> = ({
  equipamento,
  fallback,
  loading,
  leitura,
  onNetwork
}) => {
  const { android, hardware, controladora, fonte, rede, camera } = equipamento

  const kind = rede?.kind ?? fallback.connectionKind
  const notaRede = rede
    ? resumoRede(rede)
    : [fallback.carrier, fallback.iccid ? `SIM ${fallback.iccid}` : null]
        .filter(Boolean)
        .join(' · ')

  return (
    <SectionCard title="Equipamento" badge={leitura}>
      <KpiItem
        label="APK"
        value={equipamento.apk ?? fallback.appVersion ?? '-'}
        loading={loading}
      />
      <KpiItem
        label="Android"
        value={android.versao ?? '-'}
        note={notas([
          android.sdk !== null ? `SDK ${android.sdk}` : null,
          android.build ? `build de ${android.build}` : null
        ])}
        loading={loading}
      />
      <KpiItem
        label="Hardware"
        value={
          [hardware.fabricante, hardware.modelo].filter(Boolean).join(' ') ||
          '-'
        }
        note={notas([
          [hardware.placa, hardware.produto].filter(Boolean).join(' · ') ||
            null,
          hardware.arquitetura,
          hardware.buildNumber
        ])}
        loading={loading}
      />
      <KpiItem
        label="Banco"
        value={equipamento.banco === null ? '-' : String(equipamento.banco)}
        loading={loading}
      />
      <KpiItem
        label="Firmware da controladora"
        value={controladora.versao ?? '-'}
        tone={controladora.presente ? 'neutro' : 'atencao'}
        note={notas(
          controladora.presente
            ? [
                controladora.placa,
                controladora.build ? `build ${controladora.build}` : null
              ]
            : ['controladora não informou a versão']
        )}
        loading={loading}
      />
      <KpiItem
        label="Firmware da fonte"
        value={fonte.versao ?? '-'}
        tone={fonte.presente ? 'neutro' : 'atencao'}
        note={notas(
          fonte.presente
            ? [fonte.slot ? `slot ${fonte.slot}` : null]
            : ['fonte não informou a versão']
        )}
        loading={loading}
      />
      <KpiItem
        label="Rede"
        value={connectionLabel(kind)}
        tone={kind === 'none' ? 'critico' : 'neutro'}
        note={notas([
          notaRede || null,
          rede ? null : 'o APK ainda não publica a rede no status'
        ])}
        loading={loading}
        onClick={onNetwork}
        hint="Detalhes"
      />
      <KpiItem
        label="Câmera"
        value={!camera ? '-' : camera.ativa ? 'Ativa' : 'Inativa'}
        tone={tomDeEstado(camera?.ativa, camera?.ativa === false, 'atencao')}
        note={notas(
          camera
            ? [
                camera.rockchip ? 'Rockchip' : 'não Rockchip',
                camera.quantidade !== null
                  ? `${camera.quantidade} câmera(s)`
                  : null,
                camera.preview
                  ? 'com quadro de preview'
                  : 'sem quadro de preview'
              ]
            : []
        )}
        loading={loading}
      />
    </SectionCard>
  )
}

export { EquipmentSection }
