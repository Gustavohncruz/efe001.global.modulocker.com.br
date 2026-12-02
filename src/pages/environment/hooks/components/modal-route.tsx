import type { FC } from 'react'
import { Form, Formik } from 'formik'
import toast from 'react-hot-toast'
import { IconKey, IconRoute, IconStack2 } from '@tabler/icons-react'
import { InfoBanner, ModalContainer } from '@/components/common'
import { FormTitle, Input, Switch } from '@/components/form'
import type { IHookRoute } from '@/pages/environment/types'
import { routeFormValues, toRoutePayload } from '../helpers'
import { hookRouteSchema } from '../schema'
import { useServicesSaveHookRoute } from '../services'

interface ModalRouteProps {
  open: boolean
  route?: IHookRoute
  onClose: () => void
  onSaved: () => void
}

const ModalRoute: FC<ModalRouteProps> = ({ open, route, onClose, onSaved }) => {
  const { createHookRoute, updateHookRoute, savingHookRoute } =
    useServicesSaveHookRoute()
  const editing = !!route

  return (
    <Formik
      enableReinitialize
      initialValues={routeFormValues(route)}
      validationSchema={hookRouteSchema}
      onSubmit={async (values, { resetForm }) => {
        const payload = toRoutePayload(values, editing)

        await toast.promise(
          route ? updateHookRoute(route.id, payload) : createHookRoute(payload),
          {
            loading: 'Salvando rota...',
            success: editing ? 'Rota atualizada' : 'Rota criada'
          }
        )
        resetForm()
        onClose()
        onSaved()
      }}
    >
      {({ submitForm, values, resetForm }) => (
        <ModalContainer
          title={editing ? `Editar rota ${route.arg}` : 'Nova rota de entrada'}
          open={open}
          size="lg"
          onClose={() => {
            resetForm()
            onClose()
          }}
          onConfirm={submitForm}
          confirmText="Salvar"
          loading={savingHookRoute}
        >
          <Form className="flex flex-col gap-4">
            <FormTitle title="Rota" icon={<IconRoute size={20} />} />
            <Input
              name="arg"
              label="Nome da rota"
              placeholder="asaas"
              maxLength={256}
              required
            />

            <FormTitle title="Repasse" icon={<IconStack2 size={20} />} />
            <Switch name="sendToQueue" label="Repassar para fila RabbitMQ" />
            {values.sendToQueue && (
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 md:col-span-6">
                  <Input name="exchange" label="Exchange" required />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <Input name="routingKey" label="Routing key" required />
                </div>
                <div className="col-span-12">
                  <Input name="queue" label="Fila (opcional)" />
                </div>
              </div>
            )}

            <FormTitle title="Autenticação" icon={<IconKey size={20} />} />
            <Switch name="useHeader" label="Exigir token no header" />
            {values.useHeader && (
              <Input
                name="headerName"
                label="Nome do header"
                placeholder="asaas-access-token"
                maxLength={128}
                required
              />
            )}
            <Input
              name="headerValue"
              label={
                values.useHeader
                  ? 'Token esperado no header'
                  : 'Verify token (verificação da Meta)'
              }
              type="password"
              autoComplete="new-password"
              maxLength={512}
              placeholder={
                route?.hasHeaderValue ? 'Mantido: digite para trocar' : ''
              }
            />
            {editing && route.hasHeaderValue && (
              <InfoBanner variant="info">
                O token gravado não é exibido. Deixe em branco para mantê-lo.
              </InfoBanner>
            )}
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalRoute }
