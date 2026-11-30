import { iniciarBD } from '../storage/sqlite';

export const validarUsuario = (nombre, edad) => {
    if (!nombre.trim()) {
        throw new Error('Ingresa un nombre');
    }

    if (!Number.isInteger(Number(edad)) || Number(edad) <= 0) {
        throw new Error('Ingresa una edad valida');
    }
};

export const agregarUsuario = async (nombre, edad) => {
    validarUsuario(nombre, edad);
    const db = await iniciarBD();

    await db.runAsync(
        'INSERT INTO usuarios (nombre, edad) VALUES (?, ?)',
        nombre.trim(), Number(edad)
    );
};

export const consultarUsuarios = async () => {
    const db = await iniciarBD();

    return await db.getAllAsync('SELECT * FROM usuarios');
};

export const buscarUsuario = async (id) => {
    const db = await iniciarBD();

    return await db.getFirstAsync(
        'SELECT * FROM usuarios WHERE id = ?',
        Number(id)
    );
};

export const actualizarUsuario = async (id, nombre, edad) => {
    validarUsuario(nombre, edad);
    const db = await iniciarBD();

    await db.runAsync(
        'UPDATE usuarios SET nombre = ?, edad = ? WHERE id = ?',
        nombre.trim(), Number(edad), Number(id)
    );
};

export const eliminarUsuario = async (id) => {
    const db = await iniciarBD();

    await db.runAsync(
        'DELETE FROM usuarios WHERE id = ?',
        Number(id)
    );
};