const fs = require('fs');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const pool = require('../db');
const { getShard } = require('../utils/shard');
const { validateOrder } = require('../utils/validator');


async function processFile(filePath, originalName) {
  const fileExtension = originalName.split('.').pop().toLowerCase();

  if (fileExtension === 'csv') {
    return processCSV(filePath);
  } else if (fileExtension === 'xlsx') {
    return processExcel(filePath);
  } else {
    throw new Error('Unsupported file format');
  }
}


function processCSV(filePath) {
  return new Promise((resolve, reject) => {
    const batchSize = 100;
    let batches = { 0: [], 1: [], 2: [] };

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', async (row) => {
        try {
          if (!validateOrder(row)) return;

          const shard = getShard(row.order_id);
          batches[shard].push(row);

          if (batches[shard].length >= batchSize) {
            await insertBatch(shard, batches[shard]);
            batches[shard] = [];
          }
        } catch (err) {
          console.error('Row processing error:', err);
        }
      })
      .on('end', async () => {
        try {
          for (let shard in batches) {
            if (batches[shard].length > 0) {
              await insertBatch(shard, batches[shard]);
            }
          }
          resolve();
        } catch (err) {
          reject(err);
        }
      })
      .on('error', reject);
  });
}


async function processExcel(filePath) {
  const workbook = xlsx.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

  const batchSize = 100;
  let batches = { 0: [], 1: [], 2: [] };

  for (let row of data) {
    if (!validateOrder(row)) continue;

    const shard = getShard(row.order_id);
    batches[shard].push(row);

    if (batches[shard].length >= batchSize) {
      await insertBatch(shard, batches[shard]);
      batches[shard] = [];
    }
  }

  
  for (let shard in batches) {
    if (batches[shard].length > 0) {
      await insertBatch(shard, batches[shard]);
    }
  }
}


async function insertBatch(shard, rows) {
  const table = `orders_shard_${shard}`;

  const values = [];
  const placeholders = rows.map((row, i) => {
    const idx = i * 5;

    values.push(
      row.order_id,
      row.customer_id,
      row.order_date,
      row.order_amount,
      row.status
    );

    return `($${idx + 1}, $${idx + 2}, $${idx + 3}, $${idx + 4}, $${idx + 5})`;
  });

  const query = `
    INSERT INTO ${table} 
    (order_id, customer_id, order_date, order_amount, status)
    VALUES ${placeholders.join(',')}
  `;

  await pool.query(query, values);
}

module.exports = { processFile };