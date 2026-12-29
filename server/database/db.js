import pg from 'pg';
import { DATABASE_URL } from '../config/env.js';
pg.types.setTypeParser(1082, v => v);
export const db = new pg.Pool({ connectionString: DATABASE_URL });
