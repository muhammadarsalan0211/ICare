import { MongoClient } from "mongodb";

// One shared connection per server process (survives dev hot reloads). Server-side only: the URI is a secret.
const g = globalThis;

export const mongoConfigured = () => !!process.env.MONGODB_URI;

export async function getDb() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set (add it to .env.local)");
  g.__icareMongo ??= new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 10, serverSelectionTimeoutMS: 15000 })
    .connect()
    .catch((e) => { g.__icareMongo = undefined; throw e; });
  return (await g.__icareMongo).db(process.env.MONGODB_DB || "icare");
}
