const sha256 = require('sha.js');

const SALT = 'INVOICEGEN_SECRET_2025';

function generateKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const hash = sha256('sha256').update(SALT + code).digest('hex');
  const suffix = hash.slice(0, 8);
  return `INVPRO-${code}-${suffix}`;
}

console.log(generateKey());
