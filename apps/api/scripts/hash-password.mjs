import { Algorithm, hash } from '@node-rs/argon2';

let password = '';
process.stdin.setEncoding('utf8');
for await (const chunk of process.stdin) password += chunk;
password = password.replace(/\r?\n$/, '');
if (password.length < 15) {
  console.error('Password must be at least 15 characters.');
  process.exit(1);
}
if (password.length > 128) {
  console.error('Password must be at most 128 characters.');
  process.exit(1);
}
const digest = await hash(password, {
  algorithm: Algorithm.Argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 1,
});
process.stdout.write(digest);
