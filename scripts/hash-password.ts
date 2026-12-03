import { hashPassword } from '../src/lib/password';
const pwd = process.argv[2];
if (!pwd || pwd.length < 8) {
  console.error('Usage: npm run hash-password -- "motdepasse (8 caracteres min)"');
  process.exit(1);
}
console.log(hashPassword(pwd));
