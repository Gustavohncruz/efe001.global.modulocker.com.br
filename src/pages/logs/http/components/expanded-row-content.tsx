/* eslint-disable @typescript-eslint/no-explicit-any */

import dayjs from 'dayjs'
import { JsonViewer, TdItem } from '@/components/common'
import { useTheme } from '@/theme'
import type { IHttpLogListItem } from '../../types'

interface ExpandedRowContentProps {
  log: IHttpLogListItem
}

const normalize = (value: any): any => {
  if (typeof value !== 'string') return value
  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}

const hasValidData = (value: any): boolean => {
  const parsed = normalize(value)
  if (parsed === null || parsed === undefined) return false
  if (typeof parsed === 'object') return Object.keys(parsed).length > 0
  return !!parsed
}

const jsonSections: { title: string; key: keyof IHttpLogListItem }[] = [
  { title: 'Headers da requisição', key: 'reqHeaders' },
  { title: 'Query string', key: 'queryString' },
  { title: 'Corpo da requisição', key: 'reqBody' },
  { title: 'Headers da resposta', key: 'resHeaders' },
  { title: 'Pacote de resposta', key: 'resBody' }
]

const ExpandedRowContent = ({ log }: ExpandedRowContentProps) => {
  const { theme } = useTheme()

  return (
    <div className="p-4">
      <div className="grid grid-cols-12 gap-3">
        <TdItem
          attribute="Recebido em"
          value={
            log.createdAt
              ? dayjs(log.createdAt).format('DD/MM/YYYY HH:mm:ss')
              : '-'
          }
          colProps="col-span-12 md:col-span-4"
        />
        <TdItem
          attribute="Iniciado em"
          value={
            log.startedAt
              ? dayjs(Number(log.startedAt)).format('DD/MM/YYYY HH:mm:ss')
              : '-'
          }
          colProps="col-span-6 md:col-span-4"
        />
        <TdItem
          attribute="IP do cliente"
          value={log.requestIP || '-'}
          colProps="col-span-6 md:col-span-4 code"
        />
        <TdItem
          attribute="Consumer"
          value={log.consumerUsername || '-'}
          colProps="col-span-12 md:col-span-4"
        />
        <TdItem
          attribute="Rota Kong"
          value={log.routePath || '-'}
          colProps="col-span-6 md:col-span-4"
        />
        <TdItem
          attribute="Serviço"
          value={log.serviceName || '-'}
          colProps="col-span-6 md:col-span-4"
        />
        <TdItem
          attribute="Latência total (ms)"
          value={log.interval ?? '-'}
          colProps="col-span-6 md:col-span-4 code"
        />
        <TdItem
          attribute="Latência Kong (ms)"
          value={log.latencyKong ?? '-'}
          colProps="col-span-6 md:col-span-4 code"
        />
        <TdItem
          attribute="Latência upstream (ms)"
          value={log.latencyProxy ?? '-'}
          colProps="col-span-6 md:col-span-4 code"
        />
        <TdItem
          attribute="Tamanho requisição (bytes)"
          value={log.reqSize ?? '-'}
          colProps="col-span-6 md:col-span-4 code"
        />
        <TdItem
          attribute="Tamanho resposta (bytes)"
          value={log.resSize ?? '-'}
          colProps="col-span-6 md:col-span-4 code"
        />
      </div>

      <div className="mt-4 grid grid-cols-12 gap-3">
        {jsonSections
          .filter(({ key }) => hasValidData(log[key]))
          .map(({ title, key }) => (
            <div key={key} className="col-span-12 md:col-span-6">
              <JsonViewer
                title={title}
                data={JSON.stringify(normalize(log[key]) ?? {})}
              />
            </div>
          ))}
        {!jsonSections.some(({ key }) => hasValidData(log[key])) && (
          <div className="col-span-12" style={{ color: theme.text.opacity }}>
            Nenhum dado adicional disponível.
          </div>
        )}
      </div>
    </div>
  )
}

export { ExpandedRowContent }
