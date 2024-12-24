require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3004,
  dbPath: process.env.DB_PATH,
  nodeEnv: process.env.NODE_ENV
};