import { createApp } from './app.ts';
import { config } from './config.ts';
import { openDatabase } from './db/database.ts';
import { seedDatabase } from './db/seed.ts';

const db = openDatabase(config.databasePath);
seedDatabase(db);

const server = createApp(db).listen(config.port, () => {
  console.log(`🇩🇪 Deutschly API listening on http://localhost:${config.port}`);
  console.log(`   API docs: http://localhost:${config.port}/api/docs`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
