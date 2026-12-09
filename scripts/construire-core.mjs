// npm run core : contrôle core/ et écrit src/generated/core.json
import { mkdirSync, writeFileSync } from 'node:fs'
import { construireCore } from './core-lib.mjs'

const { manifeste, erreurs } = construireCore('core')
if (erreurs.length) {
  console.error(`MAAT Core : ${erreurs.length} erreur(s)\n- ` + erreurs.join('\n- '))
  process.exit(1)
}
mkdirSync('src/generated', { recursive: true })
writeFileSync('src/generated/core.json', JSON.stringify(manifeste, null, 2))
console.log(`MAAT Core ${manifeste.version} : ${manifeste.documents.length} documents, ${manifeste.donnees.agents.length} agents — OK`)
