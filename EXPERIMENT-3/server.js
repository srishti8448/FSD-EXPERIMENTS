const http = require('node:http');

const port = 3000;

const server = http.createServer((request, response) => {
  response.statusCode = 200;
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  response.setHeader('X-Workshop', 'FSD-Workshop-I');
  response.end('Hello World');
});

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
