const { uploadToGCS } = require('../services/gcsService');
const { processFile } = require('../services/orderService');

async function uploadOrders(req, res) {
  try {
    const file = req.file;

    // await uploadToGCS(file.path, file.originalname);
    await processFile(file.path, file.originalname);

    res.json({ message: 'File processed successfully' });
  } catch (err) {
  console.error("FULL ERROR:", err);
  res.status(500).json({ error: err.message });
}
}


module.exports = { uploadOrders };