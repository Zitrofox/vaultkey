const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

(async () => {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  await mongoose.connect(uri);
  console.log('InMemory MongoDB connected for Demonstration:', uri);

  // Init Middleware
  app.use(cors());
  app.use(express.json({ extended: false }));

  // Define Routes
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/vault', require('./routes/vault'));

  // Serve static frontend
  app.use(express.static(path.join(__dirname, '../frontend')));

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Demo Server started on port ${PORT}`));
})();
