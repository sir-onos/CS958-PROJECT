// Notification Service Server 
const express = require('express');
const cors = require('cors');
const config = require('./config/config');
const { initializeDatabase } = require('./config/database');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/notifications', notificationRoutes);

initializeDatabase();
app.listen(config.port, () => {
  console.log(`Notification service running on port ${config.port}`);
});
