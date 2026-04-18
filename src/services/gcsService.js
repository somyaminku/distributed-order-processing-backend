const { Storage } = require('@google-cloud/storage');
require('dotenv').config();

const storage = new Storage();

async function uploadToGCS(filePath, fileName) {
  await storage.bucket(process.env.GCS_BUCKET).upload(filePath, {
    destination: fileName,
  });
}

module.exports = { uploadToGCS };