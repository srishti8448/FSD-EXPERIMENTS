const http = require('node:http');

const port = 3000;
const students = [{ id: 1, name: 'Aarav', age: 20 }];
let nextId = 2;

class InvalidRequestError extends Error {}

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
  });
  response.end(JSON.stringify(data));
}

async function readJsonBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new InvalidRequestError('Request body must be valid JSON.');
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new InvalidRequestError('Request body must be a JSON object.');
  }

  return body;
}

function validateStudent(body) {
  if (
    typeof body.name !== 'string' ||
    body.name.trim().length === 0 ||
    !Number.isInteger(body.age) ||
    body.age < 1
  ) {
    throw new InvalidRequestError('Student name and positive integer age are required.');
  }

  return { name: body.name.trim(), age: body.age };
}

const server = http.createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');

  try {
    if (request.method === 'GET' && pathname === '/students') {
      sendJson(response, 200, students);
      return;
    }

    if (request.method === 'POST' && pathname === '/students') {
      const studentDetails = validateStudent(await readJsonBody(request));
      const student = { id: nextId++, ...studentDetails };
      students.push(student);
      sendJson(response, 201, student);
      return;
    }

    const studentPath = pathname.match(/^\/students\/(\d+)$/);

    if (request.method === 'PUT' && studentPath) {
      const id = Number(studentPath[1]);
      const student = students.find((record) => record.id === id);

      if (!student) {
        sendJson(response, 404, { message: 'Student not found.' });
        return;
      }

      const studentDetails = validateStudent(await readJsonBody(request));
      Object.assign(student, studentDetails);
      sendJson(response, 200, student);
      return;
    }

    if (request.method === 'DELETE' && studentPath) {
      const id = Number(studentPath[1]);
      const studentIndex = students.findIndex((record) => record.id === id);

      if (studentIndex === -1) {
        sendJson(response, 404, { message: 'Student not found.' });
        return;
      }

      students.splice(studentIndex, 1);
      sendJson(response, 200, { message: 'Student deleted' });
      return;
    }

    sendJson(response, 404, { message: 'Route not found.' });
  } catch (error) {
    if (error instanceof InvalidRequestError) {
      sendJson(response, 400, { message: error.message });
      return;
    }

    console.error('Request failed:', error);
    sendJson(response, 500, { message: 'Internal server error.' });
  }
});

server.listen(port, () => {
  console.log(`Student server running at http://localhost:${port}`);
});
