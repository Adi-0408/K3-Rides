/**
 * One-time bootstrap script to seed Google Cloud Secret Manager + Firestore settings/razorpay
 * from a Razorpay CSV export (e.g. rzp-key.csv) without exposing secrets in code or logs.
 *
 * Usage (with Application Default Credentials / gcloud auth application-default login):
 *   node scripts/seedRazorpayFromCsv.mjs ../rzp-key.csv
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const require = createRequire(import.meta.url);
const {
  ensureAdminApp,
  updateRazorpayCredentials,
} = require('../lib/razorpayConfig');

function parseCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function readCredentialsFromCsv(csvFilePath) {
  const resolved = path.resolve(csvFilePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`CSV file not found: ${resolved}`);
  }

  const raw = fs.readFileSync(resolved, 'utf8').trim();
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) {
    throw new Error('CSV file is empty.');
  }

  const firstRow = parseCsvLine(lines[0]);
  if (lines.length === 1) {
    if (firstRow.length < 2) {
      throw new Error('Expected at least 2 columns (key_id, key_secret) in CSV.');
    }
    return { keyId: firstRow[0], keySecret: firstRow[1] };
  }

  const headers = firstRow.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const dataRow = parseCsvLine(lines[1]);

  const idIdx = headers.findIndex((h) => h === 'id' || h === 'keyid' || h === 'razorpaykeyid');
  const secIdx = headers.findIndex(
    (h) => h === 'secret' || h === 'keysecret' || h === 'razorpaykeysecret'
  );

  const keyId = dataRow[idIdx >= 0 ? idIdx : 0] || '';
  const keySecret = dataRow[secIdx >= 0 ? secIdx : 1] || '';
  if (!keyId || !keySecret) {
    throw new Error('Could not locate Key ID and Key Secret columns in CSV.');
  }

  return { keyId, keySecret };
}

async function main() {
  const defaultCsvPath = path.resolve(__dirname, '..', '..', 'rzp-key.csv');
  const argPath = process.argv[2] || defaultCsvPath;
  ensureAdminApp();
  const { keyId, keySecret } = readCredentialsFromCsv(argPath);
  const res = await updateRazorpayCredentials({ keyId, keySecret });
  console.log(
    `Razorpay credentials validated and activated. Key ID: ${res.keyIdMasked}, Secret Version Ref: ${res.secretVersionRef}`
  );
}

main().catch((err) => {
  console.error('Failed to seed Razorpay credentials:', err?.message || 'Unknown error');
  process.exit(1);
});
