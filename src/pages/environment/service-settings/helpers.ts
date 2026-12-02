const SECTION_SHORT_LABELS: Record<string, string> = {
  'Aplicações do FCM': 'Aplic. FCM',
  'Reenvio automático de WhatsApp': 'Reenvio autom.',
  'Insights de WhatsApp': 'Insights',
  'Status do parque': 'Parque'
}

/**
 * @param label nome da section como vem do serviço
 * @returns o nome sem os trechos entre parênteses e, se houver, na forma curta do de-para; se só houver parênteses, o original
 */
export const sectionDisplayLabel = (label: string) => {
  const name = label.replace(/\s*\([^)]*\)/g, '').trim()
  return SECTION_SHORT_LABELS[name] ?? (name || label)
}
