import type { FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconAlertTriangle, IconCircleCheck } from '@tabler/icons-react'
import { CodeValue, ModalContainer, Spinner, TdItem } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme, withAlpha } from '@/theme'
import { BOX_SIZES, formatDateTime } from '../../modulockers/components'
import type { IBoxCell } from '../../types'
import { useServicesBoxRent } from '../services'
import { BOX_STATE, boxStateOf } from './box-state'

interface ModalBoxDetailProps {
  open: boolean
  box?: IBoxCell
  onClose: () => void
}

const ModalBoxDetail: FC<ModalBoxDetailProps> = ({ open, box, onClose }) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  const state = boxStateOf(box)

  const { rentDetail, loadingRent } = useServicesBoxRent(
    box?.occupied ? (box?.rentDeviceId ?? undefined) : undefined
  )

  return (
    <ModalContainer
      open={open}
      title={`Box ${box?.tag ?? ''}`}
      size="md"
      onClose={onClose}
    >
      {!box ? null : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              Tamanho {box.size !== null ? (BOX_SIZES[box.size] ?? '-') : '-'}
            </span>

            <span
              className="rounded-full px-2.5 py-1 text-xs font-semibold uppercase"
              style={{
                backgroundColor: withAlpha(BOX_STATE[state].color, 0.15),
                color: BOX_STATE[state].color
              }}
            >
              {BOX_STATE[state].label}
            </span>
          </div>

          {state === 'free' && (
            <div className="flex flex-col items-center gap-2 py-6">
              <IconCircleCheck
                size={44}
                style={{ color: BOX_STATE.free.color }}
              />
              <span
                className="text-sm font-semibold"
                style={{ color: BOX_STATE.free.color }}
              >
                Box disponível
              </span>
            </div>
          )}

          {(state === 'tampered' || state === 'open') && (
            <div
              className="flex items-start gap-2 rounded-lg border p-3"
              style={{
                borderColor: BOX_STATE[state].color,
                backgroundColor: withAlpha(BOX_STATE[state].color, 0.12)
              }}
            >
              <IconAlertTriangle
                size={20}
                style={{ color: BOX_STATE[state].color }}
              />
              <span className="text-sm">{BOX_STATE[state].label}</span>
            </div>
          )}

          {state === 'unknown' && (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              Este box não está registrado no barramento do equipamento.
            </span>
          )}

          {box.occupied && (
            <>
              <hr style={{ borderColor: theme.border.secondary }} />

              <Spinner active={loadingRent} />

              {!loadingRent && !rentDetail && (
                <span className="text-sm" style={{ color: theme.text.opacity }}>
                  O equipamento diz que o box está ocupado, mas a reserva ainda
                  não chegou ao servidor. Ela chega quando ele reconectar.
                </span>
              )}

              {!loadingRent && !!rentDetail && (
                <>
                  <div className="grid grid-cols-12 gap-2">
                    <TdItem
                      attribute="Documento"
                      value={rentDetail.userDoc}
                      colProps="col-span-6"
                    />
                    <TdItem
                      attribute="Senha"
                      value={
                        <CodeValue valueType="password">
                          {rentDetail.password ?? '-'}
                        </CodeValue>
                      }
                      colProps="col-span-6"
                    />
                    <TdItem
                      attribute="Reserva"
                      value={rentDetail.code ?? '-'}
                      colProps="col-span-6 code"
                    />
                    <TdItem
                      attribute="Início"
                      value={formatDateTime(rentDetail.startedAt)}
                      colProps="col-span-6"
                    />
                  </div>

                  <div className="flex">
                    <Button
                      label="Ver na tela de reservas"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(
                          `/mlsw/reservas?limit=20&offset=0&search=${
                            rentDetail.code ?? rentDetail.userDoc
                          }`
                        )
                      }
                    />
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
    </ModalContainer>
  )
}

export { ModalBoxDetail }
