/**
 * Mapeamento de códigos de erro da Twilio (WhatsApp/SMS) para descrição em PT-BR.
 *
 * Fonte: https://www.twilio.com/docs/api/errors
 * Códigos 63xxx são específicos do canal WhatsApp.
 *
 * Como adicionar novos: pegue o código que aparece em `step.twilioPayload.ErrorCode`,
 * confira o significado oficial no link acima e adicione a entrada abaixo.
 */
export const TWILIO_ERROR_MESSAGES: Record<string, string> = {
  // --- WhatsApp (63xxx) ---
  '63003': 'Canal não encontrou o destinatário',
  '63005': 'Mensagem com conteúdo proibido pelo canal',
  '63007': 'Canal de origem não encontrado',
  '63013': 'Mensagem bloqueada pela política do WhatsApp',
  '63014': 'Mensagem bloqueada pelo destinatário',
  '63015': 'Sessão de chat expirada',
  '63016':
    'Janela de 24h expirada — só é possível enviar mensagem via template (HSM)',
  '63017': 'Destinatário não está no canal informado',
  '63018': 'Limite de cobrança da conta excedido',
  '63019': 'Erro interno do provedor (tentar novamente)',
  '63021': 'Conta sem permissão para enviar mensagens',
  '63022': 'URL de mídia inválida',
  '63023': 'Erro no upload de mídia para o WhatsApp',
  '63024': 'Número de destino inválido para WhatsApp',
  '63025': 'Template não aprovado ou não encontrado',
  '63026': 'Conteúdo do template não corresponde ao aprovado',
  '63027': 'Parâmetros do template inválidos',
  '63028': 'Excesso de requisições — tente novamente',
  '63029': 'Mensagem rejeitada pelo destinatário',
  '63031': 'Conta WhatsApp Business em revisão',
  '63032': 'Template em revisão',
  '63033': 'Falha no envio — tente novamente',
  '63034': 'Mensagem expirada antes da entrega',
  '63035': 'Mensagem rejeitada pelo provedor',
  '63036': 'Tipo de mídia não suportado',
  '63037': 'Arquivo de mídia muito grande',
  '63038': 'Limite diário de mensagens da conta excedido',
  '63039': 'Provedor indisponível temporariamente',
  '63040': 'Falha de autenticação com o WhatsApp Business API',
  '63042': 'Mensagem bloqueada — conteúdo suspeito',
  '63049':
    'Meta optou por não entregar esta mensagem de marketing do WhatsApp (limitação de engajamento ou política de marketing)',
  '63051': 'Destinatário não fez opt-in para receber mensagens',
  '63052': 'Destinatário bloqueou o remetente',
  '63053': 'Destinatário marcado como spam',
  '63054': 'Conta WhatsApp Business com restrição',
  '63055': 'Número não habilitado para WhatsApp',
  '63056': 'Mensagem rejeitada por política comercial',

  // --- SMS / genéricos comuns ---
  '21408': 'Permissão para enviar para o país de destino não habilitada',
  '21610': 'Destinatário marcou STOP (opt-out)',
  '21611': 'Número de origem inválido',
  '21612': 'Número de destino não pode receber a mensagem',
  '21614': 'Número de destino inválido',
  '30001': 'Falha na entrega (genérico)',
  '30002': 'Conta suspensa',
  '30003': 'Destinatário inalcançável (aparelho desligado)',
  '30004': 'Mensagem bloqueada pelo destinatário',
  '30005': 'Destino desconhecido ou inexistente',
  '30006': 'Destino não suporta SMS',
  '30007': 'Mensagem filtrada pela operadora',
  '30008': 'Erro desconhecido na entrega',
  '30034':
    'Número de origem não registrado (10DLC) — providenciar registro na Twilio'
}

export const getTwilioErrorMessage = (
  code?: string | number
): string | null => {
  if (code === undefined || code === null) return null
  const key = String(code).trim()
  if (!key || key === '0') return null
  return TWILIO_ERROR_MESSAGES[key] ?? null
}
