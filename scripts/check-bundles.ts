import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const NEXT_STATIC_CHUNKS = path.join(process.cwd(), '.next', 'static', 'chunks');

function main() {
  if (!fs.existsSync(NEXT_STATIC_CHUNKS)) {
    throw new Error('Build output missing at .next/static/chunks. Run npm run build first.');
  }

  const files: Array<{ name: string; rawKb: number; gzipKb: number; isThree: boolean }> = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.js')) {
        const buf = fs.readFileSync(full);
        const gzipSize = zlib.gzipSync(buf, { level: 9 }).length;
        const content = buf.toString('utf8');
        const isThree =
          content.includes('WebGLRenderer') ||
          content.includes('ShaderMaterial') ||
          content.includes('MeshStandardMaterial') ||
          content.includes('react-three');
        files.push({
          name: path.relative(NEXT_STATIC_CHUNKS, full),
          rawKb: Number((buf.length / 1024).toFixed(2)),
          gzipKb: Number((gzipSize / 1024).toFixed(2)),
          isThree,
        });
      }
    }
  };

  walk(NEXT_STATIC_CHUNKS);
  files.sort((a, b) => b.gzipKb - a.gzipKb);

  const threeTotalGzip = files
    .filter((f) => f.isThree)
    .reduce((sum, f) => sum + f.gzipKb, 0);
  const nonThreeTotalGzip = files
    .filter((f) => !f.isThree)
    .reduce((sum, f) => sum + f.gzipKb, 0);

  console.table(files.slice(0, 15));
  console.log(`3D-tagged JS chunks total gzip: ${threeTotalGzip.toFixed(2)} KB (budget <= 500 KB)`);
  console.log(`All other client JS chunks total gzip: ${nonThreeTotalGzip.toFixed(2)} KB`);
}

main();
