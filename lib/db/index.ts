import { drizzle } from 'drizzle-orm/mongodb';
import { MongoClient } from 'mongodb';
import * as schema from './schema';
import config from '../../config';

const client = new MongoClient(config.get('databaseUrl'));
export const db = drizzle(client, { schema });

export default db;
