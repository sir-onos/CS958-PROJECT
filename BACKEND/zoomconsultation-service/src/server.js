// Consultation Service Server 
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const consultationRoutes = require('./routes/consultationRoutes');
const sequelize = require('./config/database');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/consultations', consultationRoutes);

// Database sync and server start
const PORT = process.env.PORT || 3003;

sequelize.sync().then(() => {
  app.listen(PORT, () => {
    console.log(`Consultation service running on port ${PORT}`);
  });
});