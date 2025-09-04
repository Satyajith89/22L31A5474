const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const urlRoutes = require('./routes/url.routes');
const { redirectController } = require('./controllers/url.controller');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan('dev'));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully."))
  .catch((err) => console.error("MongoDB connection error:", err));

app.use('/api', urlRoutes);


app.get('/:shortcode', redirectController);



app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});