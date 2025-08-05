# MigrationDB Web Interface

A modern, responsive web application for viewing and interacting with your MigrationDB database. Built with Node.js, Express, and a clean HTML/CSS/JavaScript frontend, all containerized with Docker for easy deployment.

## Features

### 🗄️ Database Browsing
- **Table Explorer**: Browse all tables in your database with column counts and primary key indicators
- **Schema Viewer**: View detailed table schemas including column types, nullability, and defaults
- **Data Browser**: Paginated table data with sorting and filtering capabilities

### 🔍 Advanced Features
- **Search & Filter**: Real-time search across table data
- **Sorting**: Click column headers to sort data ascending/descending
- **Pagination**: Navigate through large datasets efficiently
- **Statistics**: View table statistics and metadata

### 💻 SQL Query Interface
- **Query Editor**: Execute custom SELECT queries
- **Results Display**: View query results in a formatted table
- **Error Handling**: Clear error messages for invalid queries
- **Security**: Only SELECT queries are allowed for safety

### 📊 Data Export
- **CSV Export**: Download table data as CSV files
- **Formatted Display**: JSON data is properly formatted and expandable
- **Data Types**: Support for all PostgreSQL data types including JSONB

### 🎨 Modern UI
- **Dark Theme**: Professional dark theme with excellent readability
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Smooth Animations**: Modern UI with smooth transitions and hover effects
- **Accessibility**: Keyboard navigation and screen reader support

## Quick Start

### Prerequisites
- Docker Desktop installed and running
- Windows 10/11 or Linux/macOS

### Starting the Application

1. **Using the provided script (Windows):**
   ```bash
   scripts/start-web.bat
   ```

2. **Manual Docker commands:**
   ```bash
   cd config
   docker-compose -f docker-compose-web.yml up --build -d
   ```

3. **Access the web interface:**
   - Open your browser and go to: `http://localhost:3000`
   - The database will be available at: `localhost:5432`

### Stopping the Application
```bash
cd config
docker-compose -f docker-compose-web.yml down
```

## Architecture

### Backend (Node.js/Express)
- **Server**: `web/server.js` - Main Express application
- **Database**: PostgreSQL connection with connection pooling
- **Security**: Helmet.js for security headers, rate limiting, CORS
- **API Endpoints**:
  - `GET /api/tables` - List all tables
  - `GET /api/table/:tableName` - Get table data with pagination
  - `GET /api/table/:tableName/stats` - Get table statistics
  - `GET /api/query` - Execute custom SQL queries
  - `GET /health` - Health check endpoint

### Frontend (HTML/CSS/JavaScript)
- **UI Framework**: Vanilla JavaScript with modern ES6+ features
- **Styling**: Custom CSS with dark theme and responsive design
- **Icons**: Font Awesome for consistent iconography
- **Features**: Real-time search, sorting, pagination, modals

### Docker Configuration
- **Multi-stage build**: Optimized production image
- **Security**: Non-root user, minimal attack surface
- **Health checks**: Automatic container health monitoring
- **Networking**: Isolated network for database and web app
- **Volumes**: Persistent data storage and logs

## API Reference

### Tables Endpoint
```http
GET /api/tables
```
Returns a list of all tables with metadata:
```json
[
  {
    "table_name": "users",
    "column_count": 5,
    "has_primary_key": true
  }
]
```

### Table Data Endpoint
```http
GET /api/table/:tableName?page=1&limit=50&sort=id&order=ASC
```
Returns table data with pagination:
```json
{
  "schema": [
    {
      "column_name": "id",
      "data_type": "integer",
      "is_nullable": "NO",
      "column_default": "nextval('users_id_seq'::regclass)"
    }
  ],
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 100,
    "pages": 2
  }
}
```

### Query Endpoint
```http
GET /api/query?sql=SELECT * FROM users LIMIT 10
```
Returns query results:
```json
{
  "rows": [...],
  "rowCount": 10,
  "fields": [
    {
      "name": "id",
      "dataType": 23
    }
  ]
}
```

## Security Features

### Backend Security
- **SQL Injection Protection**: Only SELECT queries allowed
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Security Headers**: Helmet.js for comprehensive security
- **Input Validation**: Express-validator for request validation
- **Error Handling**: Secure error messages without exposing internals

### Frontend Security
- **Content Security Policy**: Strict CSP headers
- **XSS Protection**: Input sanitization and output encoding
- **CSRF Protection**: Built-in CSRF protection
- **Secure Headers**: HTTPS-only cookies and secure headers

## Performance Optimizations

### Backend
- **Connection Pooling**: Efficient database connection management
- **Compression**: Gzip compression for all responses
- **Caching**: Static file caching and ETags
- **Query Optimization**: Efficient pagination and sorting

### Frontend
- **Lazy Loading**: Load data on demand
- **Virtual Scrolling**: Efficient rendering of large datasets
- **Debounced Search**: Optimized search with debouncing
- **Minified Assets**: Compressed CSS and JavaScript

### Docker
- **Multi-stage Build**: Smaller production images
- **Alpine Linux**: Minimal base image for security
- **Layer Caching**: Optimized Docker layer caching
- **Health Checks**: Automatic container monitoring

## Troubleshooting

### Common Issues

1. **Port already in use:**
   ```bash
   # Check what's using port 3000
   netstat -ano | findstr :3000
   # Kill the process or change the port in docker-compose-web.yml
   ```

2. **Database connection failed:**
   ```bash
   # Check if PostgreSQL container is running
   docker-compose -f docker-compose-web.yml ps
   # View logs
   docker-compose -f docker-compose-web.yml logs postgres
   ```

3. **Web app not starting:**
   ```bash
   # Check web app logs
   docker-compose -f docker-compose-web.yml logs web-app
   # Rebuild the image
   docker-compose -f docker-compose-web.yml up --build
   ```

### Logs and Monitoring
```bash
# View all logs
docker-compose -f docker-compose-web.yml logs -f

# View specific service logs
docker-compose -f docker-compose-web.yml logs -f web-app
docker-compose -f docker-compose-web.yml logs -f postgres

# Check container health
docker-compose -f docker-compose-web.yml ps
```

## Development

### Local Development
```bash
cd web
npm install
npm run dev
```

### Adding New Features
1. **Backend**: Add new routes in `server.js`
2. **Frontend**: Add new UI components in `app.js`
3. **Styling**: Update `styles.css` for new components
4. **Testing**: Add tests in `tests/` directory

### Environment Variables
```bash
# Database Configuration
DB_HOST=postgres
DB_PORT=5432
DB_NAME=migrationdb
DB_USER=postgres
DB_PASSWORD=postgres123

# Application Configuration
NODE_ENV=production
PORT=3000
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details. 