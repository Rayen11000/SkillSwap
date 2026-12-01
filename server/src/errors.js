// Throw `new HttpError(400, "message")` in a route; the error handler in index.js turns it into JSON.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function badRequest(message) {
  return new HttpError(400, message);
}
