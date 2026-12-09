// Protection d'accès du déploiement Vercel (Routing Middleware, inclus dans l'offre gratuite).
// Un dépôt privé ne rend pas le site privé : ce fichier s'exécute AVANT tout fichier servi
// (pages, scripts, données du cas fictif) et exige un identifiant et un mot de passe.
// Variables d'environnement à définir dans Vercel : MAAT_DEMO_UTILISATEUR, MAAT_DEMO_MOT_DE_PASSE.
// Sans elles, le site refuse tout accès (fermé par défaut).
import { timingSafeEqual } from 'node:crypto'
import { next } from '@vercel/functions'

export const config = { runtime: 'nodejs' }

function egal(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export default function middleware(request: Request) {
  const utilisateur = process.env.MAAT_DEMO_UTILISATEUR
  const motDePasse = process.env.MAAT_DEMO_MOT_DE_PASSE
  if (!utilisateur || !motDePasse) {
    return new Response('Démonstration fermée : accès non configuré.', { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
  const entete = request.headers.get('authorization') ?? ''
  if (entete.startsWith('Basic ')) {
    const [u, ...reste] = Buffer.from(entete.slice(6), 'base64').toString('utf8').split(':')
    if (egal(u, utilisateur) && egal(reste.join(':'), motDePasse)) return next({ headers: { 'Cache-Control': 'private, no-store' } })
  }
  return new Response('Accès réservé.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="MAAT demonstration", charset="UTF-8"', 'Cache-Control': 'no-store' },
  })
}
