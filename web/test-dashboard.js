const puppeteer = require('puppeteer');

async function testDashboard() {
    console.log('Starting dashboard test...');
    
    const browser = await puppeteer.launch({ 
        headless: false,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
        const page = await browser.newPage();
        
        // Navigate to the application
        console.log('Navigating to http://localhost:3000...');
        await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
        
        // Wait for the page to load
        await page.waitForSelector('#dashboardBtn', { timeout: 10000 });
        console.log('✅ Dashboard button found');
        
        // Click the dashboard button
        console.log('Clicking dashboard button...');
        await page.click('#dashboardBtn');
        
        // Wait for dashboard view to appear
        await page.waitForSelector('#dashboardView', { timeout: 10000 });
        console.log('✅ Dashboard view loaded');
        
        // Check if Chart.js is loaded
        const chartJsLoaded = await page.evaluate(() => {
            return typeof Chart !== 'undefined';
        });
        
        if (chartJsLoaded) {
            console.log('✅ Chart.js library loaded successfully');
        } else {
            console.log('❌ Chart.js library failed to load');
        }
        
        // Check if dashboard controls are present
        const dashboardTableSelect = await page.$('#dashboardTableSelect');
        const generateChartsBtn = await page.$('#generateChartsBtn');
        
        if (dashboardTableSelect && generateChartsBtn) {
            console.log('✅ Dashboard controls found');
        } else {
            console.log('❌ Dashboard controls missing');
        }
        
        // Take a screenshot
        await page.screenshot({ path: 'dashboard-test.png', fullPage: true });
        console.log('📸 Screenshot saved as dashboard-test.png');
        
        // Test selecting a table
        console.log('Testing table selection...');
        await page.select('#dashboardTableSelect', 'customers');
        
        // Wait for data to load
        await page.waitForTimeout(2000);
        
        // Check if chart containers are present
        const chart1 = await page.$('#chart1');
        const chart2 = await page.$('#chart2');
        const chart3 = await page.$('#chart3');
        const chart4 = await page.$('#chart4');
        
        if (chart1 && chart2 && chart3 && chart4) {
            console.log('✅ Chart containers found');
        } else {
            console.log('❌ Chart containers missing');
        }
        
        console.log('🎉 Dashboard test completed successfully!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    } finally {
        await browser.close();
    }
}

// Run the test
testDashboard().catch(console.error); 