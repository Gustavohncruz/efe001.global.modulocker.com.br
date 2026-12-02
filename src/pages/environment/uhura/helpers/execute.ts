import type { UhuraRetireMode } from '@/pages/environment/types'
import type { UhuraActionsApi } from '@/services/environment'
import { count, plural } from './format'
import type { Field } from './transformers'
import type { ActionRequest } from './validation'

/** O que o ews038 devolveu, já como o resultado da confirmação mostra. */
export interface ActionOutcome {
  title: string
  facts: Field[]
}

const selection = <T>(req: ActionRequest, map: (id: string) => T) =>
  req.all ? { all: true as const } : { ids: req.ids.map(map) }

/** Chama a rota da ação (com o motivo) e traduz a resposta. */
export const executeAction = async (
  api: UhuraActionsApi,
  req: ActionRequest,
  reason: string,
  mode: UhuraRetireMode
): Promise<ActionOutcome> => {
  const { station, domain, group } = req
  switch (req.kind) {
    case 'parking-reprocessar':
    case 'parking-descartar': {
      const replay = req.kind === 'parking-reprocessar'
      const { result } = await (
        replay ? api.replayParking : api.discardParking
      )(station, domain, group, selection(req, String), reason)
      return {
        title: replay
          ? plural(
              result.replayed,
              'mensagem reprocessada',
              'mensagens reprocessadas'
            )
          : plural(
              result.dropped,
              'mensagem descartada',
              'mensagens descartadas'
            ),
        facts: [
          {
            label: 'Parking agora',
            value: count(result.kept + (result.unscanned ?? 0))
          },
          ...(result.notFound?.length
            ? [
                {
                  label: 'Não encontradas',
                  value: result.notFound.join(', '),
                  tone: 'warn' as const
                }
              ]
            : [])
        ]
      }
    }
    case 'outbox-republicar': {
      const { result } = await api.republishOutbox(
        station,
        selection(req, Number),
        reason
      )
      return {
        title: req.all
          ? 'Relay acordado para publicar os pendentes'
          : plural(
              result.reset,
              'linha devolvida ao relay',
              'linhas devolvidas ao relay'
            ),
        facts: [
          {
            label: 'Relay',
            value: result.relayPaused
              ? 'PAUSADO — continua pausado'
              : 'publicando',
            tone: result.relayPaused ? 'warn' : undefined
          }
        ]
      }
    }
    case 'outbox-descartar': {
      await api.discardOutbox(station, req.id ?? 0, reason)
      return {
        title: 'Mensagem movida para uhura_outbox_dead',
        facts: [{ label: 'Mensagem', value: `#${req.id}` }]
      }
    }
    case 'fila-esvaziar': {
      const { result } = await api.purgeQueue(station, domain, group, reason)
      return {
        title: 'Fila esvaziada',
        facts: [{ label: 'Mensagens apagadas', value: count(result.purged) }]
      }
    }
    case 'fila-pausar':
    case 'fila-retomar': {
      const pause = req.kind === 'fila-pausar'
      const reply = await api.setConsumers(
        station,
        domain,
        group,
        pause,
        reason
      )
      return {
        title: pause ? 'Consumo pausado' : 'Consumo retomado',
        facts: [
          {
            label: 'Estado',
            value: pause ? 'PAUSADO' : 'consumindo',
            tone: pause ? 'warn' : undefined
          },
          { label: 'Comando por', value: `station ${reply.station}` }
        ]
      }
    }
    case 'legado-aposentar': {
      const { result } = await api.retireQueue(station, domain, mode, reason)
      return {
        title: 'Fila legada aposentada',
        facts: [
          {
            label: 'Republicadas',
            value: count(result.requeued + result.requeuedParking)
          },
          {
            label: 'Descartadas',
            value: count(result.dropped),
            tone: result.dropped ? 'danger' : undefined
          }
        ]
      }
    }
    case 'relay-pausar':
    case 'relay-retomar': {
      const { result } = await api.setRelay(
        station,
        req.kind === 'relay-pausar',
        reason
      )
      return {
        title: result.relayPaused ? 'Relay pausado' : 'Relay retomado',
        facts: [
          {
            label: 'Estado',
            value: result.relayPaused ? 'RELAY PAUSADO' : 'publicando',
            tone: result.relayPaused ? 'warn' : undefined
          }
        ]
      }
    }
  }
}
