import { useState, type FC } from 'react'
import { InfoBanner, ModalContainer } from '@/components/common'
import { Checkbox } from '@/components/form'
import { useGetItemImpactService } from '@/services/condominiums'
import { useTheme } from '@/theme'
import { SECTION_LABEL } from '../helpers'

interface DiscardDialogProps {
  open: boolean
  /** Os registros que o operador marcou */
  itemIds: string[]
  /** O que eles são, para a frase não dizer "3 itens" */
  description: string
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
}

/**
 * A confirmação do descarte, com o estrago na frente.
 *
 * Dois tipos de complemento — "Torre" e "Apto" — foram descartados por engano
 * numa importação real. A tela não disse nada, e o descarte derrubou 333
 * registros e travou a gravação de outros 1174, incluindo o armário. Descartar
 * é barato de clicar e caro de desfazer.
 *
 * Com vários marcados o diálogo **não soma** impactos: dependências se
 * sobrepõem, e um total inflado é tão enganoso quanto nenhum. Mostra o do
 * primeiro e diz que os demais levam os seus.
 */
const DiscardDialog: FC<DiscardDialogProps> = ({
  open,
  itemIds,
  description,
  loading,
  onClose,
  onConfirm
}) => {
  const { theme } = useTheme()
  const [acknowledged, setAcknowledged] = useState(false)

  const target = itemIds[0] ?? null
  const { data: impact, isLoading: loadingImpact } = useGetItemImpactService(
    open ? target : null
  )

  const dependentCount = impact?.total ?? 0
  const many = itemIds.length > 1

  return (
    <ModalContainer
      open={open}
      title={`Descartar ${itemIds.length} registro(s)?`}
      onClose={() => {
        setAcknowledged(false)
        onClose()
      }}
      closeText="Voltar"
      onConfirm={() => {
        setAcknowledged(false)
        onConfirm()
      }}
      confirmText={
        loading ? 'Descartando...' : `Descartar ${itemIds.length}`
      }
      confirmDisabled={!acknowledged}
      loading={loading}
    >
      <div className="flex flex-col gap-4">
        <span className="text-sm" style={{ color: theme.text.primary }}>
          {`${description} deixam de ser importados e continuam só no legado.`}
        </span>

        {loadingImpact && (
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Verificando o que depende deles...
          </span>
        )}

        {!loadingImpact && dependentCount > 0 && (
          <InfoBanner variant="error">
            <div className="flex flex-col gap-1.5">
              <span className="font-semibold">
                {`Isto leva junto mais ${dependentCount} registro(s)`}
              </span>
              {impact?.dependents.map((entry) => (
                <span key={entry.section} className="font-normal">
                  {`${entry.count} em ${SECTION_LABEL[entry.section] ?? entry.section}`}
                </span>
              ))}
              {many && (
                <span className="text-xs font-normal">
                  Contado para o primeiro selecionado — os demais levam os
                  dependentes deles junto.
                </span>
              )}
            </div>
          </InfoBanner>
        )}

        {!loadingImpact && dependentCount === 0 && (
          <InfoBanner variant="warning">
            Nenhum outro registro depende destes.
          </InfoBanner>
        )}

        <Checkbox
          checked={acknowledged}
          onCheck={() => setAcknowledged(!acknowledged)}
          label="Entendo que estes registros não serão importados, e que o que já foi gravado no destino não é desfeito por esta decisão."
        />
      </div>
    </ModalContainer>
  )
}

export { DiscardDialog }
