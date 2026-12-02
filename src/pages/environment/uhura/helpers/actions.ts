import type {
  UhuraOutboxPending,
  UhuraParkingPeek,
  UhuraRetireMode,
  UhuraSnapshot
} from '@/pages/environment/types'
import { age, count, parkingQueue, plural, queueName } from './format'
import { UHURA, parkingHref, stationHref } from './links'
import type { Field } from './transformers'
import type { ActionRequest } from './validation'

/**
 * O que a confirmação mostra para cada ação: o resumo com os números de
 * agora, as observações, a frase que vai para o log do ews038 e a rota.
 */
export interface ActionSpec {
  title: string
  target: string
  danger: boolean
  verb: string
  facts: Field[]
  notes: string[]
  audit: string
  route: string
  /** Nome que precisa ser digitado para liberar (esvaziar fila). */
  typed: string | null
  modes: { id: UhuraRetireMode; label: string; sub: string }[] | null
  backHref: string
}

export interface ActionContext {
  snapshot: UhuraSnapshot
  parking: UhuraParkingPeek | null
  outbox: UhuraOutboxPending | null
  mode: UhuraRetireMode
  now: number
}

const API = '/uhura'

const base = () => ({
  typed: null,
  modes: null,
  backHref: UHURA,
  notes: [] as string[]
})

