const bcrypt = require('bcryptjs');

const hash = '$2b$12$XkpAsrpb8k1JJAyf.L4qseHzckCq1jc7eZEnP96v7nLHPk3WDUAfa';
const candidates = [
  'password123',
  'demo1234',
  'rishi123',
  'rishi1234',
  'rushikesh',
  'admin@123',
  'password',
  '12345678',
  '123456'
];

for (const pwd of candidates) {
  if (bcrypt.compareSync(pwd, hash)) {
    console.log('MATCH FOUND:', pwd);
    process.exit(0);
  }
}
console.log('No matches found.');
