import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);

const server = createApp().listen(port, (error) => {
  if (error) {
    console.error(`Could not start the data catalogue API on port ${port}: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  console.log(`Data catalogue API listening on port ${server.address().port}`);
});
