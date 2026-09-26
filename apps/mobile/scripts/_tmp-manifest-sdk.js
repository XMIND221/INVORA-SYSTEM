const http = require('http');

function get(port) {
  return new Promise((resolve) => {
    const req = http.get(
      {
        host: '127.0.0.1',
        port,
        path: '/',
        headers: {
          'Expo-Platform': 'ios',
          Accept: 'application/expo+json,application/json',
          'Expo-SDK-Version': '57.0.0',
        },
        timeout: 5000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          const sdk = body.match(/"sdkVersion"\s*:\s*"([^"]+)"/g);
          resolve({ port, status: res.statusCode, sdk, snippet: body.slice(0, 400) });
        });
      },
    );
    req.on('error', (e) => resolve({ port, error: e.message }));
  });
}

Promise.all([get(8081), get(8082), get(8083)]).then((rows) => {
  console.log(JSON.stringify(rows, null, 2));
});
