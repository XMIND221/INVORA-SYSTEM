const http = require('http');
const fs = require('fs');
const path = require('path');

const logFile = path.resolve(__dirname, '../../../debug-1f7493.log');

function append(entry) {
  fs.appendFileSync(logFile, JSON.stringify(entry) + '\n');
}

function get(host, headers) {
  return new Promise((resolve) => {
    const req = http.get(
      { host, port: 8082, path: '/', headers, timeout: 4000 },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          resolve({
            status: res.statusCode,
            sdk: (body.match(/"sdkVersion"\s*:\s*"([^"]+)"/) || [])[1] || null,
            runtime: (body.match(/"runtimeVersion"\s*:\s*"([^"]+)"/) || [])[1] || null,
            snippet: body.slice(0, 180),
          });
        });
      },
    );
    req.on('error', (e) => resolve({ error: e.message }));
  });
}

(async () => {
  const headers = {
    'Expo-Platform': 'ios',
    Accept: 'application/expo+json,application/json',
    'Expo-SDK-Version': '57.0.0',
  };
  const loopback = await get('127.0.0.1', headers);
  const hotspot = await get('192.168.137.1', headers);
  append({
    sessionId: '1f7493',
    hypothesisId: 'A',
    location: 'scripts/_tmp-debug-metro.js',
    message: 'hotspot vs loopback probe',
    data: { loopback, hotspot },
    timestamp: Date.now(),
  });
  console.log(JSON.stringify({ loopback, hotspot }, null, 2));
})();
