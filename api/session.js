const { sendJson, requireUser, handleError } = require('../lib/server');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed.' });
  try {
    const { profile } = await requireUser(req);
    sendJson(res, 200, { user: profile });
  } catch (error) {
    handleError(res, error);
  }
};
