// simple-test.js
import http from 'http';

function testServerConnection() {
    return new Promise((resolve) => {
        const req = http.request({
            hostname: 'localhost',
            port: 5000,
            path: '/api/health',
            method: 'GET',
            timeout: 5000
        }, (res) => {
            console.log('✅ Server is responding!');
            console.log('Status Code:', res.statusCode);
            resolve(true);
        });

        req.on('error', (err) => {
            console.log('❌ Cannot connect to server:', err.message);
            resolve(false);
        });

        req.on('timeout', () => {
            console.log('❌ Connection timeout - server may not be running');
            req.destroy();
            resolve(false);
        });

        req.end();
    });
}

testServerConnection();
