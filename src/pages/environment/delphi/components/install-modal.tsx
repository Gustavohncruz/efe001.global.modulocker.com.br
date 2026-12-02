import type { FC } from 'react'
import { FormikProvider, useFormik } from 'formik'
import { toast } from 'react-hot-toast'
import { InfoBanner, ModalContainer, Segmented } from '@/components/common'
import { Input } from '@/components/form'
import type { DelphiInstallStrategy } from '@/pages/environment/types'
import { useTheme } from '@/theme'
import {
  STRATEGY_LABELS,
  STRATEGY_OPTIONS,
  installRequest,
  isPrerelease,
  isSnapshot
} from '../helpers'
import { INSTALL_REASON_MAX, installSchema } from '../schema'
import { useServicesDelphiInstall } from '../services'

export interface InstallTarget {
  version: string
  artifactId?: string
  sha256?: string
}

interface InstallModalProps {
  hostId: string
  installed: string | null
  target: InstallTarget
  onClose: () => void
  onDone: () => void
}

const InstallModal: FC<InstallModalProps> = ({
  hostId,
  installed,
  target,
  onClose,
  onDone
}) => {
  const { theme } = useTheme()
  const { installRelease, requestingInstall } = useServicesDelphiInstall()
  const rollback = isSnapshot(target.version)

  const formik = useFormik<{ strategy: DelphiInstallStrategy; reason: string }>(
    {
      initialValues: { strategy: 'rollout', reason: '' },
      validationSchema: installSchema,
      validateOnMount: true,
      onSubmit: ({ strategy, reason }) =>
        toast
          .promise(
            installRelease(hostId, installRequest(target, strategy, reason)),
            {
              loading: `Pedindo a instalação de ${target.version}…`,
              success:
                'Instalação pedida. O andamento aparece em Instalações, atualizado a cada 10 s.',
              error: (err) =>
                err?.response?.data?.message ?? 'O ews038 recusou a instalação.'
            }
          )
          .then(
            () => {
              onDone()
              onClose()
            },
            () => undefined
          )
    }
  )

  return (
    <ModalContainer
      title={
        rollback
          ? `Voltar ao ${target.version}?`
          : `Instalar ${target.version}?`
      }
      open
      size="lg"
      onClose={onClose}
      onConfirm={formik.submitForm}
      confirmText={rollback ? 'Voltar agora' : 'Instalar agora'}
      confirmDisabled={!formik.isValid}
      loading={requestingInstall}
    >
      <FormikProvider value={formik}>
        <div className="flex flex-col gap-4 text-left">
          <span className="font-mono text-sm font-semibold break-all">
            {installed ?? 'versão anterior à pipeline'} → {target.version}
          </span>
          {isPrerelease(target.version) && (
            <InfoBanner variant="warning">
              Versão da devel (pré-release). Na produção, instale só depois de
              validada na máquina de desenvolvimento.
            </InfoBanner>
          )}
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold">Estratégia</span>
            <Segmented
              value={formik.values.strategy}
              options={STRATEGY_OPTIONS}
              onChange={(value) => formik.setFieldValue('strategy', value)}
            />
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {STRATEGY_LABELS[formik.values.strategy]}.{' '}
              {formik.values.strategy === 'rollout'
                ? 'Cada serviço precisa ficar saudável antes do próximo; se um falha, todos os já trocados voltam.'
                : 'Se um serviço falha, todos voltam ao que estava.'}
            </span>
          </div>
          <InfoBanner variant="info">
            Cada serviço trocado fica fora do ar por alguns segundos. Antes de
            trocar, a máquina guarda um snapshot do que está instalado: é o
            rollback desta instalação.
          </InfoBanner>
          <Input
            name="reason"
            label="Motivo"
            required
            rows={3}
            maxLength={INSTALL_REASON_MAX}
          />
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Vai para o histórico de instalações e para o audit log com o seu
            usuário.
          </span>
        </div>
      </FormikProvider>
    </ModalContainer>
  )
}

export { InstallModal }
