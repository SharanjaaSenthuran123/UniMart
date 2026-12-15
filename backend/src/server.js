import { app } from './app.js';
import { config } from './config/env.js';

// Listen on this computer only, not on the whole network.
app.listen(config.port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`UniMart API running on http://127.0.0.1:${config.port}`);
});
