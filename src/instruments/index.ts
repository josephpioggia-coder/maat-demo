import { NORA, REGARD_DES_AUTRES } from './regard-des-autres'
import guide from './regard-des-autres.guide.md?raw'
import type { Exemple, Instrument } from './types'

/** Tous les instruments de MAAT. En ajouter un = une ligne ici et un fichier de contenu. */
export const INSTRUMENTS: { instrument: Instrument; exemple: Exemple; guide: string }[] = [
  { instrument: REGARD_DES_AUTRES, exemple: NORA, guide },
]
