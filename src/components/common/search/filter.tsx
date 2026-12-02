/* eslint-disable @typescript-eslint/no-unsafe-function-type */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { Fragment, useEffect, useMemo, useRef, useState, type FC } from 'react'
import { IconFilter } from '@tabler/icons-react'
import { Formik, Form, type FormikProps } from 'formik'
import dayjs from 'dayjs'
import { useTheme } from '@/theme'
import { loginStore } from '@/store'
import { useListingFilters } from '@/contexts/filters-context'
import {
  useGetFilterOptions,
  useGetFiltersAndOrders,
  type PageTitles
} from '@/services/filters'
import type { IFilter } from '@/types/common'
import { asList, asParam, drawerFormValues } from '@/helpers/filters'
import { removeDigit, validateValueTypeOf } from '@/utils'
import { Input, Select, Switch, DatePicker } from '@/components/form'
import { Badge, IconButton, Tooltip } from '../index'
import { FilterDrawer } from './filter-drawer'

const getFilterMainOperator = (filter?: IFilter) => {
  return filter?.operators[0]
}

const normalizeFilters = (
  formData: any,
  filters: IFilter[],
  setActiveCondoFilter: Function
) => {
  const filtersParams: any = {}
  Object.entries(formData).forEach(([attribute, value]: any[]) => {
    if (!value) return
    const currentFilter = filters.find(
      (filter) => filter.attribute === attribute
    )

    const mainOperator = getFilterMainOperator(currentFilter)

    if (currentFilter && mainOperator) {
      // A seleção múltipla guarda um array — o `typeof value !== 'object'` que
      // protege o ramo escalar deixaria a cláusula `in` de fora.
      if (mainOperator === 'in' && currentFilter.type === 'enum') {
        const selected = asList(value)
        if (selected.length) {
          filtersParams[`${attribute}[${mainOperator}]`] = asParam(selected)
        }
      } else if (typeof value !== 'object') {
        if (attribute.includes('condo')) {
          const condo = filters.find((f) => f.attribute === attribute)
          const index = condo?.enumValues.indexOf(value)
          if (index) {
            setActiveCondoFilter(condo?.enumLabels[index])
          }
        }

        value = String(value)
        const isNumeric = validateValueTypeOf(value)
        filtersParams[`${attribute}[${mainOperator}]`] = isNumeric
          ? removeDigit(value).trim()
          : value.trim() || undefined
      }
    }

    const { startDate, endDate } = formData[attribute]

    if (startDate || endDate) {
      const startDateString =
        startDate && dayjs(startDate).startOf('day').toISOString()
      const endDateString = endDate && dayjs(endDate).endOf('day').toISOString()

      if (startDateString && endDateString) {
        filtersParams[`${attribute}[bet]`] =
          `${startDateString},${endDateString}`
      } else if (startDateString) {
        filtersParams[`${attribute}[gte]`] = startDateString
      } else if (endDateString) {
        filtersParams[`${attribute}[lte]`] = endDateString
      }
    }
  })

  return filtersParams
}

const normalizeEnumFields = (values: string[] = [], labels: string[] = []) => {
  return values.map((v, index) => ({ value: v, label: labels[index] }))
}

