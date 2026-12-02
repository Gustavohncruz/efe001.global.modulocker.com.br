import { useCallback, useEffect, useRef, useState } from 'react'

// Chave usada no history.state para saber em que profundidade da navegação
// interna o browser está. Sem ela um "avançar" seria lido como "voltar".
const DEPTH_KEY = 'viewHistoryDepth'

type Direction = 'forward' | 'back'

interface Options<View> {
  // Chamado quando o gesto/botão de voltar do sistema tira o usuário de uma
  // tela — permite descartar rascunhos antes da troca.
  onPop?: (from: View, to: View) => void
}

/**
 * Navegação por estado (telas dentro da mesma rota) sincronizada com o
 * histórico do browser: cada avanço empurra uma entrada, e o gesto de voltar do
 * celular volta uma tela em vez de sair da página. Voltar a partir da tela
 * inicial não é interceptado — aí o browser sai normalmente.
 */
const useViewHistory = <View extends string>(
  initialView: View,
  { onPop }: Options<View> = {}
) => {
  const [view, setView] = useState<View>(initialView)
  const [direction, setDirection] = useState<Direction>('forward')

  // Pilha das telas visitadas, indexada pela profundidade guardada no
  // history.state — é ela que traduz um popstate na tela correspondente.
  const stack = useRef<View[]>([initialView])
  const depth = useRef(0)
  const current = useRef<View>(initialView)
  const onPopRef = useRef(onPop)

  // O callback é recriado a cada render de quem chama; guardar em ref mantém o
  // listener de popstate registrado uma única vez.
  useEffect(() => {
    onPopRef.current = onPop
  })

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const nextDepth = Number(event.state?.[DEPTH_KEY] ?? 0)
      const nextView = stack.current[nextDepth]

      // Entrada que não é nossa (ex.: histórico anterior à página): deixa o
      // browser seguir com o comportamento padrão.
      if (!nextView) return

      // Eco do history.back() disparado pelo próprio goTo: a tela já foi trocada
      // na hora do clique, não há nada a refazer aqui.
      if (nextDepth === depth.current && nextView === current.current) return

      const from = current.current
      if (from !== nextView) onPopRef.current?.(from, nextView)

      setDirection(nextDepth < depth.current ? 'back' : 'forward')
      depth.current = nextDepth
      current.current = nextView
      setView(nextView)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const goTo = useCallback((next: View, way: Direction = 'forward') => {
    if (next === current.current) return

    // Voltar pelos botões da tela troca a view na hora (a animação não pode
    // esperar o popstate) e devolve a entrada correspondente ao browser, para
    // que a pilha continue refletindo a tela visível.
    if (way === 'back') {
      const previous = Math.max(depth.current - 1, 0)
      const consumed = depth.current > 0

      stack.current[previous] = next
      depth.current = previous
      current.current = next

      setDirection('back')
      setView(next)

      if (consumed) window.history.back()
      return
    }

    const nextDepth = depth.current + 1
    stack.current = [...stack.current.slice(0, depth.current + 1), next]
    depth.current = nextDepth
    current.current = next

    window.history.pushState({ ...window.history.state, [DEPTH_KEY]: nextDepth }, '')

    setDirection('forward')
    setView(next)
  }, [])

  return { view, direction, goTo }
}

export { useViewHistory }
