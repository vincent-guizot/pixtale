const crypto = require('crypto');
const { DEFAULT_PAGE, DEFAULT_LIMIT, MAX_LIMIT, ERROR_CODES } = require('../constants');

function getRequestId(res) {
  if (res && res.locals && res.locals.requestId) return res.locals.requestId;
  if (res && res.req && res.req.requestId) return res.req.requestId;
  return crypto.randomUUID();
}

function statusToCode(statusCode) {
  switch (statusCode) {
    case 400:
      return ERROR_CODES.BAD_REQUEST;
    case 401:
      return ERROR_CODES.UNAUTHORIZED;
    case 403:
      return ERROR_CODES.FORBIDDEN;
    case 404:
      return ERROR_CODES.NOT_FOUND;
    case 409:
      return ERROR_CODES.CONFLICT;
    case 422:
      return ERROR_CODES.VALIDATION_ERROR;
    default:
      return ERROR_CODES.INTERNAL_ERROR;
  }
}

function buildPagination(page = DEFAULT_PAGE, limit = DEFAULT_LIMIT, total = 0) {
  const safeLimit = Math.min(Math.max(Number(limit) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  const safePage = Math.max(Number(page) || DEFAULT_PAGE, 1);
  const safeTotal = Math.max(Number(total) || 0, 0);
  const totalPages = safeTotal > 0 ? Math.ceil(safeTotal / safeLimit) : 0;
  return {
    page: safePage,
    limit: safeLimit,
    total: safeTotal,
    totalPages,
    hasNextPage: totalPages > 0 && safePage < totalPages,
    hasPrevPage: safePage > 1,
  };
}

/**
 * Helper class untuk menyeragamkan format response kanonik 6-key:
 * { success, message, data, meta, error, requestId }
 */
class ApiResponse {
  static success(res, { message = 'Operation successful', data = null, meta = null, statusCode = 200 } = {}) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      meta,
      error: null,
      requestId: getRequestId(res),
    });
  }

  static error(res, { message = 'Something went wrong', details = null, code = null, statusCode = 500 } = {}) {
    const errorObj = {
      code: code || statusToCode(statusCode),
      message,
      ...(details !== null && details !== undefined ? { details } : {}),
    };
    return res.status(statusCode).json({
      success: false,
      message,
      data: null,
      meta: null,
      error: errorObj,
      requestId: getRequestId(res),
    });
  }
}

ApiResponse.buildPagination = buildPagination;

module.exports = ApiResponse;
