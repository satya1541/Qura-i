import fs from 'node:fs';
import path from 'node:path';
import {
  getConceptContent,
  getFormsContent,
  getHomeContent,
  getInsightPosts,
  getPagesContent,
  getProductsContent,
  getPromoContent,
  getQuraConnectContent,
  getQuraMoveContent,
  getQuraParentContent,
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
  const site = getSiteContent();
  const home = getHomeContent();
  const products = getProductsContent();
  const concept = getConceptContent();
  const quraPod = getQuraPodContent();
  const quraMove = getQuraMoveContent();
  const quraParent = getQuraParentContent();
  const quraConnect = getQuraConnectContent();
  const services = getServicesContent();
  const promo = getPromoContent();
  const pages = getPagesContent();
  const recognitions = getRecognitionsContent();
  const posts = getInsightPosts();
  const forms = getFormsContent();

  console.log(
    `Content valid: site (${site.navigation.length} nav), home (${home.technologySection.capabilities.length} tech caps), products (${products.length}), concept (${concept.scrollStages.length} use cases), qura-parent (${quraParent.deploymentModels.models.length} models), qura-pod (${quraPod.scrollStages.length} stages), qura-connect (${quraConnect.apiArchitecture.nodes.length} nodes), services (${services.length}), promo (${promo ? 'active' : 'inactive'}), pages (${Object.keys(pages).length}), recognitions (${recognitions.length}), posts (${posts.length}), forms (${forms.labs.budgetOptions.length} budget options)`,
  );

  if (services.length !== 12) {
    throw new Error(`Expected 12 Thynx Labs service categories, found ${services.length}`);
  }
  if (products.some((p) => !['qura', 'qura-pod', 'qura-move', 'qura-connect'].includes(p.slug))) {
    throw new Error('Unexpected product found outside QurA-I, QurA-Pod, QurA-I Move, QurA-Connect.');
  }
  if (quraMove.scrollExperience.chapters.length < 3) {
    throw new Error('Expected at least 3 scroll chapters for QurA-I Move.');
  }

  const filesToScan = [
    ...walkFiles(path.join(process.cwd(), 'src'), ['.ts', '.tsx', '.css']),
    ...walkFiles(path.join(process.cwd(), 'content'), ['.json', '.mdx', '.ts']),
  ];
  const sriRegex = /\bSRI\b/i;
  const hipaaCertRegex = /HIPAA\s+Certified/i;
  for (const file of filesToScan) {
    const text = fs.readFileSync(file, 'utf8');
    if (sriRegex.test(text)) {
      throw new Error(`Disallowed "SRI" reference found in ${file}`);
    }
    if (hipaaCertRegex.test(text)) {
      throw new Error(`Disallowed "HIPAA Certified" phrase found in ${file}`);
    }
  }
  console.log('Compliance check passed: 0 "SRI" and 0 "HIPAA Certified" matches in src/ and content/.');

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
