import type { FC } from 'react'
import { IconMapPin } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import type { IInstallationSite } from '../../types'

interface SiteThumbProps {
  site?: IInstallationSite
}

/** Quanto do mapa aparece em volta do ponto, em grau decimal. */
const SPAN = 0.004

/**
 * Onde o modem está: um mapa pequeno e o endereço.
 *
 * A imagem vem do OpenStreetMap por `<iframe>` embed, e não da biblioteca de
 * mapa: uma instância de Leaflet por linha da listagem seria uma dúzia de mapas
 * interativos disputando a tela, e o card só precisa mostrar onde é.
 *
 * Sem local cadastrado ou sem coordenada, o mapa não aparece — o endereço, se
 * houver, aparece sozinho. Ponto ausente é diferente de ponto em `0,0`, que cai
 * no meio do Atlântico.
 *
 * @param site o local do modem, quando ele tem um
 */
const SiteThumb: FC<SiteThumbProps> = ({ site }) => {
  const { theme } = useTheme()

  if (!site) return null

  const hasPoint = !!site.latitude && !!site.longitude

  const bbox = hasPoint
    ? [
        Number(site.longitude) - SPAN,
        Number(site.latitude) - SPAN,
        Number(site.longitude) + SPAN,
        Number(site.latitude) + SPAN
      ].join(',')
    : ''

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <IconMapPin size={16} className="opacity-60" />
        <span className="text-sm">{site.name}</span>
      </div>

      {site.address ? (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {site.address}
        </span>
      ) : null}

      {hasPoint ? (
        <iframe
          title={`Mapa de ${site.name}`}
          className="h-24 w-full rounded-lg border-0"
          loading="lazy"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${site.latitude},${site.longitude}`}
        />
      ) : null}
    </div>
  )
}

export { SiteThumb }
