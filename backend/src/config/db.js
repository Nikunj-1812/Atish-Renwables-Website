const mongoose = require('mongoose');

mongoose.set('bufferCommands', false);

let isConnected = false;

mongoose.connection.on('disconnected', () => {
  isConnected = false;
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
});

const validateMongoUriSyntax = (mongoUri) => {
  if (
    mongoUri.includes('<db_password>') ||
    mongoUri.includes('<password>') ||
    mongoUri.includes('<username>') ||
    mongoUri.includes('<cluster-url>') ||
    mongoUri.includes('<database>')
  ) {
    throw new Error('MONGO_URI still contains placeholder values. Replace it with your real MongoDB Atlas connection string.');
  }

  const afterScheme = mongoUri.split('://')[1] || '';
  const authority = afterScheme.split('/')[0];
  const atCount = (authority.match(/@/g) || []).length;
  if (atCount > 1) {
    console.error(
      '❌ MONGO_URI configuration error: detected multiple "@" characters in the credentials/host section. ' +
      'If your MongoDB password contains "@", URL-encode it as "%40" in backend/.env.'
    );
  }
};

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined');
  }

  validateMongoUriSyntax(mongoUri);

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 10,
      minPoolSize: 1,
    });
    isConnected = true;
    console.log('MongoDB connected successfully');
  } catch (error) {
    isConnected = false;
    console.warn(`⚠️ MongoDB connection failed: ${error.message}`);
    console.warn('⚠️ Server will operate in resilient offline mode. Public catalog reads will use defaults until MongoDB connects.');
  }
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
  }
};

const getIsConnected = () => isConnected && mongoose.connection.readyState === 1;

module.exports = {
  connectDB,
  disconnectDB,
  getIsConnected,
};