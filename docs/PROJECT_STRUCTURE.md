# MigrationDB Project Structure

## 📁 Project Organization

```
MigrationDB/
├── 📁 src/                          # Source code
│   ├── 📁 charts/                   # Chart generation and storage
│   │   ├── index.html              # Chart web interface
│   │   └── *.html                  # Generated chart files
│   ├── 📁 database/                 # Database scripts and schemas
│   │   ├── 01-init.sql            # Database initialization
│   │   ├── 02-complex-schema.sql  # Complex schema setup
│   │   ├── 03-sample-data.sql     # Sample data population
│   │   └── 04-advanced-functions.sql # Advanced database functions
│   └── 📁 tools/                   # Python tools and utilities
│       ├── test-local-chart.py     # Local chart testing
│       ├── generate-pie-chart.py   # Pie chart generation
│       ├── mcp-pie-chart.py        # MCP chart generation
│       └── generate-database-pie-charts.py # Database chart generation
├── 📁 config/                       # Configuration files
│   ├── docker-compose.yml          # Main database Docker setup
│   ├── docker-compose-charts.yml   # Chart server Docker setup
│   ├── tools.yaml                  # GenAI Toolbox configuration
│   ├── chart-web.conf              # Nginx configuration
│   ├── mcp-chart-config.json      # MCP chart configuration
│   └── Dockerfile.chart           # Chart server Dockerfile
├── 📁 scripts/                     # Batch and PowerShell scripts
│   ├── db-manager.bat             # Database management
│   ├── start-toolbox.bat          # Toolbox startup
│   ├── start-chart-server.bat     # Chart server startup
│   ├── test-connection.ps1        # Connection testing
│   └── test-toolbox.ps1           # Toolbox testing
├── 📁 docs/                        # Documentation
│   ├── README.md                  # Main project documentation
│   ├── CHART_SERVER_README.md     # Chart server documentation
│   └── PROJECT_STRUCTURE.md       # This file
├── 📁 tests/                       # Test files (empty for now)
├── 📁 .cursor/                     # Cursor IDE configuration
├── toolbox.exe                     # GenAI Toolbox executable
└── .gitignore                     # Git ignore rules
```

## 🎯 Purpose of Each Directory

### 📁 `src/` - Source Code
- **`charts/`**: All chart-related files, generated charts, and web interface
- **`database/`**: Database initialization scripts, schemas, and sample data
- **`tools/`**: Python utilities for chart generation, testing, and database operations

### 📁 `config/` - Configuration Files
- **Docker Compose files**: Database and chart server configurations
- **Toolbox configuration**: GenAI Toolbox setup and tools
- **Chart server config**: MCP server and nginx configurations
- **Dockerfiles**: Custom Docker images

### 📁 `scripts/` - Automation Scripts
- **Batch files**: Windows startup and management scripts
- **PowerShell scripts**: Testing and connection verification scripts

### 📁 `docs/` - Documentation
- **README files**: Project documentation and guides
- **Structure docs**: This file and other organizational docs

### 📁 `tests/` - Testing
- **Test files**: Unit tests and integration tests (to be added)

## 🔧 Key Features

### ✅ **Organized Structure**
- Clear separation of concerns
- Logical grouping of related files
- Easy to navigate and maintain

### ✅ **Modular Design**
- Source code separated from configuration
- Scripts organized by type
- Documentation centralized

### ✅ **Scalable Layout**
- Easy to add new features
- Clear places for new files
- Maintainable structure

## 🚀 Quick Access

### **Database Operations**
```bash
# Start database
docker-compose -f config/docker-compose.yml up -d

# Run database scripts
docker exec migrationdb_postgres psql -U postgres -d migrationdb -f src/database/01-init.sql
```

### **Chart Server Operations**
```bash
# Start chart server
docker-compose -f config/docker-compose-charts.yml up -d

# Access charts
http://localhost:8080
```

### **Toolbox Operations**
```bash
# Start toolbox
./scripts/start-toolbox.bat

# Test toolbox
./scripts/test-toolbox.ps1
```

### **Chart Generation**
```bash
# Generate charts
python src/tools/generate-pie-chart.py
python src/tools/mcp-pie-chart.py
```

## 📋 File Locations After Reorganization

| **File Type** | **Old Location** | **New Location** |
|---------------|------------------|------------------|
| Charts | `./charts/` | `./src/charts/` |
| Database Scripts | `./init-scripts/` | `./src/database/` |
| Python Tools | `./*.py` | `./src/tools/` |
| Config Files | `./*.yml, *.json, *.conf` | `./config/` |
| Scripts | `./*.bat, *.ps1` | `./scripts/` |
| Documentation | `./*.md` | `./docs/` |

## 🎉 Benefits

1. **Clear Organization**: Easy to find files by purpose
2. **Maintainable**: Logical grouping makes updates easier
3. **Scalable**: Easy to add new features in appropriate locations
4. **Professional**: Industry-standard project structure
5. **Documented**: Clear documentation of structure and purpose 