const crypto = require('crypto');
const { HEADER_REQUEST_ID } = require('../constants');

module.exports = (req, res, next) => {
  const incoming = String((req.headers && (req.headers['x-request-id'] || req.headers[HEADER_REQUEST_ID])) || '').trim();
  const requestId = incoming && incoming.length <= 128 ? incoming : crypto.randomUUID();
  req.requestId = requestId;
  if (!res.locals) res.locals = {};
  res.locals.requestId = requestId;
  if (typeof res.setHeader === 'function') {
    res.setHeader(HEADER_REQUEST_ID, requestId);
  }
  next();
};
