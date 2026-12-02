export const MESSAGES = {
  success: {},
  error: {
    fetch: 'Falha ao processar a solicitação. Tente novamente mais tarde'
  },
  validation: {
    required: 'Campo obrigatório',
    min: (min: number) => `O valor deve ter no mínimo ${min} caracteres`,
    max: (max: number) => `O valor deve ter no máximo ${max} caracteres`,
    maxItems: (max: number, items: string) =>
      `Selecione no máximo ${max} ${items}`,
    relativeRoute: 'Informe um caminho da aplicação começando com "/"',
    integer: 'Informe um número inteiro',
    minValue: (min: number) => `Informe um valor maior ou igual a ${min}`,
    maxValue: (max: number) => `Informe um valor menor ou igual a ${max}`,
    minPassword: (min: number) =>
      `A senha deve ter pelo menos ${min} caracteres`,
    passwordsMustMatch: 'As senhas devem ser iguais',
    phone: 'Número de telefone inválido',
    passwordUppercase: 'A senha deve conter pelo menos uma letra maiúscula',
    passwordLowercase: 'A senha deve conter pelo menos uma letra minúscula',
    passwordNumber: 'A senha deve conter pelo menos um número',
    passwordSpecialChar:
      'A senha deve conter pelo menos um caractere especial (+ . - [ ] * ~ _ @ # : ?)',
    passwordNoSpaces: 'A senha não pode conter espaços',
    cnpj: 'CNPJ inválido',
    email: 'E-mail inválido',
    cep: 'CEP inválido'
  },
  content: {
    table: 'Nenhum dado disponível'
  },
  confirm: {}
} as const

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
}
