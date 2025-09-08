import fs from 'fs';
import path from 'path';

const logFile = path.join('logs', 'requests.log');

export function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const log = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: Date.now() - start
    };
    fs.appendFileSync(logFile, JSON.stringify(log) + '\n');
  });
  next();
}