const express = require('express');
const dotenv = require('dotenv').config();
const cors = require('cors')
const { mongoose } = require('mongoose')
const app = express();
const cookieParser = require('cookie-parser')

mongoose.connect(process.env.MONGO_URL)
.then(() => console.log('Database Connected!'))
.catch((err) => console.log('Database not Connected', err))

app.use(express.json());
app.use(cookieParser());
app.use('/', require('./routes/authRoutes'))

app.use('/', require('./routes/authRoutes'))

const port  = 8000;
app.listen(port, () => console.log(`Server is running on port ${port}`)) 