const fs = require('fs');
const path = 'C:/Users/SUBASH/.gemini/antigravity/brain/98ae9d80-dc81-4cca-b88b-22e62eb6f703/scratch/reproduce_events.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

console.log("=== EXCEPTIONS ===");
const exceptions = data.filter(e => e.method === "Runtime.exceptionThrown");
console.log(JSON.stringify(exceptions, null, 2));

console.log("=== API REQUESTS ===");
const requests = data.filter(e => e.method === "Network.requestWillBeSent" && e.params.request.url.includes('/api/'));
requests.forEach(r => {
  console.log(`[${r.params.request.method}] ${r.params.request.url}`);
});

console.log("=== ALL CONSOLE LOGS ===");
const consoleLogs = data.filter(e => e.method === "Runtime.consoleAPICalled");
consoleLogs.forEach(c => {
  const text = c.params.args.map(a => a.value || a.description || JSON.stringify(a)).join(' ');
  console.log(`[${c.params.type}] ${text}`);
});
