const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const recordsRoutes = require('./routes/recordsRoutes');

app.use(cors());
app.use(express.json());

// Routes
app.use('/api', recordsRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});