import { controlerCorpus } from './corpus-lib.mjs'
const { erreurs, avertissements, corpus } = controlerCorpus('corpus/camille')
for (const a of avertissements) console.log('  avertissement :', a)
if (erreurs.length) { for (const e of erreurs) console.error('  ERREUR :', e); process.exit(1) }
console.log(`Corpus ${corpus.id} ${corpus.version} : ${corpus.evenements.length} événements, ${corpus.dossiers.length} dossiers, ${corpus.hypotheses.liste.length} hypothèses — OK (${avertissements.length} avertissements)`)
