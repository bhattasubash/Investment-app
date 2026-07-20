const https = require('https');

function getTransaction(txid) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ value: txid });
    const options = {
      hostname: 'api.trongrid.io',
      port: 443,
      path: '/wallet/gettransactionbyid',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.write(data);
    req.end();
  });
}

getTransaction('739eb2ba570b8b2aeb808b872c2d1d6c277039350c9ccf9efbbb9adbaafb1590')
  .then(tx => {
    console.log('Keys:', Object.keys(tx));
    console.log('Ret:', JSON.stringify(tx.ret, null, 2));
    if (tx.raw_data && tx.raw_data.contract) {
      console.log('Contract type:', tx.raw_data.contract[0].type);
      console.log('Contract parameter value:', JSON.stringify(tx.raw_data.contract[0].parameter.value, null, 2));
    } else {
      console.log('No contract raw_data:', tx);
    }
  })
  .catch(console.error);
