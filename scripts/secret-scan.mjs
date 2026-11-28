#!/usr/bin/env node
/**
 * Lightweight secret scan for tracked project files.
 *
 * This is a documented equivalent to a dedicated secret scanner for Stage 1A.
 * It checks for private keys, common provider tokens, credentialed connection
 * strings and committed .env files. It intentionally avoids generic
 * "password =" heuristics that produce false positives in documentation.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const gitFiles = () => {
  try {
    return execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
      encoding: 'utf8',
    })
      .split('\0')
      .filter(Boolean);
  } catch {
    return [];
  }
};

const files = gitFiles().length
  ? gitFiles()
  : execFileSync('find', ['.', '-type', 'f'], { encoding: 'utf8' }).split('\n').filter(Boolean);

const patterns = [
  { name: 'private key', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'AWS access key', re: /AKIA[0-9A-Z]{16}/ },
  { name: 'GitHub token', re: /gh[pousr]_[A-Za-z0-9]{36,}/ },
  { name: 'Slack token', re: /xox[abprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'credentialed Postgres URL', re: /postgres(?:ql)?:\/\/[^\s:@/]+:[^\s@/]+@/i },
  { name: 'credentialed Redis URL', re: /redis:\/\/[^\s:@/]+:[^\s@/]+@/i },
];

const findings = [];
for (const file of files) {
  if (file.startsWith('node_modules/') || file.startsWith('.git/')) continue;
  if (/\.(png|jpe?g|gif|webp|ico|woff2?)$/i.test(file)) continue;
  if (file === '.env' || file.endsWith('/.env')) {
    findings.push(`${file}: committed .env file`);
    continue;
  }
  let stat;
  try {
    stat = statSync(file);
  } catch {
    continue;
  }
  if (!stat.isFile() || stat.size > 2 * 1024 * 1024) continue;
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  for (const pattern of patterns) {
    const match = text.match(pattern.re);
    if (!match) continue;
    const hit = match[0];
    // Ignore template expressions, documentation regex examples and placeholders.
    if (
      hit.includes('$') ||
      hit.includes('{') ||
      hit.includes('[') ||
      hit.includes('<') ||
      /CHANGE_ME|change_me|example|placeholder/i.test(hit)
    )
      continue;
    findings.push(`${file}: possible ${pattern.name}`);
  }
}

console.log('Secret scan');
console.log(`  files scanned: ${files.length}`);
console.log(`  findings: ${findings.length}`);
if (findings.length) {
  for (const finding of findings) console.error(`  - ${finding}`);
  process.exit(1);
}
console.log('PASS');
