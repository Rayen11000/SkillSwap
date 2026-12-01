// Throw `new HttpError(400, "message")` in a route; the error handler in index.js turns it into JSON.
export class HttpError extends Error {
  // code: optional short name the client can react to ("premium_required", "limit_reached")
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Ids from a request body must be text: an object such as { $ne: 1 } would run as a database operator.
export function requireId(value) {
  if (typeof value !== "string" || !value) throw badRequest("Invalid id.");
}

export function badRequest(message) {
  return new HttpError(400, message);
}
