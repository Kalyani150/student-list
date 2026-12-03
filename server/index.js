import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import app, { connectDB, notFound, errorHandler } from './app.js';

const PORT = process.env.PORT || 5000;

// Serve the built React app (run `npm run build` in the project root first),
// so the whole app is available at http://localhost:PORT
const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
if (fs.existsSync(path.join(clientDist, 'index.html'))) {
  app.use(express.static(clientDist));
  app.get(/.*/, (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
} else {
  app.get('/', (req, res) =>
    res
      .type('html')
      .send('<p>Frontend not built yet. Run <code>npm run build</code> in the project root, then restart the server.</p>')
  );
}

app.use(notFound);
app.use(errorHandler);

try {
  await connectDB();
  console.log('Connected to MongoDB');
  app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
} catch (err) {
  console.error('Failed to connect to MongoDB:', err.message);
  process.exit(1);
}
