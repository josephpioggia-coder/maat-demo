import { NORA, REGARD_DES_AUTRES } from './regard-des-autres'
import guide from './regard-des-autres.guide.md?raw'
import type { Exemple, Instrument } from './types'

/** Typographie française : espace insécable avant ? ! ; : » et après «, pour qu'un signe ne passe jamais seul à la ligne. */
export function typographier<T>(x: T): T {
  if (typeof x === 'string') return x.replace(/ ([?!;:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') as T
  if (Array.isArray(x)) return x.map(typographier) as T
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typographier(v)])) as T
  return x
}

/** Tous les instruments de MAAT. En ajouter un = une ligne ici et un fichier de contenu. */
export const INSTRUMENTS: { instrument: Instrument; exemple: Exemple; guide: string }[] = [
  { instrument: typographier(REGARD_DES_AUTRES), exemple: typographier(NORA), guide: typographier(guide) },
]
