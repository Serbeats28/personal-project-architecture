
module.exports = {
    client: 'mysql2',
    connection: {
        host: 'localhost',
        user: 'root',
        password: 'masterkey',
        database: 'projects',
        port: 3306
    },
    migrations: {
      directory: './migrations',  // Where migrations are stored
      tableName: 'knex_migrations'  // Table for tracking migrations
    },
    seeds: {
      directory: './seeds'  // Optional: Where seed files are stored
    },
    pool: {
      min: 2,  // Minimum connections in the pool
      max: 10,  // Maximum connections in the pool
      idleTimeoutMillis: 30000  // Timeout for idle connections
    }
}
  