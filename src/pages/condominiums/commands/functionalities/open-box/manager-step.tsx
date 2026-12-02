import type { FC } from 'react'
import { useFormik } from 'formik'
import { IconUserShield } from '@tabler/icons-react'
import { InfoBanner, SkeletonBlock } from '@/components/common'
import { FormTitle, RadioList } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import type { IOpenBoxManager } from '../../types'

interface ManagerStepProps {
  managers: IOpenBoxManager[]
  loading: boolean
  sending: boolean
  managerId: string
  onBack: () => void
  onSend: (managerId: string) => void
}

const ManagerStep: FC<ManagerStepProps> = ({
  managers,
  loading,
  sending,
  managerId,
  onBack,
  onSend
}) => {
  const { theme } = useTheme()

  const formik = useFormik({
    initialValues: { managerId },
    onSubmit: (values) => onSend(values.managerId)
  })

  return (
    <FormWrapper
      formik={formik}
      onBack={onBack}
      confirmLabel="Enviar token"
      confirmDisabled={!formik.values.managerId}
      loading={sending}
    >
      <FormTitle
        title="Quem vai autorizar a abertura"
        icon={<IconUserShield size={20} />}
      />
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        O gestor escolhido recebe o token pelo WhatsApp. A lista traz quem tem
        perfil Backoffice ou Devops e telefone cadastrado.
      </span>

      {loading ? (
        <SkeletonBlock className="h-24 w-full" />
      ) : managers.length ? (
        <RadioList
          name="managerId"
          options={managers.map(({ id, name }) => ({ value: id, label: name }))}
        />
      ) : (
        <InfoBanner variant="warning">
          Nenhum gestor disponível para autorizar a abertura.
        </InfoBanner>
      )}
    </FormWrapper>
  )
}

export { ManagerStep }
