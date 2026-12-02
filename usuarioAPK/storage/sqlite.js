import * as SQLite from 'expo-sqlite';

let db;

export const iniciarBD = async () => {
    if (!db) {
        const conexion = await SQLite.openDatabaseAsync('usuarios.db');

        await conexion.execAsync(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                edad INTEGER NOT NULL
            );
        `);

        db = conexion;
    }

    return db;
};