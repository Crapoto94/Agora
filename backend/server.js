require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi    = require('swagger-ui-express');

const app  = express();
const PORT = process.env.PORT || 3850;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/v1/salles',       require('./modules/salles/salles.routes'));
app.use('/api/v1/kpi',          require('./modules/kpi/kpi.routes'));
app.use('/api/v1/reservations', require('./modules/reservations/reservations.routes'));
app.use('/api/v1/organismes',   require('./modules/organismes/organismes.routes'));
app.use('/api/v1/config/db',    require('./modules/config-db/config.routes'));

// Swagger
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'AGORA Stats API', version: '1.0.0', description: 'API statistiques salles de la Ville' },
  },
  apis: ['./modules/**/*.routes.js'],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health
app.get('/api/status', async (req, res) => {
  const { getPool } = require('./config/db');
  try {
    const pool = await getPool();
    await pool.request().query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', timestamp: new Date() });
  } catch (err) {
    res.status(503).json({ status: 'degraded', database: 'error', error: err.message });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`[AGORA Stats] Backend démarré sur le port ${PORT}`);
  console.log(`[AGORA Stats] Swagger : http://localhost:${PORT}/api-docs`);
});
