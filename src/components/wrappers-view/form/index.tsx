import type { FormEvent, JSX, ReactNode } from 'react'
import {
  Formik,
  FormikProvider,
  Form,
  type FormikConfig,
  type FormikContextType,
  type FormikValues
} from 'formik'
import { IconChevronLeft } from '@tabler/icons-react'
import { Button } from '@/components/form'
import { Spinner } from '@/components/common'

interface FormWrapperBaseProps {
  children: ReactNode
  onCancel?: () => void
  onBack?: () => void
  confirmLabel?: string
  cancelLabel?: string
  backLabel?: string
  confirmDisabled?: boolean
  loading?: boolean
  readonly?: boolean
  confirmIcon?: JSX.Element
  onConfirm?: () => void
}

type FormWrapperProps<Values extends FormikValues> = FormWrapperBaseProps &
  (
    | ({ formik: FormikContextType<Values> } & Partial<FormikConfig<Values>>)
    | ({ formik?: undefined } & FormikConfig<Values>)
  )

/**
 * @param formik instância criada fora do wrapper (`useFormik`) — use só quando a
 * tela precisa ler/alterar os valores fora do formulário; sem ela o wrapper cria
 * o próprio Formik a partir de `initialValues`/`onSubmit`
 * @param onConfirm substitui o submit do botão de confirmar por um clique comum,
 * para quando a confirmação passa por uma etapa anterior (ex.: modal de aviso)
 */
const FormWrapper = <Values extends FormikValues>({
  children,
  onCancel,
  onBack,
  confirmLabel = 'Salvar',
  cancelLabel = 'Cancelar',
  backLabel = 'Voltar',
  confirmDisabled = false,
  loading = false,
  readonly = false,
  confirmIcon,
  formik,
  onConfirm,
  ...formikProps
}: FormWrapperProps<Values>) => {
  const content = (
    <Form
      className="flex flex-col gap-6"
      {...(onConfirm && {
        onSubmit: (event: FormEvent<HTMLFormElement>) => {
          event.preventDefault()
          onConfirm()
        }
      })}
    >
      <div className="flex flex-col gap-6 w-full lg:w-4/5 self-center">
        {children}
      </div>

      {!readonly && (
        <div className="flex items-center justify-between gap-3 pt-2 w-full lg:w-4/5 self-center">
          <div>
            {onBack && (
              <Button
                label={backLabel}
                variant="outline"
                type="button"
                onClick={onBack}
                disabled={loading}
                icon={<IconChevronLeft size={16} />}
              />
            )}
          </div>

          <div className="flex gap-3">
            {onCancel && (
              <Button
                label={cancelLabel}
                variant="outline"
                type="button"
                onClick={onCancel}
                disabled={loading}
              />
            )}
            <Button
              label={confirmLabel}
              variant="primary"
              type={onConfirm ? 'button' : 'submit'}
              onClick={onConfirm}
              disabled={loading || confirmDisabled}
              icon={confirmIcon}
            />
          </div>
        </div>
      )}
    </Form>
  )

  return (
    <>
      <Spinner active={loading} />
      {formik ? (
        <FormikProvider value={formik}>{content}</FormikProvider>
      ) : (
        <Formik {...(formikProps as FormikConfig<Values>)}>{content}</Formik>
      )}
    </>
  )
}

export { FormWrapper }
