import { Form, Formik, type FormikConfig, type FormikValues } from 'formik'

interface WrapperFormProps extends FormikConfig<FormikValues> {
  formDirection?: 'row' | 'column'
  children: React.ReactNode
}

const WrapperForm = ({
  formDirection = 'column',
  children,
  ...formikProps
}: WrapperFormProps) => {
  const formikStyles = `flex flex-${formDirection === 'column' ? 'col' : 'row'} gap-4`
  return (
    <Formik {...formikProps}>
      <Form className={formikStyles}>{children}</Form>
    </Formik>
  )
}

export { WrapperForm }
