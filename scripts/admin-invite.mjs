// Creates a Likya Studios admin account with a one-time "set your password" link.
// Usage: node scripts/admin-invite.mjs --local            (local dev database, link for http://localhost:8788)
//        node scripts/admin-invite.mjs --remote           (live database, link for https://likya.studio)
// The person opening the link chooses their own email and password; nothing secret is typed here.
import {createHash, randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const remote = process.argv.includes('--remote');
const token = randomBytes(32).toString('base64url');
const hash = createHash('sha256').update(token).digest('hex');
const id = randomBytes(8).toString('hex');
const now = Math.floor(Date.now() / 1000);
const sql = `INSERT INTO users (id, role, setup_token_hash, setup_expires, created_at) VALUES ('${id}', 'admin', '${hash}', ${now + 7 * 24 * 3600}, ${now});`;

const file = join(mkdtempSync(join(tmpdir(), 'likya-')), 'invite.sql');
writeFileSync(file, sql);
const wrangler = join(process.cwd(), 'node_modules', 'wrangler', 'bin', 'wrangler.js');
execFileSync(process.execPath, [wrangler, 'd1', 'execute', 'likya-menu', remote ? '--remote' : '--local', '--file', file, '--yes'], {stdio: 'inherit'});
const origin = remote ? 'https://likya.studio' : 'http://localhost:8788';
console.log(`\nYönetici kurulum linki (7 gün geçerli, tek kullanımlık):\n${origin}/panel?kurulum=${token}\n`);
