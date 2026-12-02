import { useState, type FC } from 'react'
import { Form, Formik } from 'formik'
import toast from 'react-hot-toast'
import { InfoBanner, ModalContainer } from '@/components/common'
import { Input, Select } from '@/components/form'
import { notificationSeverityLabel } from '@/helpers/platform-notifications'
import type { PlatformNotificationSeverity } from '@/pages/notifications/types'
import { sendNotificationSchema } from '../schema'
import { useServicesSendAdminNotification } from '../services'

interface SendNotificationValues {
  recipientUserIds: string[]
  title: string
  body: string
  severity: PlatformNotificationSeverity
  route: string
}

const initialValues: SendNotificationValues = {
  recipientUserIds: [],
  title: '',
  body: '',
  severity: 'info',
  route: ''
}

const SEVERITY_OPTIONS = (
  Object.keys(notificationSeverityLabel) as PlatformNotificationSeverity[]
).map((value) => ({ value, label: notificationSeverityLabel[value] }))

interface ModalSendNotificationProps {
  open: boolean
  usersOptions: { value: string; label: string }[]
  loadingUsers: boolean
  onClose: () => void
  onSent: () => void
}

const ModalSendNotification: FC<ModalSendNotificationProps> = ({
  open,
  usersOptions,
  loadingUsers,
  onClose,
  onSent
}) => {
  const [problems, setProblems] = useState<string[]>([])
  const {
    sendAdminNotification,
    sendingAdminNotification,
    sendNotificationProblems
  } = useServicesSendAdminNotification()

  const close = () => {
    setProblems([])
    onClose()
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={sendNotificationSchema}
      onSubmit={async (values, { resetForm }) => {
        setProblems([])
        const route = values.route.trim()

        try {
          await toast.promise(
            sendAdminNotification({
              recipientUserIds: values.recipientUserIds,
              title: values.title.trim(),
              body: values.body.trim(),
              severity: values.severity,
              ...(route && { route })
            }),
            {
              loading: 'Enviando notificação...',
              success: 'Notificação enviada'
            }
          )
          resetForm()
          close()
          onSent()
        } catch (error) {
          setProblems(sendNotificationProblems(error))
        }
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title="Enviar notificação"
          open={open}
          size="lg"
          onClose={close}
          onConfirm={submitForm}
          confirmText="Enviar"
          loading={sendingAdminNotification}
        >
          <Form className="flex flex-col gap-4">
            {!!problems.length && (
              <InfoBanner variant="error">
                <ul className="list-disc pl-4">
                  {problems.map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
              </InfoBanner>
            )}
            <Select
              name="recipientUserIds"
              label="Destinatários"
              placeholder="Selecione os usuários"
              options={usersOptions}
              loading={loadingUsers}
              multiple
              searchable
              required
            />
            <Input name="title" label="Título" maxLength={200} required />
            <Input
              name="body"
              label="Mensagem"
              rows={4}
              maxLength={1000}
              required
            />
            <Select
              name="severity"
              label="Gravidade"
              options={SEVERITY_OPTIONS}
              required
            />
            <Input
              name="route"
              label="Rota (opcional)"
              placeholder="/condominiums/transactions?id[eq]=..."
            />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalSendNotification }
