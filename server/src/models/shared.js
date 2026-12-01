// Shared schema options: documents use our string ids ("u1", "r3"...) as _id,
// and are sent to the client as { id, ...fields } — the same shape as client/src/data.js.
export const schemaOptions = {
  versionKey: false,
  toJSON: {
    transform(doc, ret) {
      const { _id, ...rest } = ret;
      return { id: _id, ...rest };
    },
  },
};

export function createId(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function idField(prefix) {
  return { type: String, default: () => createId(prefix) };
}
