import fs from 'node:fs';
import path from 'node:path';
import {
  getHomeContent,
  getInsightPosts,
  getProductsContent,
  getQuraPodContent,
  getRecognitionsContent,
  getServicesContent,
  getSiteContent,
} from '../src/lib/content';

function walkFiles(dir: string, exts: string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function main() {
  // 1. Validate all typed content files with Zod
  const site = getSiteContent();
  const home = getHomeContent();
  const products = getProductsContent();
  const quraPod = getQuraPodContent();
  const services = getServicesContent();
  const recognitions = getRecognitionsContent();
  const posts = getInsightPosts();

  console.log(
    `Content valid: site (${site.navigation.length} nav), home (${home.technologySection.capabilities.length} tech caps), products (${products.length}), qura-pod (${quraPod.scrollStages.length} stages), services (${services.length}), recognitions (${recognitions.length}), posts (${posts.length})`,
  );

  if (services.length !== 12) {
    throw new Error(`Expected 12 Thynx Labs service categories, found ${services.length}`);
  }
  if (products.some((p) => !['qura', 'qura-pod', 'qura-connect'].includes(p.slug))) {
    throw new Error('Unexpected product found outside QurA-I, QurA-Pod, QurA-Connect.');
  }

  // 2. Ensure zero "SRI" product references in src/ and content/
  const filesToScan = [
    ...walkFiles(path.join(process.cwd(), 'src'), ['.ts', '.tsx', '.css']),
    ...walkFiles(path.join(process.cwd(), 'content'), ['.json', '.mdx', '.ts']),
  ];
  const sriRegex = /\bSRI\b/i;
  for (const file of filesToScan) {
    const text = fs.readFileSync(file, 'utf8');
    if (sriRegex.test(text)) {
      throw new Error(`Disallowed "SRI" reference found in ${file}`);
    }
  }
  console.log('SRI product check passed: 0 matches in src/ and content/.');

  // 3. Ensure no hard-coded hex colors appear outside src/styles/tokens.ts
  const codeFiles = walkFiles(path.join(process.cwd(), 'src'), ['.ts', '.tsx', '.css']).filter(
    (f) => !f.endsWith(`${path.sep}tokens.ts`),
  );
  const hexRegex = /#[0-9a-fA-F]{3,8}\b/g;
  for (const file of codeFiles) {
    const text = fs.readFileSync(file, 'utf8');
    const matches = text.match(hexRegex);
    if (matches && matches.length > 0) {
      throw new Error(`Hard-coded hex colour (${matches.join(', ')}) found outside tokens.ts in ${file}`);
    }
  }
  console.log('Design token check passed: 0 hard-coded colours outside src/styles/tokens.ts.');
}

main();
