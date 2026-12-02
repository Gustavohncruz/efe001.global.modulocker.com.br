import { useMemo } from 'react'
import { useFormik } from 'formik'
import toast from 'react-hot-toast'
import {
  Accordion,
  EmptyState,
  FilterButton,
  RefreshButton,
  SkeletonCard
} from '@/components/common'
import { Input } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useServicesPagesTimeout } from '../../services'
import { MIN_PAGE_TIMEOUT_MS, pagesTimeoutSchema } from '../../schema'
import type { ITimeoutPage } from '../../types'

interface TimeoutValues {
  pages: ITimeoutPage[]
}

const Timeout = ({ serialNumber }: { serialNumber: string }) => {
  const {
    pagesTimeout,
    getPagesTimeout,
    loadingPagesTimeout,
    refreshingPagesTimeout,
    writePagesTimeout,
    loadingWritePagesTimeout
  } = useServicesPagesTimeout(serialNumber)

  const configuredPages = useMemo(
    () =>
      (pagesTimeout?.pages ?? []).map(({ page, timeout }) => ({
        page,
        timeout
      })),
    [pagesTimeout]
  )
  const availablePages = pagesTimeout?.availablePages ?? []

  const savePages = async (pages: ITimeoutPage[]) => {
    const response = await writePagesTimeout({ serialNumber, pages })
    if (response?.result === 'Exception') throw new Error()
  }

  const formik = useFormik<TimeoutValues>({
    initialValues: { pages: configuredPages },
    enableReinitialize: true,
    validationSchema: pagesTimeoutSchema,
    onSubmit: ({ pages }) =>
      toast
        .promise(savePages(pages), {
          loading: 'Salvando...',
          success: 'Timeouts salvos com sucesso!',
          error: 'Erro ao salvar as configurações de timeout.'
        })
        .then(() => getPagesTimeout())
        .catch(() => undefined)
  })

  const selectedPages = formik.values.pages

  const togglePage = (page: string) =>
    formik.setFieldValue(
      'pages',
      selectedPages.some((item) => item.page === page)
        ? selectedPages.filter((item) => item.page !== page)
        : [
            ...selectedPages,
            {
              page,
              timeout:
                configuredPages.find((item) => item.page === page)?.timeout ??
                MIN_PAGE_TIMEOUT_MS
            }
          ]
    )

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <RefreshButton
          onClick={getPagesTimeout}
          loading={loadingPagesTimeout || refreshingPagesTimeout}
        />
      </div>

      {loadingPagesTimeout ? (
        <SkeletonCard mode="list" lineCount={3} />
      ) : (
        <FormWrapper<TimeoutValues>
          formik={formik}
          confirmLabel="Enviar"
          confirmDisabled={!formik.dirty}
          loading={loadingWritePagesTimeout}
        >
          <Accordion title="Telas">
            {availablePages.length ? (
              <div className="flex flex-wrap gap-2">
                {availablePages.map((page) => (
                  <FilterButton
                    key={page}
                    active={selectedPages.some((item) => item.page === page)}
                    onClick={() => togglePage(page)}
                  >
                    {page}
                  </FilterButton>
                ))}
              </div>
            ) : (
              <EmptyState message="O equipamento não informou telas." />
            )}
          </Accordion>

          {selectedPages.length ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {selectedPages.map((item, index) => (
                <Input
                  key={item.page}
                  name={`pages.${index}.timeout`}
                  label={`${item.page} (ms)`}
                  type="number"
                  min={MIN_PAGE_TIMEOUT_MS}
                  step={1000}
                />
              ))}
            </div>
          ) : (
            <EmptyState message="Nenhuma tela com timeout configurado." />
          )}
        </FormWrapper>
      )}
    </div>
  )
}

export { Timeout }
