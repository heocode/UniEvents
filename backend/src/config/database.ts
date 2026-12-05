import oracledb from "oracledb";

export async function initializeDatabase() {
    await oracledb.createPool({
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        connectString: process.env.DB_CONNECT_STRING,
        poolMin: 1,
        poolMax: 5,
        poolIncrement: 1,
    });

    console.log("Oracle connection pool initialized");
}

export async function getConnection() {
    return await oracledb.getConnection();
}

export async function closeDatabase() {
    await oracledb.getPool().close(10);
}
