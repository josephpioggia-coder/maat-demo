// Stockage. Le module ne connaît que cette interface : la démonstration écrit dans le navigateur, l'application
// écrira sur un serveur (comptes de relecteurs, droits d'accès, hébergement à décider).
import type { Campagne, ContenuAvis } from './modele'

export interface Depot { lire(): Campagne[] | null; ecrire(c: Campagne[]): void; vider(): void
  /** Avis commencé et non déposé : visible du seul relecteur. */
  lireBrouillon(cle: string): ContenuAvis | null; ecrireBrouillon(cle: string, a: ContenuAvis | null): void }

const CLE = 'maat-demo-relecture-v1', BROUILLON = `${CLE}-brouillon-`
export const depotNavigateur: Depot = {
  lire() {
    try {
      const x = JSON.parse(localStorage.getItem(CLE) ?? 'null')
      return Array.isArray(x) && x.every((c) => c && Array.isArray(c.tours) && Array.isArray(c.avis)) ? x : null
    } catch { return null }
  },
  ecrire(c) { try { localStorage.setItem(CLE, JSON.stringify(c)) } catch { /* stockage indisponible : la session continue en mémoire */ } },
  vider() {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith(CLE)) localStorage.removeItem(k) } catch { /* idem */ }
  },
  lireBrouillon(cle) { try { return JSON.parse(localStorage.getItem(BROUILLON + cle) ?? 'null') } catch { return null } },
  ecrireBrouillon(cle, a) {
    try { if (a) localStorage.setItem(BROUILLON + cle, JSON.stringify(a)); else localStorage.removeItem(BROUILLON + cle) } catch { /* idem */ }
  },
}
