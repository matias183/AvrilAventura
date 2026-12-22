import { MongoClient } from "mongodb";

let client;
let clientPromise;
const databaseName = "Avril_adventure";

export async function checkAtlasConnection() {
  const { MONGODB_URI } = process.env;

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI was not loaded from atlas-credentials.env.");
  }

  if (!clientPromise) {
    client = new MongoClient(MONGODB_URI);
    clientPromise = client.connect().catch((error) => {
      client = undefined;
      clientPromise = undefined;
      throw error;
    });
  }

  const connectedClient = await clientPromise;
  await connectedClient.db(databaseName).command({ ping: 1 });
}

export async function closeMongoClient() {
  if (client) {
    await client.close();
    client = undefined;
    clientPromise = undefined;
  }
}