export const buildSpec = (
  req: ActionRequest,
  ctx: ActionContext
): ActionSpec => {
  const s = ctx.snapshot
  const station = s.stations.find((item) => item.name === req.station) ?? null
  const deployment = station?.deployment ?? `uhura-station-${req.station}`
  const row =
    s.matrix.find(
      (item) => item.domain === req.domain && item.group === req.group
    ) ?? null

  switch (req.kind) {
    case 'parking-reprocessar':
    case 'parking-descartar': {
      const replay = req.kind === 'parking-reprocessar'
      const total = ctx.parking?.total ?? row?.parking ?? 0
      const n = req.all ? total : req.ids.length
      const messages = (ctx.parking?.messages ?? []).filter(
        (message) =>
          req.all || (message.id !== null && req.ids.includes(message.id))
      )
      const events = [
        ...new Set(
          messages.map((message) =>
            typeof message.envelope?.event === 'string'
              ? message.envelope.event
              : String(message.headers['uhura-event'] ?? message.routingKey)
          )
        )
      ]
      const first = messages[0]
      const queue = parkingQueue(req.domain, req.group)
      const route = `POST ${API}/${req.station}/parking/${replay ? 'replay' : 'discard'}`
      return {
        ...base(),
        title: `${replay ? 'Reprocessar' : 'Descartar'} ${plural(n, 'mensagem', 'mensagens')} do parking`,
        target: queue,
        danger: !replay,
        verb: replay ? 'Confirmar reprocessamento' : 'Confirmar descarte',
        facts: [
          { label: 'Fila', value: queue },
          {
            label: 'Mensagens',
            value: `${req.all ? 'todas' : 'selecionadas'} — ${count(n)} de ${count(total)}`,
            tone: replay ? undefined : 'danger'
          },
          { label: 'Evento', value: events.slice(0, 3).join(', ') || '-' },
          {
            label: 'Motivo da morte',
            value: first ? `${first.deaths}× ${first.reason ?? '-'}` : '-'
          },
          {
            label: 'Destino',
            value: replay
              ? `exchange uhura.${req.domain} (grupo ${req.group})`
              : 'apagadas — sem volta',
            tone: replay ? undefined : 'danger'
          },
          { label: 'Rota', value: route }
        ],
        notes: replay
          ? [
              'O envelope original é republicado na exchange do domínio; se o handler ainda falhar, as mensagens voltam ao parking depois das tentativas do grupo.',
              'Confira antes se a causa já foi corrigida — senão o replay só gira em círculo.'
            ]
          : [
              'Não há como desfazer. Se precisar da prova, exporte o JSON antes.'
            ],
        audit: replay
          ? `Devolveu à fila as mensagens do parking de ${req.domain} › ${req.group} na station ${req.station}`
          : `Descartou mensagens do parking de ${req.domain} › ${req.group} na station ${req.station}`,
        route,
        backHref: parkingHref(req.station, req.domain, req.group)
      }
    }
    case 'outbox-republicar': {
      const items = ctx.outbox?.items ?? []
      const total = station?.outboxPending ?? items.length
      const n = req.all ? total : req.ids.length
      const chosen = req.all
        ? items
        : items.filter((item) => req.ids.includes(String(item.id)))
      const domains = [...new Set(chosen.map((item) => item.domain))]
      const old = age(station?.oldestPendingAt, ctx.now)
      const route = `POST ${API}/${req.station}/outbox/republish`
      return {
        ...base(),
        title: `Republicar ${plural(n, 'pendente', 'pendentes')} do outbox`,
        target: `outbox · station ${req.station}`,
        danger: false,
        verb: 'Confirmar republicação',
        facts: [
          { label: 'Station', value: deployment },
          {
            label: 'Pendentes',
            value: `${req.all ? 'todos' : 'selecionados'} — ${count(n)} de ${count(total)}`
          },
          { label: 'Domínios', value: domains.join(', ') || '-' },
          { label: 'Mais antigo', value: old ? `há ${old}` : '-' },
          { label: 'Rota', value: route }
        ],
        notes: [
          station?.relayPaused
            ? 'O relay desta station está PAUSADO: ele é acordado, mas continua pausado — nada sai até alguém retomar o relay.'
            : 'Força o relay a tentar agora, sem esperar o próximo ciclo. Se o broker ainda estiver recusando, elas voltam a ficar pendentes.'
        ],
        audit: `Forçou a republicação do outbox da station ${req.station}`,
        route,
        backHref: stationHref(req.station)
      }
    }
    case 'outbox-descartar': {
      const item = (ctx.outbox?.items ?? []).find((row) => row.id === req.id)
      const route = `POST ${API}/${req.station}/outbox/discard`
      return {
        ...base(),
        title: 'Descartar mensagem venenosa do outbox',
        target: `outbox · station ${req.station}`,
        danger: true,
        verb: 'Mover para uhura_outbox_dead',
        facts: [
          { label: 'Mensagem', value: `#${req.id}` },
          { label: 'Evento', value: item?.event ?? '-' },
          { label: 'Domínio', value: item?.domain ?? '-' },
          { label: 'Criada há', value: age(item?.createdAt, ctx.now) ?? '-' },
          {
            label: 'Destino',
            value: 'tabela uhura_outbox_dead (com o motivo)'
          },
          { label: 'Rota', value: route }
        ],
        notes: [
          'A linha sai do outbox e o relay segue com as demais. Fica guardada em uhura_outbox_dead com o motivo — dá para consultar depois, mas não é republicada.'
        ],
        audit: `Descartou a mensagem #${req.id} do outbox da station ${req.station}`,
        route,
        backHref: stationHref(req.station)
      }
    }
    case 'fila-esvaziar': {
      const queue = row?.queue ?? queueName(req.domain, req.group)
      const route = `POST ${API}/${req.station}/queues/purge`
      return {
        ...base(),
        title: `Esvaziar a fila ${req.domain} × ${req.group}`,
        target: queue,
        danger: true,
        verb: 'Esvaziar fila',
        typed: queue,
        facts: [
          { label: 'Fila', value: queue },
          {
            label: 'Mensagens prontas',
            value: count(row?.ready),
            tone: 'danger'
          },
          { label: 'Sem ack (não são apagadas)', value: count(row?.unacked) },
          { label: 'Consumidores', value: count(row?.consumers) },
          { label: 'Rota', value: route }
        ],
        notes: [
          `Apaga as ${count(row?.ready)} mensagens prontas desta fila. Não tem volta e não passa pelo parking.`,
          'Dupla confirmação: digite o nome exato da fila.'
        ],
        audit: `Esvaziou a fila de ${req.domain} › ${req.group} pela station ${req.station}`,
        route
      }
    }
    case 'fila-pausar':
    case 'fila-retomar': {
      const pause = req.kind === 'fila-pausar'
      const queue = row?.queue ?? queueName(req.domain, req.group)
      const route = `POST ${API}/${req.station}/consumers/${pause ? 'pause' : 'resume'}`
      return {
        ...base(),
        title: `${pause ? 'Pausar' : 'Retomar'} o consumo de ${req.domain} por ${req.group}`,
        target: queue,
        danger: false,
        verb: pause ? 'Pausar consumo' : 'Retomar consumo',
        facts: [
          { label: 'Domínio × grupo', value: `${req.domain} × ${req.group}` },
          {
            label: 'Réplicas consumindo',
            value: !pause && row?.paused ? '0 (pausado)' : count(row?.consumers)
          },
          { label: 'Prontas agora', value: count(row?.ready) },
          {
            label: 'Comando',
            value: `uhura.control → ${pause ? 'pause' : 'resume'}`
          },
          { label: 'Rota', value: route }
        ],
        notes: pause
          ? [
              'Cada réplica do grupo faz basic.cancel neste domínio; as mensagens continuam chegando e acumulam na fila.',
              'O estado fica em uhura_control — quem subir depois já nasce pausado.'
            ]
          : [
              'As réplicas voltam a consumir e a fila acumulada começa a escoar.'
            ],
        audit: `${pause ? 'Pausou' : 'Retomou'} o consumo de ${req.domain} pelo grupo ${req.group}`,
        route
      }
    }
    case 'legado-aposentar': {
      const legacy = s.legacy.find((item) => item.domain === req.domain) ?? null
      const queue = legacy?.queue ?? `uhura.${req.domain}.q`
      const n = count(legacy?.messages)
      const drop = ctx.mode === 'drop'
      const route = `POST ${API}/${req.station}/queues/retire`
      return {
        ...base(),
        title: `Aposentar a fila legada ${queue}`,
        target: queue,
        danger: drop,
        verb: 'Aposentar fila',
        modes: [
          {
            id: 'republish',
            label: 'Republicar e apagar',
            sub: `republica as ${n} em uhura.${req.domain} e apaga a fila`
          },
          {
            id: 'drop',
            label: 'Descartar e apagar',
            sub: `apaga a fila com as ${n} mensagens`
          }
        ],
        facts: [
          { label: 'Fila', value: queue },
          {
            label: 'Mensagens',
            value: n,
            tone: (legacy?.messages ?? 0) > 0 ? 'warn' : undefined
          },
          { label: 'Consumidores', value: count(legacy?.consumers) },
          {
            label: 'Modo',
            value: drop ? 'descartar' : `republicar em uhura.${req.domain}`,
            tone: drop ? 'danger' : undefined
          },
          { label: 'Rota', value: route }
        ],
        notes: [
          'Fila do desenho antigo (uhura.<d>.q, sem grupo). Hoje cada grupo tem a sua fila; esta só junta mensagem sem ninguém ler.'
        ],
        audit: `Retirou a fila antiga do domínio ${req.domain} (${ctx.mode}) pela station ${req.station}`,
        route
      }
    }
    case 'relay-pausar':
    case 'relay-retomar': {
      const pause = req.kind === 'relay-pausar'
      const route = `POST ${API}/${req.station}/relay/${pause ? 'pause' : 'resume'}`
      return {
        ...base(),
        title: `${pause ? 'Pausar' : 'Retomar'} o relay da station ${req.station}`,
        target: deployment,
        danger: false,
        verb: pause ? 'Pausar relay' : 'Retomar relay',
        facts: [
          { label: 'Station', value: deployment },
          {
            label: 'Pendentes agora',
            value:
              !station || station.outboxPending === null
                ? '?'
                : count(station.outboxPending)
          },
          { label: 'Publicadas', value: count(station?.outboxPublished) },
          { label: 'Rota', value: route }
        ],
        notes: pause
          ? [
              'O serviço continua gravando no outbox; o relay só para de publicar. Os pendentes acumulam até retomar.',
              'Útil para segurar a publicação durante uma manutenção do broker.'
            ]
          : ['O relay volta a publicar os pendentes acumulados, na ordem.'],
        audit: `${pause ? 'Pausou' : 'Retomou'} o relay da station ${req.station}`,
        route,
        backHref: stationHref(req.station)
      }
    }
  }
}
