import { useMqttTopic } from '@/hooks/useMqtt'

// Routing key AMQP 'mllegacy.status.notify.<serial>'
//   -> tópico MQTT 'mllegacy/status/notify/<serial>'
export const statusNotifyTopic = (serialNumber: string) =>
  `mllegacy/status/notify/${serialNumber}`

/**
 * Assina o tópico MQTT de notificação de status do legado, específico do
 * `serialNumber`, e dispara `onNotify` quando chega uma notificação.
 *
 * O payload é apenas um sinal ({ serialNumber, timestamp }); a busca dos dados
 * continua sendo via HTTP no `onNotify` (mesmo fluxo/mapeamento de hoje), só que
 * disparada automaticamente em vez do clique em "Atualizar Status".
 */
export const useStatusNotify = (
  serialNumber: string | undefined,
  onNotify: (serialNumber: string) => void
) => {
  // `useMqttTopic` já mantém o handler atualizado internamente — não é preciso
  // guardar o `onNotify` numa ref para evitar re-assinar o tópico.
  useMqttTopic(
    serialNumber ? statusNotifyTopic(serialNumber) : undefined,
    () => onNotify(serialNumber!),
  )
}
