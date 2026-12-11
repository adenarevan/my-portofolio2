import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createSeoPageHandler } from '../server/seo.js';

export default createSeoPageHandler({
  env: process.env,
  getTemplate: () => readFile(join(process.cwd(), 'dist', 'index.html'), 'utf8'),
});
