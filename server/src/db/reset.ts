// Deletes the local database and re-seeds it with demo content: `npm run seed`
import fs from 'node:fs';
import { config } from '../config.ts';
import { openDatabase } from './database.ts';
import { DEMO_ADMIN, DEMO_STUDENT, seedDatabase } from './seed.ts';

for (const suffix of ['', '-wal', '-shm']) {
  fs.rmSync(`${config.databasePath}${suffix}`, { force: true });
}
const db = openDatabase(config.databasePath);
seedDatabase(db);
db.close();

console.log(`Database reset at ${config.databasePath}`);
console.log(`  Student: ${DEMO_STUDENT.email} / ${DEMO_STUDENT.password}`);
console.log(`  Admin:   ${DEMO_ADMIN.email} / ${DEMO_ADMIN.password}`);
