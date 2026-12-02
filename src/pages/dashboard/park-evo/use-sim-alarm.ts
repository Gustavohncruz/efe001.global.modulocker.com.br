import { useCallback, useEffect, useRef, useState } from 'react'

const DISARM_KEY = 'park-evo:sim-alarm-desarmado'

/** Leitura tolerante: aba anônima e site data bloqueado derrubam o acesso. */
const lerDesarme = (): number | null => {
  try {
    const raw = localStorage.getItem(DISARM_KEY)
    if (raw === null) return null
    const valor = Number(raw)
    return Number.isFinite(valor) ? valor : null
  } catch {
    return null
  }
}

const gravarDesarme = (quantidade: number | null) => {
  try {
    if (quantidade === null) localStorage.removeItem(DISARM_KEY)
    else localStorage.setItem(DISARM_KEY, String(quantidade))
  } catch {
    /* preferência não persistida; o desarme vale para a sessão */
  }
}

type AudioContextCtor = typeof AudioContext

const getAudioContextCtor = (): AudioContextCtor | undefined =>
  window.AudioContext ??
  (window as unknown as { webkitAudioContext?: AudioContextCtor })
    .webkitAudioContext

/**
 * Alarme dos chips com saldo no fim.
 *
 * O bipe toca na **mudança** da quantidade em alerta, não continuamente: o
 * dashboard recarrega os chips a cada 30s e o som marca que o número mexeu.
 *
 * Desarmar guarda a quantidade do momento. Enquanto ela não passar desse
 * número o alarme fica calado; um chip a mais rearma sozinho, para o silêncio
 * de agora não esconder uma piora depois.
 *
 * O som usa o oscilador do Web Audio — sem asset e sem dependência — e só toca
 * depois de um gesto do usuário na página, exigência dos navegadores; até lá o
 * chamador oferece "Ativar som".
 */
export const useSimAlarm = (quantidadeEmAlerta: number) => {
  const [desarmadoEm, setDesarmadoEm] = useState<number | null>(lerDesarme)
  const [audioLiberado, setAudioLiberado] = useState(false)

  const contextRef = useRef<AudioContext | null>(null)
  const anteriorRef = useRef<number | null>(null)

  const desarmado = desarmadoEm !== null && quantidadeEmAlerta <= desarmadoEm

  const bipar = useCallback(() => {
    const Ctor = getAudioContextCtor()
    if (!Ctor) return

    const context = contextRef.current ?? new Ctor()
    contextRef.current = context

    if (context.state === 'suspended') {
      void context.resume()
      return
    }

    const oscilador = context.createOscillator()
    const ganho = context.createGain()

    oscilador.type = 'square'
    oscilador.frequency.setValueAtTime(880, context.currentTime)
    ganho.gain.setValueAtTime(0.06, context.currentTime)
    ganho.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35)

    oscilador.connect(ganho)
    ganho.connect(context.destination)
    oscilador.start()
    oscilador.stop(context.currentTime + 0.35)
  }, [])

  // O navegador só toca depois de um gesto na pagina; o primeiro clique libera.
  useEffect(() => {
    if (audioLiberado) return

    const liberar = () => setAudioLiberado(true)
    window.addEventListener('pointerdown', liberar, { once: true })

    return () => window.removeEventListener('pointerdown', liberar)
  }, [audioLiberado])

  useEffect(() => {
    const anterior = anteriorRef.current
    anteriorRef.current = quantidadeEmAlerta

    // Primeira leitura não é mudança: o alarme marca o que muda com a tela aberta.
    if (anterior === null) return
    if (anterior === quantidadeEmAlerta) return
    if (quantidadeEmAlerta === 0) return

    // `desarmado` já é derivado da quantidade: passar do número guardado no
    // desarme rearma o alarme sem precisar mexer no estado aqui.
    if (!desarmado) bipar()
  }, [quantidadeEmAlerta, desarmado, bipar])

  useEffect(() => () => void contextRef.current?.close(), [])

  const desarmar = useCallback(() => {
    setDesarmadoEm(quantidadeEmAlerta)
    gravarDesarme(quantidadeEmAlerta)
  }, [quantidadeEmAlerta])

  const armar = useCallback(() => {
    setDesarmadoEm(null)
    gravarDesarme(null)
    bipar()
  }, [bipar])

  return {
    desarmado,
    /** O navegador ainda não liberou áudio: falta um gesto do usuário. */
    precisaLiberarAudio: quantidadeEmAlerta > 0 && !desarmado && !audioLiberado,
    desarmar,
    armar
  }
}
