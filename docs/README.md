# MigrationDB - Database Migration & Chart Generation Platform

A comprehensive platform for database migration using Google GenAI Toolbox with local chart generation capabilities.

## 🚀 Quick Start

### Prerequisites
- Docker Desktop
- Python 3.8+
- GenAI Toolbox executable (`toolbox.exe`)

### 1. Start the Database
```bash
# Start PostgreSQL database
docker-compose -f config/docker-compose.yml up -d

# Or use the script
./scripts/db-manager.bat
```

### 2. Start the Chart Server
```bash
# Start chart server with Docker
docker-compose -f config/docker-compose-charts.yml up -d

# Or use the script
./scripts/start-chart-server.bat
```

### 3. Start the Toolbox
```bash
# Start GenAI Toolbox
./scripts/start-toolbox.bat
```

## 📁 Project Structure

```
MigrationDB/
├── 📁 src/                          # Source code
│   ├── 📁 charts/                   # Chart generation and storage
│   ├── 📁 database/                 # Database scripts and schemas
│   └── 📁 tools/                    # Python tools and utilities
├── 📁 config/                       # Configuration files
├── 📁 scripts/                      # Automation scripts
├── 📁 docs/                         # Documentation
└── 📁 tests/                        # Test files
```

## 🎯 Features

### ✅ **Database Migration**
- PostgreSQL database with complex schema
- Sample data for testing
- Migration tools via GenAI Toolbox
- Database management scripts

### ✅ **Chart Generation**
- Local Docker-based chart server
- MCP Server Chart integration
- Multiple chart types (pie, area, bar, etc.)
- Web interface for chart viewing

### ✅ **Toolbox Integration**
- Google GenAI Toolbox setup
- Prebuilt PostgreSQL tools
- Custom migration tools
- HTTP API access

### ✅ **Local Storage**
- Charts stored locally in `src/charts/`
- Web interface at `http://localhost:8080`
- Docker container management
- Automatic chart generation

## 🔧 Configuration

### Database Configuration
- **Host**: localhost
- **Port**: 5432
- **Database**: migrationdb
- **User**: postgres
- **Password**: postgres123

### Chart Server Configuration
- **Chart Server**: http://localhost:1122
- **Web Interface**: http://localhost:8080
- **Storage**: `./src/charts/`
- **MCP Endpoint**: http://localhost:1122/mcp

### Toolbox Configuration
- **Port**: 5000
- **Tools**: Prebuilt PostgreSQL + Custom
- **API**: http://localhost:5000

## 📊 Available Charts

### Generated Chart Types
1. **Pie Charts**: Product categories, order status, analytics events
2. **Area Charts**: Time-series data, trends, performance metrics
3. **Bar Charts**: Comparisons, rankings, distributions
4. **Line Charts**: Trends over time, progress tracking

### Chart Data Sources
- **Products**: Categories, prices, status
- **Orders**: Status, totals, customer data
- **Analytics**: Event types, user interactions
- **Customers**: Demographics, preferences

## 🛠️ Usage Examples

### Generate Charts
```bash
# Generate pie chart
python src/tools/generate-pie-chart.py

# Generate MCP chart
python src/tools/mcp-pie-chart.py

# Generate database charts
python src/tools/generate-database-pie-charts.py
```

### Database Operations
```bash
# Connect to database
docker exec -it migrationdb_postgres psql -U postgres -d migrationdb

# Run database scripts
docker exec migrationdb_postgres psql -U postgres -d migrationdb -f src/database/01-init.sql
```

### Toolbox Operations
```bash
# Test toolbox connection
./scripts/test-toolbox.ps1

# Test database connection
./scripts/test-connection.ps1
```

## 🌐 Access URLs

| **Service** | **URL** | **Description** |
|-------------|---------|-----------------|
| Database | localhost:5432 | PostgreSQL database |
| Toolbox | http://localhost:5000 | GenAI Toolbox API |
| Chart Server | http://localhost:1122 | MCP Chart Server |
| Web Interface | http://localhost:8080 | Chart viewer |
| Charts Directory | http://localhost:8080/charts/ | Direct chart access |

## 📋 Management Commands

### Database Management
```bash
# Start database
docker-compose -f config/docker-compose.yml up -d

# Stop database
docker-compose -f config/docker-compose.yml down

# View logs
docker-compose -f config/docker-compose.yml logs -f
```

### Chart Server Management
```bash
# Start chart server
docker-compose -f config/docker-compose-charts.yml up -d

# Stop chart server
docker-compose -f config/docker-compose-charts.yml down

# Rebuild chart server
docker-compose -f config/docker-compose-charts.yml up -d --build
```

### Toolbox Management
```bash
# Start toolbox
./scripts/start-toolbox.bat

# Test toolbox
./scripts/test-toolbox.ps1
```

## 🔍 Troubleshooting

### Common Issues

1. **Docker not running**
   ```bash
   # Check Docker status
   docker --version
   # Start Docker Desktop
   ```

2. **Port conflicts**
   ```bash
   # Check port usage
   netstat -an | findstr :5432
   netstat -an | findstr :5000
   netstat -an | findstr :8080
   ```

3. **Database connection issues**
   ```bash
   # Test database connection
   ./scripts/test-connection.ps1
   ```

4. **Chart server issues**
   ```bash
   # Check chart server logs
   docker-compose -f config/docker-compose-charts.yml logs
   ```

## 📚 Documentation

- **[Project Structure](docs/PROJECT_STRUCTURE.md)**: Detailed folder organization
- **[Chart Server Guide](docs/CHART_SERVER_README.md)**: Chart generation and storage
- **[Database Migration](docs/DATABASE_MIGRATION_GUIDE.md)**: Migration tools and processes

## 🤝 Contributing

1. Follow the project structure
2. Add new tools to `src/tools/`
3. Update configuration in `config/`
4. Add scripts to `scripts/`
5. Update documentation in `docs/`

## 📄 License

This project is licensed under the MIT License.

## 🎉 Success!

Your MigrationDB platform is now organized and ready for database migration and chart generation! 🚀 