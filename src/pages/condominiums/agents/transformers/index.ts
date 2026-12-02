import { formatCNPJ, formatPhone } from '@/utils'
import type { INewAgentResponse } from '../../types'

/** Formata o documento conforme o tipo (CPF ou CNPJ). */
export const formatDocument = (docType: string, document?: string): string => {
  if (!document) return ''
  if (docType === 'CNPJ') return formatCNPJ(document)

  const digits = document.replace(/\D/g, '').slice(0, 11)
  if (digits.length !== 11) return document

  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(
    6,
    9
  )}-${digits.slice(9, 11)}`
}

/**
 * Opções de agentes elegíveis para assumir a administração do condomínio.
 * Somente agentes com CPF e nome cadastrados, App Gestão habilitado, não
 * administradores e não desativados.
 */
export const toEligibleAdminOptions = (agents?: INewAgentResponse[]) =>
  (agents ?? [])
    .filter(
      (agent) =>
        agent.docType === 'CPF' &&
        !!agent.agentName &&
        !agent.masterAdmin &&
        !!agent.useManagementApp &&
        !agent.disabled
    )
    .map((agent) => ({
      value: agent.id,
      label: `${agent.agentName} - (${formatPhone(agent.phone)})`,
    }))

/** View-model com os detalhes do novo administrador selecionado. */
export const toNewAdminDetail = (agent?: INewAgentResponse) => {
  if (!agent) return null

  return {
    name: agent.agentName,
    documentLabel: formatDocument(agent.docType, agent.document),
    phoneLabel: formatPhone(agent.phone),
    useManagementAppLabel: agent.useManagementApp ? 'Sim' : 'Não',
    useSupportLabel: agent.useSupport ? 'Sim' : 'Não',
  }
}

/** View-model de um card de agente. */
export const toAgentCardView = (agent: INewAgentResponse) => ({
  id: agent.id,
  name: agent.agentName || agent.profileName,
  profileLabel: agent.agentName ? agent.profileName : '',
  docType: agent.docType,
  documentLabel: formatDocument(agent.docType, agent.document),
  phoneLabel: formatPhone(agent.phone),
})

/**
 * @param phone telefone cru do formulário, com ou sem máscara
 * @returns só dígitos, com o DDI 55 — formato que a API repassa ao WhatsApp
 */
export const toApiPhone = (phone?: string): string => {
  const digits = (phone ?? '').replace(/\D/g, '')
  if (!digits) return ''

  return digits.startsWith('55') && (digits.length === 12 || digits.length === 13)
    ? digits
    : `55${digits}`
}

/**
 * @param phone telefone vindo da API, normalmente com o DDI 55
 * @returns só os dígitos locais (DDD + número), para preencher o formulário
 */
export const toLocalPhone = (phone?: string): string => {
  const digits = (phone ?? '').replace(/\D/g, '')

  return digits.length > 11 && digits.startsWith('55') ? digits.slice(2) : digits
}
