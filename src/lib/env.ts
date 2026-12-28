import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../..');

/**
 * Loads server-side environment variables from .env and .env.local in the project root.
 * Existing process.env values (e.g., Cloud Run / AI Studio runtime secrets) take precedence
 * and are never overwritten.
 */
const envFiles = ['.env', '.env.local'];

for (const fileName of envFiles) {
  const fullPath = path.join(projectRoot, fileName);
  if (fs.existsSync(fullPath)) {
    dotenv.config({ path: fullPath, override: false });
  }
}

export const PROJECT_ROOT = projectRoot;