const Filter: FC<{
  pageTitles: keyof typeof PageTitles
  mode?: 'button' | 'text'
}> = ({ pageTitles, mode = 'button' }) => {
  const { theme } = useTheme()
  const { data: { filters } = {} } = useGetFiltersAndOrders(pageTitles)
  const { getByPath } = useGetFilterOptions()
  const accountType = loginStore.getState().currAccount?.type

  const {
    activeFilters,
    setActiveDynamicFilters,
    setSearchPlaceholder,
    clearActiveFilters,
    setActiveCondoFilter
  } = useListingFilters()

  const [filtersDrawerOpen, setFiltersDrawerOpen] = useState(false)
  const formikRef = useRef<FormikProps<any>>(null)

  const totalActiveFilters = useMemo(
    () =>
      Object.keys(activeFilters).filter(
        (filterKey) =>
          !(
            filterKey.startsWith('order') ||
            filterKey.startsWith('search') ||
            filterKey.startsWith('limit') ||
            filterKey.startsWith('offset')
          )
      ).length,
    [activeFilters]
  )

  // Os filtros aplicados vivem na URL: ao voltar para a listagem o drawer abre
  // com o que está valendo, senão aplicar de novo apagaria o recorte anterior.
  const initialValues = useMemo(
    () => drawerFormValues(filters, activeFilters),
    [filters, activeFilters]
  )

  const emptyValues = useMemo(() => drawerFormValues(filters), [filters])

  useEffect(() => {
    if (filters) {
      setSearchPlaceholder(
        filters?.find(
          (filter: { operators: string }) => filter.operators === 'search'
        )?.label ?? ''
      )

      for (const filter of filters) {
        const { subFilterSettings } = filter
        if (subFilterSettings?.path) {
          getByPath(
            subFilterSettings.path.replace('{{account}}', accountType || '')
          )
            .then((res) => {
              const data = res.data.data || res.data
              filter.enumLabels = data.map(
                (opt: any) => opt[subFilterSettings.showAttribute] || opt.name
              )
              filter.enumValues = data.map(
                (opt: any) => opt[subFilterSettings.useAttribute]
              )
            })
            .catch((err) => console.log(err))
        }
      }
    }
  }, [filters])

  const handleToggleFiltersDrawer = () => {
    setFiltersDrawerOpen((prev) => !prev)
  }

  const handleSubmit = (values: any) => {
    if (!filters) return
    const filtersParams = normalizeFilters(
      values,
      filters,
      setActiveCondoFilter
    )
    setActiveDynamicFilters(filtersParams)
    setFiltersDrawerOpen(false)
  }

  const handleReset = () => {
    formikRef.current?.resetForm({ values: emptyValues })
    clearActiveFilters()
    setFiltersDrawerOpen(false)
  }

  if (!filters) return null
  return (
    <>
      {mode === 'text' ? (
        <div className="flex items-center gap-1 text-sm">
          Filtrar:
          <IconButton onClick={handleToggleFiltersDrawer}>
            <Badge count={totalActiveFilters}>
              <IconFilter size={18} color={theme.text.secondary} />
            </Badge>
          </IconButton>
        </div>
      ) : (
        <Tooltip text="Filtros">
          <IconButton onClick={handleToggleFiltersDrawer}>
            <Badge count={totalActiveFilters}>
              <IconFilter size={22} color={theme.text.secondary} />
            </Badge>
          </IconButton>
        </Tooltip>
      )}

      <Formik
        innerRef={formikRef}
        initialValues={initialValues}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ submitForm }) => (
          <FilterDrawer
            isOpen={filtersDrawerOpen}
            toggle={handleToggleFiltersDrawer}
            onReset={handleReset}
            onSubmit={submitForm}
          >
            <Form className="flex flex-col gap-4">
              {filters.map((filter: IFilter, index: number) => {
                if (filter.operators === 'search') return null

                if (
                  (filter.type === 'string' || filter.type === 'number') &&
                  !filter.isLink
                ) {
                  return (
                    <Input
                      key={index}
                      name={filter.attribute}
                      label={filter.label || filter.attribute}
                      type={filter.type === 'string' ? 'text' : 'number'}
                    />
                  )
                }

                if (filter.type === 'enum' || filter.isLink) {
                  return (
                    <Select
                      key={index}
                      name={filter.attribute}
                      label={filter.label || filter.attribute}
                      options={normalizeEnumFields(
                        filter.enumValues,
                        filter.enumLabels || filter.enumValues
                      )}
                      multiple={filter.mainOperator === 'in'}
                      searchable
                    />
                  )
                }

                if (filter.type === 'boolean') {
                  return (
                    <Switch
                      key={index}
                      name={filter.attribute}
                      label={filter.label || filter.attribute}
                    />
                  )
                }

                if (filter.type === 'date') {
                  return (
                    <Fragment key={index}>
                      <DatePicker
                        name={`${filter.attribute}.startDate`}
                        label={`${filter.label} - Início`}
                        maxDate={new Date()}
                      />
                      <DatePicker
                        name={`${filter.attribute}.endDate`}
                        label={`${filter.label} - Fim`}
                        maxDate={new Date()}
                      />
                    </Fragment>
                  )
                }

                return null
              })}
            </Form>
          </FilterDrawer>
        )}
      </Formik>
    </>
  )
}

export { Filter }
