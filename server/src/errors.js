// Throw `new HttpError(400, "message")` in a route; the error handler in index.js turns it into JSON.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Ids from a request body must be text: an object such as { $ne: 1 } would run as a database operator.
export function requireId(value) {
  if (typeof value !== "string" || !value) throw badRequest("Invalid id.");
}

export function badRequest(message) {
  return new HttpError(400, message);
}
