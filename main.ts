// Entry program for make.fun bounty boost-x-daily-20261210-2000
// ("Boost make.fun's newest posts on X", 11-12 Dec 2026).
//
// The entry is the X posts listed in POSTS.json (1-4 addresses). This
// program only validates that list's shape and copies the file to the
// output directory, byte for byte, with no network and no clock, so two
// runs always produce identical output and exit 0.
//
// Run: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const addressPattern = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;

function reject(reason: string): never {
  console.error(`POSTS.json rejected: ${reason}`);
  process.exit(1);
}

const raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  reject('file is not valid JSON');
}

if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
  reject('expected a JSON object');
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) reject('expected a "posts" list');
if (posts.length < 1 || posts.length > 4) {
  reject(`expected between 1 and 4 posts, found ${posts.length}`);
}

const unique = new Set<string>();
const uniqueIds = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !addressPattern.test(post)) {
    reject(`not an x.com/twitter.com status address with a numeric id: ${String(post)}`);
  }
  if (unique.has(post)) reject(`duplicate post address: ${post}`);
  unique.add(post);
  const postId = post.slice(post.lastIndexOf('/') + 1);
  if (uniqueIds.has(postId)) reject(`duplicate post id: ${postId}`);
  uniqueIds.add(postId);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw);
