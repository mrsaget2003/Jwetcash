#!/usr/bin/env node
// Installe les skills Claude Code listés dans .claude/skills.json, depuis GitHub.
// Lancé par le hook SessionStart (.claude/settings.json) et par `npm run skills`.
// Ne télécharge que les skills absents ; ne bloque jamais la session (sortie 0).
// `--force` réinstalle tout (mise à jour).
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const skillsDir = join(root, '.claude', 'skills');
const force = process.argv.includes('--force');

let list;
try {
  list = JSON.parse(readFileSync(join(root, '.claude', 'skills.json'), 'utf8')).skills;
} catch (e) {
  console.log(`[skills] .claude/skills.json illisible : ${e.message}`);
  process.exit(0);
}

const missing = list.filter((s) => force || !existsSync(join(skillsDir, s.name, 'SKILL.md')));
if (!missing.length) process.exit(0);

const byRepo = new Map();
for (const s of missing) byRepo.set(s.repo, [...(byRepo.get(s.repo) ?? []), s]);

const git = (args, cwd) => execFileSync('git', args, { cwd, stdio: 'pipe', timeout: 600_000 });
const done = [];
const failed = [];

for (const [repo, skills] of byRepo) {
  const tmp = mkdtempSync(join(tmpdir(), 'jc-skills-'));
  try {
    // Clone partiel : seuls les dossiers des skills demandés sont téléchargés.
    git(['clone', '--depth', '1', '--filter=blob:none', '--sparse', `https://github.com/${repo}.git`, 'src'], tmp);
    const src = join(tmp, 'src');
    git(['sparse-checkout', 'set', '--no-cone', ...skills.map((s) => `/${s.path}/`)], src);
    for (const s of skills) {
      const from = join(src, s.path);
      if (!existsSync(join(from, 'SKILL.md'))) {
        failed.push(`${s.name} (introuvable dans ${repo}/${s.path})`);
        continue;
      }
      const to = join(skillsDir, s.name);
      rmSync(to, { recursive: true, force: true });
      cpSync(from, to, { recursive: true });
      done.push(s.name);
    }
  } catch (e) {
    for (const s of skills) failed.push(`${s.name} (${repo} : ${String(e.message).split('\n')[0]})`);
  } finally {
    try {
      rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
    } catch {
      // Dossier temporaire verrouillé (Windows) : le système le videra plus tard.
    }
  }
}

if (done.length) console.log(`[skills] Installés : ${done.join(', ')}. Si un skill n'apparaît pas, relancer Claude Code.`);
if (failed.length) console.log(`[skills] Échec : ${failed.join(' ; ')}. Relancer avec \`npm run skills\`.`);
process.exit(0);
