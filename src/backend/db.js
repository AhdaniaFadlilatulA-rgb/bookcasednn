const { Pool } = require("pg");

const pool = new Pool({
    user:"postgres",
    host:"localhost",
    database: "tokobuku_online",
    password: "postgres",
    post: 5432,
});

module.exports = pool;