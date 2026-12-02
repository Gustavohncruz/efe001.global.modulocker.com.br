import { useMemo } from 'react'
import toast from 'react-hot-toast'
import { Form, Formik } from 'formik'
import { ModalContainer } from '@/components/common'
import { Input, Select, Switch } from '@/components/form'
import type { IPagesForm, IPagesResponse } from '../../types'
import { useGetPagesService, useServicesPages } from '../services'
import { validationSchema } from '../schema'

interface ModalPageDataProps {
  open: boolean
  data?: IPagesResponse
  onClose: () => void
  onConfirm: () => void
}

const ModalPageData = ({
  open,
  data,
  onClose,
  onConfirm,
}: ModalPageDataProps) => {
  const { pagesData } = useGetPagesService()
  const { savePages } = useServicesPages(data ? 'PUT' : 'POST')

  // O valor da opção junta nome e path (`Dashboard.dashboard`) porque o payload
  // precisa dos dois: o `name` vai como `<nomeDoPai>#<nome>` e o `path` como
  // `<pathDoPai>/<path>`.
  const parents = useMemo(
    () =>
      pagesData?.data
        ?.filter((page) => !page.name.includes('#'))
        .map(({ name, path }) => ({ label: name, value: `${name}.${path}` })) ??
      [],
    [pagesData],
  )

  const modalTitle = useMemo(
    () => (data ? 'Editar Página' : 'Incluir Página'),
    [data],
  )

  const initialValues = useMemo(() => {
    if (!data)
      return {
        name: '',
        path: '',
        parent: undefined,
        description: '',
        modal: false,
      } as IPagesForm
    const hasParent = data.name.includes('#')
    const [parentName, childName] = data.name.split('#')
    const pathSegments = data.path.split('/').filter(Boolean)
    const parent = hasParent
      ? parents.find((p) => p.label === parentName)?.value
      : undefined
    return {
      name: hasParent ? childName : data.name,
      path: pathSegments[pathSegments.length - 1] ?? data.path,
      parent,
      description: data.description,
      modal: data.name.includes('@'),
    } as IPagesForm
  }, [data, parents])

  return (
    <Formik
      initialValues={initialValues}
      enableReinitialize
      validationSchema={validationSchema}
      onSubmit={(values) => {
        const payload = {
          name: values.parent
            ? `${values.parent.split('.')[0]}#${values.name}`
            : values.name,
          path: values.parent
            ? `${values.parent.split('.')[1]}/${values.path.toLowerCase()}`
            : values.path.toLowerCase(),
          description: values.description,
          modal: values.modal,
        }

        toast
          .promise(
            savePages(data?.id ? { ...payload, id: data.id } : payload),
            {
              loading: 'Enviando...',
              success: 'Página salva com sucesso!',
            },
          )
          .then(() => onConfirm())
      }}
    >
      {({ submitForm, resetForm }) => {
        const handleClose = () => {
          resetForm()
          onClose()
        }
        return (
          <ModalContainer
            title={modalTitle}
            open={open}
            onClose={handleClose}
            onConfirm={submitForm}
            confirmText="Enviar"
            closeText="Cancelar"
            size="xl"
          >
            <Form className="flex flex-col gap-5">
              <div className="grid grid-cols-4 gap-4">
                <div className="col-span-4 md:col-span-2">
                  <Input
                    name="name"
                    label="Nome"
                    placeholder="Digite o nome da página"
                    required
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <Input
                    name="path"
                    label="Path"
                    placeholder="Digite o caminho da página"
                    required
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <Select
                    name="parent"
                    options={parents}
                    label="Selecione o Menu Pai"
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <Input
                    name="description"
                    label="Descrição"
                    placeholder="Digite a descrição da página"
                    required
                  />
                </div>
                <div className="col-span-4 md:col-span-2 flex items-center">
                  <Switch name="modal" label="Modal" />
                </div>
              </div>
            </Form>
          </ModalContainer>
        )
      }}
    </Formik>
  )
}

export { ModalPageData }
