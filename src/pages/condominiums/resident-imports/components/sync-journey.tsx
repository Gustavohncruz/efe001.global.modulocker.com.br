import { Modal, SkeletonCard, StatusBadge } from '@/components/common'
import { useTheme } from '@/theme'
import type { IResidentImportItemSync } from '../../types'

interface SyncJourneyProps {
  name: string
  sync?: IResidentImportItemSync
  loading: boolean
  onClose: () => void
}

const attemptsLabel = (attempts: number) =>
  `${attempts} tentativa${attempts === 1 ? '' : 's'}`

/**
 * O que aconteceu com um morador **depois** de ele entrar na base: o
 * sincronismo com o legado e o envio a cada modulocker do condomínio.
 *
 * A jornada por serial é o que responde "chegou aos N equipamentos". Ela vem da
 * leitura da linha — a listagem traz só o "k de N", porque N seriais vezes a
 * página inteira é peso que a tabela não usa.
 */
export const SyncJourney = ({
  name,
  sync,
  loading,
  onClose
}: SyncJourneyProps) => {
  const { theme } = useTheme()

  const legacy = sync?.legacy
  const modulockers = sync?.modulockers

  return (
    <Modal
      open
      title={`Sincronismo de ${name}`}
      confirmText="Fechar"
      onClose={onClose}
      onConfirm={onClose}
    >
      {loading || !sync ? (
        <SkeletonCard mode="section" />
      ) : (
        <div className="flex flex-col gap-5">
          <section className="flex flex-col gap-2">
            <h4 className="font-semibold" style={{ color: theme.text.primary }}>
              Legado
            </h4>

            <div className="flex items-center gap-3">
              <StatusBadge tone={legacy?.done ? 'success' : 'error'} dot>
                {legacy?.done ? 'Sincronizado' : 'Pendente'}
              </StatusBadge>
              <span style={{ color: theme.text.opacity }}>
                {attemptsLabel(legacy?.attempts ?? 0)}
              </span>
            </div>

            {legacy?.errorMessage && (
              <span style={{ color: theme.text.error }}>
                {legacy.errorMessage}
              </span>
            )}
          </section>

          <section className="flex flex-col gap-2">
            <h4 className="font-semibold" style={{ color: theme.text.primary }}>
              Modulockers
            </h4>

            <div className="flex items-center gap-3">
              <StatusBadge
                tone={
                  modulockers && modulockers.accepted === modulockers.expected
                    ? 'success'
                    : 'error'
                }
                dot
              >
                {`${modulockers?.accepted ?? 0} de ${modulockers?.expected ?? 0}`}
              </StatusBadge>
              <span style={{ color: theme.text.opacity }}>
                {attemptsLabel(modulockers?.attempts ?? 0)}
              </span>
            </div>

            {modulockers?.devices?.length ? (
              <ul className="flex flex-col gap-2">
                {modulockers.devices.map((device) => (
                  <li
                    key={device.serial}
                    className="flex items-center justify-between gap-3"
                  >
                    <span style={{ color: theme.text.primary }}>
                      {device.serial}
                    </span>
                    <span
                      style={{
                        color: device.success
                          ? theme.text.opacity
                          : theme.text.error
                      }}
                    >
                      {device.success ? 'Recebeu' : (device.errorMessage ?? 'Recusou')}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <span style={{ color: theme.text.opacity }}>
                Nenhum envio registrado ainda.
              </span>
            )}
          </section>
        </div>
      )}
    </Modal>
  )
}
