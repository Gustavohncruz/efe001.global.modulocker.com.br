/**
 * @param plain texto cru; acento e emoji entram, o que o `btoa` sozinho recusa
 * @returns base64 em alfabeto url-safe, para caber num segmento de rota
 */
export function converter(plain: string): string {
    const bytes = new TextEncoder().encode(plain)

    let binary = ''
    bytes.forEach((byte) => {
        binary += String.fromCharCode(byte)
    })

    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_')
}

/**
 * @param encoded base64 nos dois alfabetos — o url-safe e o padrão já gravado
 * @returns o texto original
 */
export function deconverter(encoded: string): string {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))

    return new TextDecoder().decode(bytes)
}
