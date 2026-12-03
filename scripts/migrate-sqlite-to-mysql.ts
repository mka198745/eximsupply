/**
 * SQLite → MySQL Veri Migration Script
 *
 * SQLite veritabanından tüm verileri MySQL'e taşır.
 * Kullanım: npm run migrate:mysql
 *
 * Öncelikle .env dosyasında MySQL bağlantı bilgilerini bağlayın:
 *   DB_ENGINE=mysql
 *   MYSQL_HOST=127.0.0.1
 *   MYSQL_PORT=3306
 *   MYSQL_USER=eximera
 *   MYSQL_PASSWORD=your_password
 *   MYSQL_DATABASE=eximera
 */

import { DatabaseSync } from "node:sqlite";
import * as mysql from "mysql2/promise";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// ── SQLite bağlantısı ──────────────────────────────────────────────
const SQLITE_PATH = process.env.SQLITE_PATH || "./data/eximera.sqlite";
const sqlite = new DatabaseSync(SQLITE_PATH);

// ── MySQL bağlantısı ───────────────────────────────────────────────
const MYSQL_HOST = process.env.MYSQL_HOST || "127.0.0.1";
const MYSQL_PORT = parseInt(process.env.MYSQL_PORT || "3306", 10);
const MYSQL_USER = process.env.MYSQL_USER || "root";
const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD || "";
const MYSQL_DATABASE = process.env.MYSQL_DATABASE || "eximera";



// ── Yardım fonksiyonları ────────────────────────────────────────────

function log(msg: string) {
  console.log(`[migrate] ${msg}`);
}

function quoteMysql(val: unknown): string {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number") return String(val);
  const s = String(val);
  return `'${s.replace(/'/g, "''")}'`;
}

async function copyTable(
  tableName: string,
  columns: string[],
): Promise<number> {
  log(`${tableName}: SQLite'den çekiliyor...`);
  const colList = columns.map((c) => `"${c}"`).join(", ");
  const sqliteRows = sqlite.prepare(`SELECT ${colList} FROM "${tableName}"`).all() as Record<string, unknown>[];
  log(`${tableName}: ${sqliteRows.length} satır bulundu`);

  if (sqliteRows.length === 0) return 0;

  const colListMysql = columns.map((c) => `\`${c}\``).join(", ");
  const placeholders = columns.map(() => "?").join(", ");
  const insertSql = `INSERT INTO \`${tableName}\` (${colListMysql}) VALUES (${placeholders}) ON DUPLICATE KEY UPDATE ${columns.map((c) => `\`${c}\`=VALUES(\`${c}\`)`).join(", ")}`;

  for (const row of sqliteRows) {
    const values = columns.map((c) => {
      const v = row[c];
      if (typeof v === "number" || typeof v === "bigint") return v;
      return v as string;
    });
    await mysqlPool.execute(insertSql, values);
  }

  log(`${tableName}: ${sqliteRows.length} satır MySQL'e aktarıldı`);
  return sqliteRows.length;
}

// ── Main migration ─────────────────────────────────────────────────

let mysqlPool: mysql.Pool;

async function main() {
  mysqlPool = await mysql.createPool({
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 5,
    dateStrings: true,
  });

  log("======================================================");
  log("SQLite → MySQL Veri Migration Başlıyor");
  log(`SQLite: ${SQLITE_PATH}`);
  log(`MySQL: ${MYSQL_USER}@${MYSQL_HOST}:${MYSQL_PORT}/${MYSQL_DATABASE}`);
  log("======================================================\n");

  // Tablolar ve kolonlar (SQLite schema'sından otomatik)
  const tables: Record<string, string[]> = {
    schema_migrations: ["version", "applied_at"],
    app_state: ["scope", "key", "value", "revision", "updated_at"],
    users: ["id", "username", "password_hash", "role", "created_at", "company_id", "active"],
    sessions: ["token_hash", "user_id", "expires_at"],
    records: ["id", "collection", "owner", "payload", "created_at"],
    companies: ["id", "name", "tax_id", "country", "currency", "created_at", "updated_at", "deleted_at"],
    quotation_requests: ["id", "company_id", "product_name", "category", "specifications", "quantity", "unit", "target_price", "notes", "status", "created_at", "updated_at"],
    quotations: ["id", "request_id", "company_id", "quote_number", "quote_date", "product_name", "quantity", "unit_price", "total_amount", "currency", "validity_days", "status", "notes", "created_at", "updated_at"],
    orders: ["id", "quotation_id", "company_id", "order_number", "order_date", "product_name", "quantity", "unit_price", "total_amount", "currency", "status", "notes", "created_at", "updated_at"],
    order_status_history: ["id", "order_id", "status", "note", "created_by", "created_at"],
    order_operations: ["id", "order_id", "company_id", "stage", "status", "assigned_to", "notes", "started_at", "completed_at", "created_at", "updated_at"],
    order_documents: ["id", "order_id", "company_id", "document_type", "file_name", "file_url", "status", "created_at", "updated_at"],
    portal_notifications: ["id", "company_id", "order_id", "title", "message", "level", "is_read", "created_at"],
  };

  let total = 0;
  for (const [table, columns] of Object.entries(tables)) {
    try {
      total += await copyTable(table, columns);
    } catch (err) {
      log(`HATA: ${table} aktarılamadı: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  log("");
  log("======================================================");
  log(`Migration tamamlandı. Toplam ${total} satır aktarıldı.`);
  log("======================================================");

  // Bağlantıları kapat
  sqlite.close();
  await mysqlPool.end();
  process.exit(0);
}

main().catch((err) => {
  console.error("[migrate] FATAL HATA:", err);
  sqlite.close();
  mysqlPool.end().catch(() => {});
  process.exit(1);
});
