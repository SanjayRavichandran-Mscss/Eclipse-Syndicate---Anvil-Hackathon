import { createServer } from './server/server';

const employeeId = process.argv[2] || 'EMP001';
const employeeName = process.argv[3] || 'Employee';
const port = parseInt(process.argv[4]) || 3001;
const role = process.argv[5] || 'employee';

createServer(employeeId, employeeName, port, role);