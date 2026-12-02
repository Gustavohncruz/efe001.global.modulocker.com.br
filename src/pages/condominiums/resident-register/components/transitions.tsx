import { useState, type AnimationEvent, type FC, type ReactNode } from 'react'

// ---------------------------------------------------------------------------
// Primitivas de animação do cadastro: abertura/fechamento do painel direito
// (desktop), troca de tela (mobile) e saída do cartão excluído. As keyframes
// ficam em src/index.css (animate-panel-in/out, animate-page-left/right e
// animate-card-remove).
// ---------------------------------------------------------------------------

// O conteúdo animado tem animações próprias (o ripple dos botões, por exemplo)
// que sobem por bubbling — só interessa a que terminou no próprio elemento.
const isOwnAnimation = (event: AnimationEvent<HTMLElement>) =>
  event.target === event.currentTarget

/**
 * Empilha os painéis na mesma célula do grid para que possam se cruzar: o que
 * sai desaparece enquanto o que entra aparece, sem empurrar o layout.
 */
const PanelStack: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="grid h-full *:col-start-1 *:row-start-1 *:min-w-0">
    {children}
  </div>
)

/**
 * Um painel do PanelStack. Continua montado enquanto sai de cena — e, nesse
 * intervalo, ignora cliques, já que fica sobreposto ao que está entrando.
 */
const PanelSlot: FC<{ open: boolean; children: ReactNode }> = ({
  open,
  children
}) => {
  // Continua montado depois que `open` cai, até a animação de saída terminar.
  const [mounted, setMounted] = useState(open)

  // Ajuste de estado durante o render: a entrada precisa montar já neste ciclo,
  // senão a animação começaria um quadro depois.
  if (open && !mounted) setMounted(true)

  if (!mounted) return null

  return (
    <div
      className={`h-full ${open ? 'animate-panel-in' : 'animate-panel-out pointer-events-none'}`}
      onAnimationEnd={(event) => {
        if (!open && isOwnAnimation(event)) setMounted(false)
      }}
    >
      {children}
    </div>
  )
}

/**
 * Troca de tela no mobile. Cada tela ocupa o lugar da anterior, então a animação
 * é só de entrada: avançar (abrir formulário, telefone, termos) entra pela
 * direita e voltar (salvar, cancelar, concluir) entra pela esquerda.
 */
const ScreenTransition: FC<{
  // Muda a cada tela: é o que faz a animação rodar de novo.
  screenKey: string
  direction: 'forward' | 'back'
  children: ReactNode
}> = ({ screenKey, direction, children }) => (
  // `clip` evita a barra de rolagem horizontal enquanto a tela desliza — ao
  // contrário de `hidden`, não cria um contexto de rolagem no caminho.
  <div className="w-full overflow-x-clip">
    <div
      key={screenKey}
      className={`w-full ${direction === 'forward' ? 'animate-page-left' : 'animate-page-right'}`}
    >
      {children}
    </div>
  </div>
)

/**
 * Saída do cartão excluído: primeiro some, depois libera a altura, para a lista
 * não "pular". `onExited` avisa o fim da animação — é quando o destinatário sai
 * de fato da lista.
 */
const RemovableCard: FC<{
  open: boolean
  onExited: () => void
  children: ReactNode
}> = ({ open, onExited, children }) => (
  <div
    className={`grid grid-rows-[1fr] ${open ? '' : 'animate-card-remove pointer-events-none'}`}
    onAnimationEnd={(event) => {
      if (!open && isOwnAnimation(event)) onExited()
    }}
  >
    <div className="min-h-0 overflow-hidden">{children}</div>
  </div>
)

export { PanelStack, PanelSlot, ScreenTransition, RemovableCard }
