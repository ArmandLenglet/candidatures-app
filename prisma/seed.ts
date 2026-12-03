import { seedDemo } from '../src/lib/demo';
seedDemo().then(n => { console.log(`${n} offres de démo créées`); process.exit(0); });
