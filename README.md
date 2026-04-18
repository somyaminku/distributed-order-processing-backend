This project is a Node.js backend that processes large order files (CSV/Excel), validates them, and stores the data in PostgreSQL using a simple sharding strategy. The goal was to build something efficient, scalable, and easy to understand.

---

## Setup

1. Clone the repo

```bash
git clone https://github.com/somyaminku/backend-assessment
cd backend-assessment
```

2. Install dependencies

```bash
npm install
```

3. Create `.env`

```env
PORT=3000
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=localhost
DB_PORT=5432
DB_NAME=orders_db
GCS_BUCKET=your-bucket-name
```

4. Setup database

```sql
CREATE DATABASE orders_db;

CREATE TABLE orders_shard_0 (
  order_id TEXT PRIMARY KEY,
  customer_id TEXT,
  order_date TIMESTAMP,
  order_amount DECIMAL,
  status TEXT
);

CREATE TABLE orders_shard_1 (LIKE orders_shard_0);
CREATE TABLE orders_shard_2 (LIKE orders_shard_0);
```

5. Run server

```bash
node src/app.js
```

---

## API

* `POST /upload-orders` → upload CSV/Excel file
* `GET /orders/:id` → fetch order by ID
* `GET /orders?customerId=` → fetch orders by customer

---

## Google Cloud (ADC)

GCS integration is done using Application Default Credentials:

```bash
gcloud auth application-default login
```

Note: Upload step is disabled locally due to billing requirements, but the code is ready to use.

---

## Sharding Strategy

I used a simple hash-based approach on `order_id` to distribute data across 3 shards.

```
shard = hash(order_id) % 3
```

This keeps the data fairly balanced and avoids overloading a single table.

---

## Design Choices

* Used streaming for CSV to handle large files efficiently
* Batch inserts for better performance
* Excel handled separately (in-memory, acceptable for this scale)
* Skipped invalid rows instead of failing the whole process
* Ignored duplicate entries using `ON CONFLICT`

---

## Note

The focus was on keeping the system simple, scalable, and practical. It can handle large datasets and can be extended further if needed.

---
