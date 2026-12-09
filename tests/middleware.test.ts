import { afterEach, describe, expect, it } from 'vitest'
import middleware from '../middleware'

const req = (auth?: string) => new Request('https://demo.example/', { headers: auth ? { authorization: auth } : {} })
const basic = (u: string, p: string) => 'Basic ' + Buffer.from(`${u}:${p}`).toString('base64')

describe('protection d’accès', () => {
  afterEach(() => { delete process.env.MAAT_DEMO_UTILISATEUR; delete process.env.MAAT_DEMO_MOT_DE_PASSE })
  it('fermée par défaut sans configuration', () => {
    expect((middleware(req(basic('a', 'b'))) as Response).status).toBe(503)
  })
  it('refuse sans identifiants ou avec un mauvais mot de passe', () => {
    process.env.MAAT_DEMO_UTILISATEUR = 'maat'; process.env.MAAT_DEMO_MOT_DE_PASSE = 'secret:long'
    expect((middleware(req()) as Response).status).toBe(401)
    expect((middleware(req(basic('maat', 'faux'))) as Response).status).toBe(401)
  })
  it('laisse passer avec les bons identifiants', () => {
    process.env.MAAT_DEMO_UTILISATEUR = 'maat'; process.env.MAAT_DEMO_MOT_DE_PASSE = 'secret:long'
    const r = middleware(req(basic('maat', 'secret:long'))) as Response
    expect(r.status).not.toBe(401)
    expect(r.status).not.toBe(503)
  })
})
