import { useState } from 'react'
import * as Yup from 'yup'
import { Formik, Form } from 'formik'
import toast from 'react-hot-toast'
import { CodeValue, ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { MESSAGES } from '@/constants/messages'
import { useTheme } from '@/theme'
import { useServicesGvOffModulockerActions } from '../services'

interface ModalGeneratePinProps {
  open: boolean
  onClose: () => void
}

interface GeneratePinValues {
  pin: string
}

const initialValues: GeneratePinValues = { pin: '' }

const validationSchema = Yup.object().shape({
  pin: Yup.string()
    .length(8, 'O PIN deve ter 8 caracteres')
    .required(MESSAGES.validation.required)
})

const ModalGeneratePin = ({ open, onClose }: ModalGeneratePinProps) => {
  const { theme } = useTheme()
  const [password, setPassword] = useState('')
  const { postGvOffGenPin, generatingPin } =
    useServicesGvOffModulockerActions()

  const handleClose = () => {
    setPassword('')
    onClose()
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values) => {
        toast.promise(postGvOffGenPin(values.pin), {
          loading: 'Gerando senha...',
          success: (res) => {
            setPassword(res?.password ?? '')
            return 'Senha gerada com sucesso!'
          },
          error: 'Falha ao gerar a senha'
        })
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title="Gerador de PIN"
          open={open}
          onClose={handleClose}
          closeText="Fechar"
          onConfirm={submitForm}
          confirmText="Gerar senha"
          loading={generatingPin}
        >
          <Form className="flex flex-col gap-4">
            <Input
              name="pin"
              label="PIN"
              type="number"
              placeholder="Informe o PIN de 8 dígitos"
              required
            />
            <div
              className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm"
              style={{
                borderColor: theme.border.secondary,
                color: theme.text.primary
              }}
            >
              <span className="font-semibold uppercase">Senha gerada:</span>
              {password ? (
                <CodeValue valueType="password">{password}</CodeValue>
              ) : (
                <span style={{ color: theme.text.opacity }}>***</span>
              )}
            </div>
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalGeneratePin }
