import dns from "node:dns";
import mongoose from "mongoose";

// Used only when Node's own DNS lookup of a mongodb+srv:// address is refused (seen on Windows, where Node
// can end up with 127.0.0.1 as its only DNS server even though the system's DNS works).
const FALLBACK_DNS = ["1.1.1.1", "8.8.8.8"];

async function connect(uri) {
  // DB_NAME picks another database on the same cluster (e.g. skillswap_dev) without editing the connection string.
  const options = { serverSelectionTimeoutMS: 10000, dbName: process.env.DB_NAME || undefined };
  try {
    await mongoose.connect(uri, options);
  } catch (error) {
    if (error.code !== "ECONNREFUSED" || !/^query(Srv|Txt)$/.test(error.syscall)) throw error;
    console.warn("  DNS lookup refused, retrying with public DNS servers…");
    dns.setServers(FALLBACK_DNS);
    await mongoose.disconnect();
    await mongoose.connect(uri, options);
  }
}

// Connects to MongoDB using MONGODB_URI from server/.env. Exits with a clear message if it's missing.
export async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes("PASTE_YOUR_MONGODB_URL_HERE")) {
    console.error("\n✖ MONGODB_URI is not set. Paste your MongoDB connection string into server/.env (see docs/backend.md).\n");
    process.exit(1);
  }
  try {
    await connect(uri);
    console.log(`✔ Connected to MongoDB (database "${mongoose.connection.name}")`);
  } catch (error) {
    console.error("\n✖ Could not connect to MongoDB:", error.message);
    console.error("  Check the username/password in MONGODB_URI and that your IP is allowed under Atlas → Network Access.\n");
    process.exit(1);
  }
}
