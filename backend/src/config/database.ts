import oracledb from "oracledb";

type BindValue = string | number | Date | null;

export async function initializeDatabase() {
    await oracledb.createPool({
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        connectString: process.env.DB_CONNECT_STRING,
        poolMin: 1,
        poolMax: 5,
        poolIncrement: 1,
    });

    console.log("Oracle Database connected");
}

export async function getConnection() {
    return await oracledb.getConnection();
}

export async function executeCursor(procedure: string, args: BindValue[] = []) {
    const connection = await getConnection();

    try {
        const binds: Record<string, BindValue | oracledb.BindParameter> = {
            result: {
                dir: oracledb.BIND_OUT,
                type: oracledb.CURSOR,
            },
        };

        const placeholders = args.map((value, index) => {
            const key = `p${index}`;
            binds[key] = value;
            return `:${key}`;
        });

        placeholders.push(":result");

        const result = await connection.execute(
            `BEGIN ${procedure}(${placeholders.join(", ")}); END;`,
            binds,
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT,
            },
        );

        const cursor = (
            result.outBinds as {
                result: oracledb.ResultSet<unknown>;
            }
        ).result;

        try {
            return await cursor.getRows(0);
        } finally {
            await cursor.close();
        }
    } finally {
        await connection.close();
    }
}

export async function executeProcedure(
    procedure: string,
    args: BindValue[] = [],
    returnsId = false,
) {
    const connection = await getConnection();

    try {
        const binds: Record<string, BindValue | oracledb.BindParameter> = {};

        const placeholders = args.map((value, index) => {
            const key = `p${index}`;
            binds[key] = value;
            return `:${key}`;
        });

        if (returnsId) {
            binds.result = {
                dir: oracledb.BIND_OUT,
                type: oracledb.NUMBER,
            };

            placeholders.push(":result");
        }

        const result = await connection.execute(
            `BEGIN ${procedure}(${placeholders.join(", ")}); END;`,
            binds,
        );

        await connection.commit();

        return returnsId
            ? (result.outBinds as { result: number }).result
            : null;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        await connection.close();
    }
}
