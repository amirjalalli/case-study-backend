function ok<T>(res: any, data: T, meta: Record<string, unknown> = {}) {
  return res.json({ success: true, data, meta });
}

function fail(
  res: any,
  status: number,
  code: string,
  message: string,
  details: unknown = null
) {
  return res.status(status).json({
    success: false,
    error: { code, message, details }
  });
}

exports.ok = ok;
exports.fail = fail;
