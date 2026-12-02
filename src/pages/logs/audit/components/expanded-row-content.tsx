/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import dayjs from 'dayjs'
import { JsonViewer, StatusBadge, TdItem } from '@/components/common'
import { useTheme } from '@/theme'
import { AuditOperation, type IAuditLogListItem } from '../../types'
import { useServicesGetLogsAuditDetail } from '../services'
import { getAuditOperationLabel, getAuditOperationTone } from './operation-labels'

interface ExpandedRowContentProps {
  log: IAuditLogListItem
}

const normalize = (value: any): any => {
  if (typeof value !== 'string') return value
  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}

const formatDiffValue = (value: any): string => {
  if (value === undefined) return '—'
  if (value === null) return 'null'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

const hasValidData = (value: any): boolean => {
  const parsed = normalize(value)
  if (parsed === null || parsed === undefined) return false
  if (typeof parsed === 'object') return Object.keys(parsed).length > 0
  return !!parsed
}

const ExpandedRowContent = ({ log }: ExpandedRowContentProps) => {
  const { theme } = useTheme()
  const { detail, loadingDetail } = useServicesGetLogsAuditDetail(log.id)

  const data = detail ?? log
  const isUpdate = data.operation === AuditOperation.UPDATE
  const isCreate = data.operation === AuditOperation.CREATE
  const isRemove = data.operation === AuditOperation.REMOVE

  const diffRows = useMemo(() => {
    if (!detail || !isUpdate) return []

    const fromObj = normalize(detail.from) ?? {}
    const toObj = normalize(detail.to) ?? {}
    const changedObj = normalize(detail.changed)

    const keys =
      changedObj && typeof changedObj === 'object'
        ? Object.keys(changedObj)
        : Array.from(
            new Set([
              ...Object.keys(
                fromObj && typeof fromObj === 'object' ? fromObj : {}
              ),
              ...Object.keys(toObj && typeof toObj === 'object' ? toObj : {})
            ])
          )

    return keys.map((key) => ({
      key,
      from: fromObj?.[key],
      to: toObj?.[key]
    }))
  }, [detail, isUpdate])

  if (loadingDetail && !detail) {
    return (
      <div
        className="flex items-center justify-center gap-2 p-6 text-sm"
        style={{ color: theme.text.opacity }}
      >
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#FF6500] border-t-transparent" />
        Carregando...
      </div>
    )
  }

  return (
    <div className="p-4">
      <div className="grid grid-cols-12 gap-3">
        <TdItem
          attribute="Ocorrido em"
          value={
            data.occurredAt
              ? dayjs(data.occurredAt).format('DD/MM/YYYY HH:mm:ss')
              : '-'
          }
          colProps="col-span-12 md:col-span-4"
        />
        <TdItem
          attribute="Operação"
          value={
            <StatusBadge tone={getAuditOperationTone(data.operation)} dot>
              {getAuditOperationLabel(data.operation)}
            </StatusBadge>
          }
          colProps="col-span-6 md:col-span-4"
        />
        <TdItem
          attribute="Serviço"
          value={data.serviceName || '-'}
          colProps="col-span-6 md:col-span-4"
        />
        <TdItem
          attribute="Entidade"
          value={data.entity || '-'}
          colProps="col-span-12 md:col-span-4"
        />
        <TdItem
          attribute="ID da Entidade"
          value={data.entityId ?? '-'}
          colProps="col-span-6 md:col-span-4 code"
        />
        <TdItem
          attribute="ID do Usuário"
          value={data.userId ?? '-'}
          colProps="col-span-6 md:col-span-4 code"
        />
        <TdItem
          attribute="Usuário"
          value={data.userName || '-'}
          colProps="col-span-12 md:col-span-4"
        />
        <TdItem
          attribute="E-mail"
          value={data.userEmail ?? '-'}
          colProps="col-span-6 md:col-span-4"
        />
        <TdItem
          attribute="Perfil"
          value={data.userRole ?? '-'}
          colProps="col-span-6 md:col-span-4"
        />
      </div>

      {detail && isUpdate && (
        <div className="mt-4">
          <div
            className="mb-1 text-sm uppercase"
            style={{ color: theme.text.opacity }}
          >
            Campos alterados
          </div>
          {diffRows.length ? (
            <div
              className="overflow-x-auto rounded-lg border"
              style={{
                borderColor: theme.border.secondary,
                backgroundColor: theme.background.secondary
              }}
            >
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ color: theme.text.opacity }}>
                    <th className="px-3 py-2 text-left text-xs font-bold uppercase">
                      Campo
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-bold uppercase">
                      De
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-bold uppercase">
                      Para
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {diffRows.map((row) => (
                    <tr
                      key={row.key}
                      style={{ borderTop: `1px solid ${theme.border.secondary}` }}
                    >
                      <td className="px-3 py-2 align-top font-semibold break-all">
                        {row.key}
                      </td>
                      <td
                        className="px-3 py-2 align-top font-mono break-all"
                        style={{ color: theme.text.error }}
                      >
                        {formatDiffValue(row.from)}
                      </td>
                      <td
                        className="px-3 py-2 align-top font-mono break-all"
                        style={{ color: theme.text.success }}
                      >
                        {formatDiffValue(row.to)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ color: theme.text.opacity }}>
              Nenhuma alteração detectada.
            </div>
          )}
        </div>
      )}

      {detail && (
        <div className="mt-4 grid grid-cols-12 gap-3">
          {hasValidData(detail.requestBody) && (
            <div className="col-span-12">
              <JsonViewer
                title="Dados enviados"
                data={JSON.stringify(normalize(detail.requestBody) ?? {})}
                highlight
                copyable
              />
            </div>
          )}
          {!isCreate && hasValidData(detail.from) && (
            <div className="col-span-12 md:col-span-6">
              <JsonViewer
                title="De (estado anterior)"
                data={JSON.stringify(normalize(detail.from) ?? {})}
                highlight
                copyable
              />
            </div>
          )}
          {!isRemove && hasValidData(detail.to) && (
            <div className="col-span-12 md:col-span-6">
              <JsonViewer
                title="Para (estado novo)"
                data={JSON.stringify(normalize(detail.to) ?? {})}
                highlight
                copyable
              />
            </div>
          )}
          {isUpdate && hasValidData(detail.changed) && (
            <div className="col-span-12">
              <JsonViewer
                title="Alterações (changed)"
                data={JSON.stringify(normalize(detail.changed) ?? {})}
                highlight
                copyable
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export { ExpandedRowContent }
