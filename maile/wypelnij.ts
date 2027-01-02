export type Pola = Record<string, string>

const html = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

export function wypelnij(szablon: string, pola: Pola, zabezpiecz = true): string {
  const bloki = (t: string): string => t.replace(/\{\{([#^])(\w+)\}\}([\s\S]*?)\{\{\/\2\}\}/g, (_, znak, nazwa, srodek) => (Boolean(pola[nazwa]) === (znak === '#') ? bloki(srodek) : ''))
  return bloki(szablon).replace(/\{\{(\w+)\}\}/g, (_, nazwa) => {
    if (!(nazwa in pola)) throw new Error(`Brak pola ${nazwa}`)
    return zabezpiecz ? html(pola[nazwa]) : pola[nazwa]
  })
}
