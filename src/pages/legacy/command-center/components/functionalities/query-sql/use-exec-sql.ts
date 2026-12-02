import { useMemo, useCallback } from 'react'
import { useFormik } from 'formik'
import { useCommandCenter } from '../../../context/command-center-context'
import { useServicesCommandCenter } from '../../../services'
import { SCRIPT_PREFIX, WARNING_KEYWORDS } from './constants'

export interface QueryFormValues {
  query: string
}

export interface SqlGridData {
  result?: boolean
  size?: number
  rows?: Record<string, unknown>[]
}

interface UseExecSQLParams {
  serialNumber: string
}

export const useExecSQL = ({ serialNumber }: UseExecSQLParams) => {
  const { querySQL } = useCommandCenter()
  const { execSQLResponse, postExecSQL, loadingPostExecSQL } = useServicesCommandCenter()

  const queryHistory = useMemo(() => querySQL.query, [querySQL])

  const formik = useFormik<QueryFormValues>({
    initialValues: { query: '' },
    onSubmit: (formData) => {
      const data = {
        modulocker: serialNumber,
        query: formData.query,
      }
      querySQL.setQuery(formData.query)
      postExecSQL(data)
    },
  })

  const isScriptCommand = useMemo(
    () => formik.values.query.trimStart().startsWith(SCRIPT_PREFIX),
    [formik.values.query],
  )

  const hasWarningKeywords = useMemo(() => {
    const queryLower = formik.values.query.toLowerCase()
    return WARNING_KEYWORDS.some((word) => queryLower.includes(word))
  }, [formik.values.query])

  const dataRows: SqlGridData = useMemo(() => {
    if (!execSQLResponse?.payload) {
      return {}
    }

    // Quem decide o renderizador é o comando enviado, não o formato da
    // resposta: script que devolve `rows` continua sendo script, e cair na
    // tabela esconderia a saída real.
    if (isScriptCommand) {
      return {
        result: execSQLResponse.payload.result,
        rows: execSQLResponse.payload,
      }
    }

    return {
      result: execSQLResponse.payload.result,
      size: execSQLResponse.payload?.size,
      rows: execSQLResponse.payload?.rows,
    }
  }, [execSQLResponse, isScriptCommand])

  const setQuery = useCallback(
    (query: string) => {
      formik.setFieldValue('query', query)
    },
    [formik],
  )

  const appendToQuery = useCallback(
    (text: string) => {
      formik.setFieldValue('query', `${formik.values.query} ${text}`)
    },
    [formik],
  )

  return {
    formik,
    loadingPostExecSQL,
    isScriptCommand,
    hasWarningKeywords,
    dataRows,
    queryHistory,
    setQuery,
    appendToQuery,
  }
}
