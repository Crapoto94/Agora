const sql = require('mssql');
const path = require('path');
const fs = require('fs');

const CONFIG_FILE = path.join(__dirname, '..', 'db-config.json');

function loadConfig() {
  let fileConfig = {};
  if (fs.existsSync(CONFIG_FILE)) {
    try { fileConfig = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')); } catch (_) {}
  }
  return {
    server:   fileConfig.server   || process.env.MSSQL_SERVER   || 'localhost',
    port:     parseInt(fileConfig.port || process.env.MSSQL_PORT || '1433'),
    database: fileConfig.database || process.env.MSSQL_DATABASE || 'IVRAGORA_PROD',
    user:     fileConfig.user     || process.env.MSSQL_USER     || 'sa',
    password: fileConfig.password || process.env.MSSQL_PASSWORD || '',
  };
}

function saveConfig(cfg) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2), 'utf8');
}

let pool = null;

async function getPool() {
  if (pool) return pool;
  const cfg = loadConfig();
  pool = await sql.connect({
    user:     cfg.user,
    password: cfg.password,
    server:   cfg.server,
    port:     cfg.port,
    database: cfg.database,
    options:  { encrypt: false, trustServerCertificate: true, enableArithAbort: true },
    pool:     { max: 10, min: 0, idleTimeoutMillis: 30000 },
  });
  return pool;
}

async function resetPool() {
  if (pool) {
    try { await pool.close(); } catch (_) {}
    pool = null;
  }
}

async function testConnection(cfg) {
  let testPool;
  try {
    testPool = await sql.connect({
      user:     cfg.user,
      password: cfg.password,
      server:   cfg.server,
      port:     parseInt(cfg.port) || 1433,
      database: cfg.database,
      options:  { encrypt: false, trustServerCertificate: true, enableArithAbort: true },
      connectionTimeout: 8000,
    });
    const r = await testPool.request().query('SELECT @@VERSION AS version, DB_NAME() AS dbname');
    return { ok: true, version: r.recordset[0].version, dbname: r.recordset[0].dbname };
  } finally {
    if (testPool) try { await testPool.close(); } catch (_) {}
  }
}

const db = {
  all: async (query, params = []) => {
    const p = await getPool();
    const req = p.request();
    params.forEach((v, i) => req.input(`p${i}`, v));
    return (await req.query(query)).recordset;
  },
  get: async (query, params = []) => {
    const rows = await db.all(query, params);
    return rows[0];
  },
};

module.exports = { db, getPool, resetPool, testConnection, loadConfig, saveConfig };
