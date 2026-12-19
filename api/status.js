import { handle } from './_core.js';

const run = req => handle(req, process.env, 'status');
export { run as POST, run as OPTIONS, run as GET };
