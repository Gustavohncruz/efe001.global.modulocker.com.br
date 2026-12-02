/**
 * O frame como o ews033 o guarda (§11.2 do contrato).
 *
 * `w` e `h` são as dimensões **do quadro**, já reduzido pelo device — não as do
 * elemento na tela. A conversão do clique usa a proporção do elemento
 * renderizado, e não esses números, mas eles são o que diz ao operador em que
 * resolução ele está olhando.
 */
export interface IMlswArgusFrame {
  format: string
  w: number
  h: number
  seq: number
  /** JPEG em base64, sem o prefixo data: */
  image: string
  receivedAt: string
}
