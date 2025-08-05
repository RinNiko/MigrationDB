class MigrationDBViewer {
    constructor() {
        this.currentTable = null;
        this.currentPage = 1;
        this.currentLimit = 100;
        this.maxLimit = 500;
        this.currentSort = '';
        this.currentOrder = 'ASC';
        this.tables = [];
        this.tableData = null;
        this.charts = {};
        this.dashboardData = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadTables();
    }

    bindEvents() {
        // Header buttons
        document.getElementById('refreshBtn').addEventListener('click', () => this.loadTables());
        document.getElementById('queryBtn').addEventListener('click', () => this.showQueryModal());
        document.getElementById('dashboardBtn').addEventListener('click', () => this.showDashboard());

        // Table actions
        document.getElementById('schemaBtn').addEventListener('click', () => this.toggleSchemaView());
        document.getElementById('statsBtn').addEventListener('click', () => this.showStatsModal());
        document.getElementById('exportBtn').addEventListener('click', () => this.exportTableData());

        // Search
        document.getElementById('searchInput').addEventListener('input', (e) => this.handleSearch(e.target.value));

        // Page size selector
        document.getElementById('pageSizeSelect').addEventListener('change', (e) => this.changePageSize(parseInt(e.target.value)));

        // Dashboard controls
        document.getElementById('dashboardTableSelect').addEventListener('change', (e) => this.onDashboardTableChange(e.target.value));
        document.getElementById('generateChartsBtn').addEventListener('click', () => this.generateCharts());
        document.getElementById('chartTypeSelect').addEventListener('change', () => this.updateChartPreview());
        document.getElementById('chartColumnSelect').addEventListener('change', () => this.updateChartPreview());
        document.getElementById('chartGroupSelect').addEventListener('change', () => this.updateChartPreview());

        // Query modal
        document.getElementById('closeQueryModal').addEventListener('click', () => this.hideQueryModal());
        document.getElementById('executeQuery').addEventListener('click', () => this.executeQuery());
        document.getElementById('clearQuery').addEventListener('click', () => this.clearQuery());

        // Stats modal
        document.getElementById('closeStatsModal').addEventListener('click', () => this.hideStatsModal());

        // Modal backdrop clicks
        document.getElementById('queryModal').addEventListener('click', (e) => {
            if (e.target.id === 'queryModal') this.hideQueryModal();
        });
        document.getElementById('statsModal').addEventListener('click', (e) => {
            if (e.target.id === 'statsModal') this.hideStatsModal();
        });
    }

    async loadTables() {
        try {
            const response = await fetch('/api/tables');
            if (!response.ok) throw new Error('Failed to load tables');
            
            this.tables = await response.json();
            this.renderTableList();
            this.updateDashboardTableSelect();
        } catch (error) {
            console.error('Error loading tables:', error);
            this.showError('Failed to load tables');
        }
    }

    renderTableList() {
        const tableList = document.getElementById('tableList');
        tableList.innerHTML = '';

        if (this.tables.length === 0) {
            tableList.innerHTML = '<div class="loading">No tables found</div>';
            return;
        }

        this.tables.forEach(table => {
            const tableItem = document.createElement('div');
            tableItem.className = 'table-item';
            tableItem.innerHTML = `
                <div class="table-item-header">
                    <span class="table-name">${table.table_name}</span>
                    <span class="table-stats">${table.column_count} cols</span>
                </div>
                <div class="table-stats">
                    ${table.has_primary_key ? '<i class="icon icon-key"></i> PK' : ''}
                </div>
            `;
            
            tableItem.addEventListener('click', () => this.loadTableData(table.table_name));
            tableList.appendChild(tableItem);
        });
    }

    updateDashboardTableSelect() {
        const select = document.getElementById('dashboardTableSelect');
        select.innerHTML = '<option value="">Select Table</option>';
        
        this.tables.forEach(table => {
            const option = document.createElement('option');
            option.value = table.table_name;
            option.textContent = table.table_name;
            select.appendChild(option);
        });
    }

    async loadTableData(tableName, page = 1, limit = 100, sort = '', order = 'ASC') {
        try {
            console.log(`Loading table data: ${tableName}, page: ${page}, limit: ${limit}, sort: ${sort}, order: ${order}`);
            
            this.currentTable = tableName;
            this.currentPage = page;
            this.currentLimit = limit;
            this.currentSort = sort;
            this.currentOrder = order;

            const params = new URLSearchParams({
                page: page,
                limit: limit,
                sort: sort,
                order: order
            });

            const response = await fetch(`/api/table/${tableName}?${params}`);
            if (!response.ok) throw new Error('Failed to load table data');
            
            this.tableData = await response.json();
            console.log(`Table data loaded successfully. Pagination:`, this.tableData.pagination);
            
            this.showTableView();
            this.renderTableData();
            this.updateActiveTable(tableName);
            
            // Restore pagination state
            const pagination = document.getElementById('pagination');
            if (pagination) {
                pagination.style.opacity = '1';
                pagination.style.pointerEvents = 'auto';
            }
        } catch (error) {
            console.error('Error loading table data:', error);
            this.showError('Failed to load table data');
            
            // Restore pagination state on error
            const pagination = document.getElementById('pagination');
            if (pagination) {
                pagination.style.opacity = '1';
                pagination.style.pointerEvents = 'auto';
            }
        }
    }

    showTableView() {
        document.getElementById('welcome').style.display = 'none';
        document.getElementById('tableView').style.display = 'block';
        document.getElementById('dashboardView').style.display = 'none';
        document.getElementById('tableName').textContent = this.currentTable;
    }

    showDashboard() {
        document.getElementById('welcome').style.display = 'none';
        document.getElementById('tableView').style.display = 'none';
        document.getElementById('dashboardView').style.display = 'block';
    }

    async onDashboardTableChange(tableName) {
        if (!tableName) {
            this.clearDashboard();
            return;
        }

        try {
            // Load all data for the selected table (no pagination for analytics)
            const response = await fetch(`/api/table/${tableName}?limit=1000`);
            if (!response.ok) throw new Error('Failed to load table data for dashboard');
            
            this.dashboardData = await response.json();
            this.updateChartColumnSelect();
            this.updateAnalyticsSummary();
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showError('Failed to load table data for dashboard');
        }
    }

    updateChartColumnSelect() {
        if (!this.dashboardData) return;

        const columnSelect = document.getElementById('chartColumnSelect');
        const groupSelect = document.getElementById('chartGroupSelect');
        
        columnSelect.innerHTML = '<option value="">Select Column</option>';
        groupSelect.innerHTML = '<option value="">Select Group Column</option>';

        this.dashboardData.schema.forEach(column => {
            // Add to column select
            const columnOption = document.createElement('option');
            columnOption.value = column.column_name;
            columnOption.textContent = column.column_name;
            columnSelect.appendChild(columnOption);

            // Add to group select
            const groupOption = document.createElement('option');
            groupOption.value = column.column_name;
            groupOption.textContent = column.column_name;
            groupSelect.appendChild(groupOption);
        });
    }

    updateAnalyticsSummary() {
        if (!this.dashboardData) return;

        const totalRecords = this.dashboardData.data.length;
        const uniqueValues = this.calculateUniqueValues();
        const dataTypes = this.dashboardData.schema.length;
        const nullValues = this.calculateNullValues();

        document.getElementById('totalRecords').textContent = totalRecords.toLocaleString();
        document.getElementById('uniqueValues').textContent = uniqueValues.toLocaleString();
        document.getElementById('dataTypes').textContent = dataTypes;
        document.getElementById('nullValues').textContent = nullValues.toLocaleString();
    }

    calculateUniqueValues() {
        if (!this.dashboardData) return 0;
        
        const allValues = new Set();
        this.dashboardData.data.forEach(row => {
            Object.values(row).forEach(value => {
                if (value !== null && value !== undefined) {
                    allValues.add(String(value));
                }
            });
        });
        
        return allValues.size;
    }

    calculateNullValues() {
        if (!this.dashboardData) return 0;
        
        let nullCount = 0;
        this.dashboardData.data.forEach(row => {
            Object.values(row).forEach(value => {
                if (value === null || value === undefined) {
                    nullCount++;
                }
            });
        });
        
        return nullCount;
    }

    clearDashboard() {
        this.dashboardData = null;
        this.clearCharts();
        this.updateChartColumnSelect();
        this.updateAnalyticsSummary();
    }

    clearCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }

    async generateCharts() {
        console.log('Generating charts...');
        
        if (!this.dashboardData) {
            this.showError('Please select a table first');
            return;
        }

        const chartType = document.getElementById('chartTypeSelect').value;
        const dataColumn = document.getElementById('chartColumnSelect').value;
        const groupColumn = document.getElementById('chartGroupSelect').value;

        console.log('Chart configuration:', { chartType, dataColumn, groupColumn });

        if (!dataColumn) {
            this.showError('Please select a data column');
            return;
        }

        this.clearCharts();
        
        try {
            // Generate different types of charts
            this.generateDistributionChart(dataColumn, groupColumn);
            this.generateTrendChart(dataColumn);
            this.generateCorrelationChart(dataColumn, groupColumn);
            this.generateSummaryChart(dataColumn);
            console.log('Charts generated successfully');
        } catch (error) {
            console.error('Error generating charts:', error);
            this.showError('Error generating charts: ' + error.message);
        }
    }

    generateDistributionChart(dataColumn, groupColumn) {
        const ctx = document.getElementById('chart1');
        if (!ctx) return;

        const data = this.prepareChartData(dataColumn, groupColumn);
        
        this.charts.chart1 = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.values,
                    backgroundColor: this.generateColors(data.labels.length),
                    borderWidth: 2,
                    borderColor: '#2d2d2d'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            font: {
                                size: 12
                            }
                        }
                    },
                    title: {
                        display: true,
                        text: 'Data Distribution',
                        color: '#ffffff',
                        font: {
                            size: 16
                        }
                    }
                }
            }
        });
    }

    generateTrendChart(dataColumn) {
        const ctx = document.getElementById('chart2');
        if (!ctx) return;

        const data = this.prepareTrendData(dataColumn);
        
        this.charts.chart2 = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: dataColumn,
                    data: data.values,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff'
                        }
                    },
                    title: {
                        display: true,
                        text: 'Trend Analysis',
                        color: '#ffffff',
                        font: {
                            size: 16
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#ffffff'
                        },
                        grid: {
                            color: '#404040'
                        }
                    },
                    y: {
                        ticks: {
                            color: '#ffffff'
                        },
                        grid: {
                            color: '#404040'
                        }
                    }
                }
            }
        });
    }

    generateCorrelationChart(dataColumn, groupColumn) {
        const ctx = document.getElementById('chart3');
        if (!ctx) return;

        const data = this.prepareCorrelationData(dataColumn, groupColumn);
        
        this.charts.chart3 = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: dataColumn,
                    data: data.values,
                    backgroundColor: this.generateColors(data.labels.length),
                    borderWidth: 1,
                    borderColor: '#2d2d2d'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff'
                        }
                    },
                    title: {
                        display: true,
                        text: 'Correlation Analysis',
                        color: '#ffffff',
                        font: {
                            size: 16
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#ffffff'
                        },
                        grid: {
                            color: '#404040'
                        }
                    },
                    y: {
                        ticks: {
                            color: '#ffffff'
                        },
                        grid: {
                            color: '#404040'
                        }
                    }
                }
            }
        });
    }

    generateSummaryChart(dataColumn) {
        const ctx = document.getElementById('chart4');
        if (!ctx) return;

        const data = this.prepareSummaryData(dataColumn);
        
        this.charts.chart4 = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.values,
                    backgroundColor: this.generateColors(data.labels.length),
                    borderWidth: 2,
                    borderColor: '#2d2d2d'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            font: {
                                size: 12
                            }
                        }
                    },
                    title: {
                        display: true,
                        text: 'Summary Statistics',
                        color: '#ffffff',
                        font: {
                            size: 16
                        }
                    }
                }
            }
        });
    }

    prepareChartData(dataColumn, groupColumn) {
        const data = {};
        
        this.dashboardData.data.forEach(row => {
            const value = row[dataColumn];
            const group = groupColumn ? row[groupColumn] : 'All';
            
            if (value !== null && value !== undefined) {
                const key = groupColumn ? `${group}: ${value}` : String(value);
                data[key] = (data[key] || 0) + 1;
            }
        });

        return {
            labels: Object.keys(data),
            values: Object.values(data)
        };
    }

    prepareTrendData(dataColumn) {
        const values = this.dashboardData.data
            .map(row => row[dataColumn])
            .filter(value => value !== null && value !== undefined)
            .slice(0, 50); // Limit to first 50 values for trend

        return {
            labels: values.map((_, index) => `Item ${index + 1}`),
            values: values
        };
    }

    prepareCorrelationData(dataColumn, groupColumn) {
        const data = {};
        
        this.dashboardData.data.forEach(row => {
            const value = row[dataColumn];
            const group = groupColumn ? row[groupColumn] : 'All';
            
            if (value !== null && value !== undefined) {
                if (!data[group]) data[group] = [];
                data[group].push(value);
            }
        });

        // Calculate averages for each group
        const result = {};
        Object.keys(data).forEach(group => {
            const values = data[group];
            const avg = values.reduce((sum, val) => sum + (isNaN(val) ? 0 : Number(val)), 0) / values.length;
            result[group] = avg;
        });

        return {
            labels: Object.keys(result),
            values: Object.values(result)
        };
    }

    prepareSummaryData(dataColumn) {
        const values = this.dashboardData.data
            .map(row => row[dataColumn])
            .filter(value => value !== null && value !== undefined);

        const numericValues = values.filter(val => !isNaN(Number(val)));
        
        if (numericValues.length === 0) {
            return {
                labels: ['No numeric data'],
                values: [1]
            };
        }

        const sorted = numericValues.sort((a, b) => Number(a) - Number(b));
        const min = sorted[0];
        const max = sorted[sorted.length - 1];
        const avg = sorted.reduce((sum, val) => sum + Number(val), 0) / sorted.length;
        const median = sorted[Math.floor(sorted.length / 2)];

        return {
            labels: ['Min', 'Max', 'Average', 'Median'],
            values: [min, max, avg, median]
        };
    }

    generateColors(count) {
        const colors = [
            '#667eea', '#764ba2', '#f093fb', '#f5576c',
            '#4facfe', '#00f2fe', '#43e97b', '#38f9d7',
            '#fa709a', '#fee140', '#a8edea', '#fed6e3',
            '#ffecd2', '#fcb69f', '#ff9a9e', '#fecfef'
        ];

        const result = [];
        for (let i = 0; i < count; i++) {
            result.push(colors[i % colors.length]);
        }
        return result;
    }

    updateChartPreview() {
        // This could be used to show a preview of the chart configuration
        // For now, we'll just enable/disable the generate button
        const dataColumn = document.getElementById('chartColumnSelect').value;
        const generateBtn = document.getElementById('generateChartsBtn');
        generateBtn.disabled = !dataColumn;
    }

    exportChart(chartId) {
        const chart = this.charts[chartId];
        if (!chart) return;

        const canvas = chart.canvas;
        const link = document.createElement('a');
        link.download = `${chartId}_chart.png`;
        link.href = canvas.toDataURL();
        link.click();
    }

    renderTableData() {
        if (!this.tableData) return;

        this.renderSchema();
        this.renderDataTable();
        this.renderPagination();
        this.updatePaginationInfo();
        this.updatePageSizeSelector();
    }

    renderSchema() {
        const schemaTable = document.getElementById('schemaTable');
        schemaTable.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Column</th>
                        <th>Type</th>
                        <th>Nullable</th>
                        <th>Default</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.tableData.schema.map(col => `
                        <tr>
                            <td>${col.column_name}</td>
                            <td>${col.data_type}</td>
                            <td>${col.is_nullable === 'YES' ? 'Yes' : 'No'}</td>
                            <td>${col.column_default || '-'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    renderDataTable() {
        const tableHeader = document.getElementById('tableHeader');
        const tableBody = document.getElementById('tableBody');

        // Render header
        tableHeader.innerHTML = `
            <tr>
                ${this.tableData.schema.map(col => `
                    <th onclick="app.sortTable('${col.column_name}')" style="cursor: pointer;">
                        ${col.column_name}
                        <i class="icon icon-sort"></i>
                    </th>
                `).join('')}
            </tr>
        `;

        // Render data
        tableBody.innerHTML = this.tableData.data.map(row => `
            <tr>
                ${this.tableData.schema.map(col => `
                    <td>${this.formatCellValue(row[col.column_name])}</td>
                `).join('')}
            </tr>
        `).join('');
    }

    formatCellValue(value) {
        if (value === null || value === undefined) {
            return '<span style="color: #808080;">NULL</span>';
        }
        
        if (typeof value === 'object') {
            return `<div class="json-value" title="${JSON.stringify(value)}">${JSON.stringify(value)}</div>`;
        }
        
        if (typeof value === 'boolean') {
            return `<span class="status-indicator ${value ? 'status-active' : 'status-inactive'}"></span>${value ? 'Yes' : 'No'}`;
        }
        
        // Handle UUID strings (they are typically 36 characters long with dashes)
        if (typeof value === 'string' && value.length === 36 && value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
            return `<div class="uuid-value" title="${value}">${value}</div>`;
        }
        
        if (typeof value === 'string' && value.length > 100) {
            return `<div title="${value}">${value.substring(0, 100)}...</div>`;
        }
        
        return String(value);
    }

    renderPagination() {
        const pagination = document.getElementById('pagination');
        
        if (!this.validatePaginationData()) {
            pagination.innerHTML = '';
            return;
        }
        
        const { page, pages, total } = this.tableData.pagination;
        
        if (pages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let paginationHTML = '';
        
        // Previous button
        paginationHTML += `
            <button class="pagination-btn" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>
                <i class="icon icon-arrow-left"></i>
            </button>
        `;

        // Page numbers
        const startPage = Math.max(1, page - 2);
        const endPage = Math.min(pages, page + 2);

        if (startPage > 1) {
            paginationHTML += `<button class="pagination-btn" data-page="1">1</button>`;
            if (startPage > 2) {
                paginationHTML += `<span class="pagination-ellipsis">...</span>`;
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `
                <button class="pagination-btn ${i === page ? 'active' : ''}" data-page="${i}">${i}</button>
            `;
        }

        if (endPage < pages) {
            if (endPage < pages - 1) {
                paginationHTML += `<span class="pagination-ellipsis">...</span>`;
            }
            paginationHTML += `<button class="pagination-btn" data-page="${pages}">${pages}</button>`;
        }

        // Next button
        paginationHTML += `
            <button class="pagination-btn" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>
                <i class="icon icon-arrow-right"></i>
            </button>
        `;

        pagination.innerHTML = paginationHTML;
        
        // Add event listeners to pagination buttons
        this.bindPaginationEvents();
    }

    bindPaginationEvents() {
        const paginationButtons = document.querySelectorAll('.pagination-btn:not([disabled])');
        paginationButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const page = parseInt(button.getAttribute('data-page'));
                if (page && page > 0) {
                    this.changePage(page);
                }
            });
        });
    }

    validatePaginationData() {
        if (!this.tableData || !this.tableData.pagination) {
            console.error('Invalid pagination data:', this.tableData);
            return false;
        }
        
        const { page, pages, total } = this.tableData.pagination;
        if (page < 1 || pages < 1 || total < 0) {
            console.error('Invalid pagination values:', { page, pages, total });
            return false;
        }
        
        return true;
    }

    updatePaginationInfo() {
        const { page, limit, total } = this.tableData.pagination;
        const start = (page - 1) * limit + 1;
        const end = Math.min(page * limit, total);
        
        document.getElementById('paginationInfo').textContent = 
            `Showing ${start}-${end} of ${total} records`;
    }

    updatePageSizeSelector() {
        const pageSizeSelect = document.getElementById('pageSizeSelect');
        if (pageSizeSelect) {
            pageSizeSelect.value = this.currentLimit;
        }
    }

    updateActiveTable(tableName) {
        document.querySelectorAll('.table-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeItem = Array.from(document.querySelectorAll('.table-item'))
            .find(item => item.querySelector('.table-name').textContent === tableName);
        
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }

    changePage(page) {
        if (this.currentTable && page > 0) {
            console.log(`Changing to page ${page} for table ${this.currentTable}`);
            
            // Add loading state to pagination
            const pagination = document.getElementById('pagination');
            if (pagination) {
                pagination.style.opacity = '0.6';
                pagination.style.pointerEvents = 'none';
            }
            
            this.loadTableData(this.currentTable, page, this.currentLimit, this.currentSort, this.currentOrder);
        } else {
            console.warn('Invalid page change attempt:', { page, currentTable: this.currentTable });
        }
    }

    changePageSize(newLimit) {
        if (this.currentTable) {
            this.currentLimit = Math.min(newLimit, this.maxLimit);
            this.loadTableData(this.currentTable, 1, this.currentLimit, this.currentSort, this.currentOrder);
        }
    }

    sortTable(columnName) {
        let newOrder = 'ASC';
        if (this.currentSort === columnName && this.currentOrder === 'ASC') {
            newOrder = 'DESC';
        }
        
        this.loadTableData(this.currentTable, 1, this.currentLimit, columnName, newOrder);
    }

    toggleSchemaView() {
        const schemaView = document.getElementById('schemaView');
        const isVisible = schemaView.style.display !== 'none';
        schemaView.style.display = isVisible ? 'none' : 'block';
    }

    async showStatsModal() {
        try {
            const response = await fetch(`/api/table/${this.currentTable}/stats`);
            if (!response.ok) throw new Error('Failed to load table statistics');
            
            const stats = await response.json();
            this.renderStats(stats);
            this.showStatsModal();
        } catch (error) {
            console.error('Error loading table statistics:', error);
            this.showError('Failed to load table statistics');
        }
    }

    renderStats(stats) {
        const statsContent = document.getElementById('statsContent');
        
        if (stats.length === 0) {
            statsContent.innerHTML = '<p>No statistics available for this table.</p>';
            return;
        }

        let statsHTML = '<div class="stats-grid">';
        stats.forEach(stat => {
            statsHTML += `
                <div class="stat-item">
                    <h4>${stat.attname}</h4>
                    <p><strong>Distinct Values:</strong> ${stat.n_distinct}</p>
                    <p><strong>Correlation:</strong> ${stat.correlation || 'N/A'}</p>
                    ${stat.most_common_vals ? `<p><strong>Most Common:</strong> ${stat.most_common_vals}</p>` : ''}
                </div>
            `;
        });
        statsHTML += '</div>';
        
        statsContent.innerHTML = statsHTML;
    }

    showQueryModal() {
        document.getElementById('queryModal').classList.add('show');
        document.getElementById('queryInput').focus();
    }

    hideQueryModal() {
        document.getElementById('queryModal').classList.remove('show');
        document.getElementById('queryResults').innerHTML = '';
    }

    showStatsModal() {
        document.getElementById('statsModal').classList.add('show');
    }

    hideStatsModal() {
        document.getElementById('statsModal').classList.remove('show');
    }

    async executeQuery() {
        const query = document.getElementById('queryInput').value.trim();
        if (!query) {
            this.showError('Please enter a query');
            return;
        }

        try {
            const response = await fetch(`/api/query?sql=${encodeURIComponent(query)}`);
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to execute query');
            }
            
            const result = await response.json();
            this.renderQueryResults(result);
        } catch (error) {
            console.error('Error executing query:', error);
            this.showQueryError(error.message);
        }
    }

    renderQueryResults(result) {
        const queryResults = document.getElementById('queryResults');
        
        if (result.rows.length === 0) {
            queryResults.innerHTML = '<p>No results found.</p>';
            return;
        }

        let resultsHTML = `
            <h4>Results (${result.rowCount} rows)</h4>
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            ${result.fields.map(field => `<th>${field.name}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${result.rows.map(row => `
                            <tr>
                                ${result.fields.map(field => `
                                    <td>${this.formatCellValue(row[field.name])}</td>
                                `).join('')}
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        
        queryResults.innerHTML = resultsHTML;
    }

    clearQuery() {
        document.getElementById('queryInput').value = '';
        document.getElementById('queryResults').innerHTML = '';
    }

    handleSearch(searchTerm) {
        if (!this.tableData || !searchTerm) return;

        const filteredData = this.tableData.data.filter(row => {
            return Object.values(row).some(value => 
                String(value).toLowerCase().includes(searchTerm.toLowerCase())
            );
        });

        this.renderFilteredData(filteredData);
    }

    renderFilteredData(filteredData) {
        const tableBody = document.getElementById('tableBody');
        
        tableBody.innerHTML = filteredData.map(row => `
            <tr>
                ${this.tableData.schema.map(col => `
                    <td>${this.formatCellValue(row[col.column_name])}</td>
                `).join('')}
            </tr>
        `).join('');
    }

    exportTableData() {
        if (!this.tableData) return;

        const csvContent = this.convertToCSV(this.tableData.data, this.tableData.schema);
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.currentTable}_export.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    }

    convertToCSV(data, schema) {
        const headers = schema.map(col => col.column_name);
        const csvRows = [headers.join(',')];
        
        data.forEach(row => {
            const values = headers.map(header => {
                const value = row[header];
                if (value === null || value === undefined) return '';
                return `"${String(value).replace(/"/g, '""')}"`;
            });
            csvRows.push(values.join(','));
        });
        
        return csvRows.join('\n');
    }

    showError(message) {
        // Simple error display - could be enhanced with a toast notification system
        alert(message);
    }

    showQueryError(message) {
        const queryResults = document.getElementById('queryResults');
        queryResults.innerHTML = `<div style="color: #ff4444; padding: 1rem; background: #2a1a1a; border-radius: 8px;">${message}</div>`;
    }
}

// Test Chart.js availability
console.log('Chart.js available:', typeof Chart !== 'undefined');
if (typeof Chart === 'undefined') {
    console.error('Chart.js not loaded!');
    document.addEventListener('DOMContentLoaded', () => {
        const dashboardView = document.getElementById('dashboardView');
        if (dashboardView) {
            dashboardView.innerHTML += '<div style="color: red; padding: 20px; background: #2a1a1a; border-radius: 8px; margin: 20px;"><h3>⚠️ Chart.js Error</h3><p>Chart.js library failed to load. Please check your internet connection and refresh the page.</p></div>';
        }
    });
}

// Initialize the application
const app = new MigrationDBViewer(); 