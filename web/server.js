const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'migrationdb',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres123',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  // Add type handling for UUIDs
  types: {
    getTypeParser: () => (val) => val
  }
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Logging
app.use(morgan('combined', {
  stream: fs.createWriteStream(path.join(__dirname, 'logs', 'access.log'), { flags: 'a' })
}));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: error.message });
  }
});

// API Routes
app.get('/api/tables', async (req, res) => {
  try {
    const client = await pool.connect();
    const result = await client.query(`
      SELECT table_name, 
             (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count,
             (SELECT COUNT(*) FROM information_schema.table_constraints WHERE table_name = t.table_name AND constraint_type = 'PRIMARY KEY') as has_primary_key
      FROM information_schema.tables t
      WHERE table_schema = 'public'
      UNION ALL
      SELECT table_name, 
             (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = v.table_name) as column_count,
             0 as has_primary_key
      FROM information_schema.views v
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    client.release();
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching tables:', error);
    res.status(500).json({ error: 'Failed to fetch tables' });
  }
});

app.get('/api/table/:tableName', async (req, res) => {
  try {
    const { tableName } = req.params;
    const { page = 1, limit = 100, sort = '', order = 'ASC' } = req.query;
    const maxLimit = 500;
    const actualLimit = Math.min(parseInt(limit), maxLimit);
    const offset = (page - 1) * actualLimit;

    const client = await pool.connect();
    
    // Get table schema
    const schemaResult = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = $1 
      ORDER BY ordinal_position
    `, [tableName]);

    // Get row count
    const countResult = await client.query(`SELECT COUNT(*) FROM "${tableName}"`);
    const totalRows = parseInt(countResult.rows[0].count);

    // Build query with sorting and pagination
    let query = `SELECT * FROM "${tableName}"`;
    const queryParams = [];
    
    if (sort && schemaResult.rows.some(col => col.column_name === sort)) {
      query += ` ORDER BY "${sort}" ${order === 'DESC' ? 'DESC' : 'ASC'}`;
    }
    
    query += ` LIMIT $1 OFFSET $2`;
    queryParams.push(actualLimit, offset);
    
    // Handle UUID columns by converting them to text
    const uuidColumns = schemaResult.rows
      .filter(col => col.data_type === 'uuid')
      .map(col => col.column_name);
    
    if (uuidColumns.length > 0) {
      const selectColumns = schemaResult.rows.map(col => {
        if (col.data_type === 'uuid') {
          return `"${col.column_name}"::text as "${col.column_name}"`;
        }
        return `"${col.column_name}"`;
      }).join(', ');
      
      query = `SELECT ${selectColumns} FROM "${tableName}"`;
      
      // Only allow sorting on non-UUID columns
      if (sort && schemaResult.rows.some(col => col.column_name === sort && col.data_type !== 'uuid')) {
        query += ` ORDER BY "${sort}" ${order === 'DESC' ? 'DESC' : 'ASC'}`;
      }
    } else {
      // Original query for tables without UUID columns
      if (sort && schemaResult.rows.some(col => col.column_name === sort)) {
        query += ` ORDER BY "${sort}" ${order === 'DESC' ? 'DESC' : 'ASC'}`;
      }
    }
    
    // Add pagination to all queries (only if not already added)
    if (!query.includes('LIMIT $1 OFFSET $2')) {
      query += ` LIMIT $1 OFFSET $2`;
    }

    console.log('Executing query:', query, 'with params:', queryParams);
    const dataResult = await client.query(query, queryParams);
    client.release();

    res.json({
      schema: schemaResult.rows,
      data: dataResult.rows,
      pagination: {
        page: parseInt(page),
        limit: actualLimit,
        total: totalRows,
        pages: Math.ceil(totalRows / actualLimit)
      }
    });
  } catch (error) {
    console.error('Error fetching table data:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      hint: error.hint
    });
    res.status(500).json({ 
      error: 'Failed to fetch table data',
      details: error.message,
      code: error.code
    });
  }
});

app.get('/api/table/:tableName/stats', async (req, res) => {
  try {
    const { tableName } = req.params;
    const client = await pool.connect();
    
    const result = await client.query(`
      SELECT 
        schemaname,
        tablename,
        attname,
        n_distinct,
        correlation,
        most_common_vals,
        most_common_freqs,
        histogram_bounds
      FROM pg_stats 
      WHERE tablename = $1
    `, [tableName]);
    
    client.release();
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching table stats:', error);
    res.status(500).json({ error: 'Failed to fetch table statistics' });
  }
});

app.get('/api/query', async (req, res) => {
  try {
    const { sql } = req.query;
    if (!sql) {
      return res.status(400).json({ error: 'SQL query is required' });
    }

    // Basic SQL injection protection - only allow SELECT statements
    const trimmedSql = sql.trim().toLowerCase();
    if (!trimmedSql.startsWith('select ')) {
      return res.status(400).json({ error: 'Only SELECT queries are allowed' });
    }

    const client = await pool.connect();
    const result = await client.query(sql);
    client.release();

    res.json({
      rows: result.rows,
      rowCount: result.rowCount,
      fields: result.fields.map(field => ({
        name: field.name,
        dataType: field.dataTypeID
      }))
    });
  } catch (error) {
    console.error('Error executing query:', error);
    res.status(500).json({ error: 'Failed to execute query', details: error.message });
  }
});

// Serve the main application for routes that don't match static files
app.get('*', (req, res) => {
  // Check if the file exists in public directory
  const filePath = path.join(__dirname, 'public', req.path);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.sendFile(filePath);
  } else {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  pool.end();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  pool.end();
  process.exit(0);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check available at http://localhost:${PORT}/health`);
}); 