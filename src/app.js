require('dotenv').config();   

const express = require('express');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

app.use(express.json());
app.use('/', orderRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});