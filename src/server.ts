const app = require("./app");
const { env } = require("./config/env");
const { logger } = require("./lib/logger");

app.listen(env.PORT, () => {
  logger.info(`Backend listening on http://localhost:${env.PORT}`);
});
