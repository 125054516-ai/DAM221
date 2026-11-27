import { guardarUsuarios, recuperarUsuarios } from '../storage/localStorage';

const validarUsuario = (nombre, edad) => {
    if (!nombre.trim() || !String(edad).trim()) {
        throw new Error('Completa todos los campos');
    }

    if (!Number.isInteger(Number(edad)) || Number(edad) <= 0) {
        throw new Error('Ingresa una edad válida');
    }
};

export const agregarUsuario = (nombre, edad) => {
    validarUsuario(nombre, edad);

    const usuarios = recuperarUsuarios();

    const nuevoUsuario = {        id: Date.now().toString(),
        nombre: nombre.trim(),
        edad: Number(edad)
    };

    usuarios.push(nuevoUsuario);
    guardarUsuarios(usuarios);
};

export const consultarUsuarios = () => {
    return recuperarUsuarios();
};

export const actualizarUsuario = (id, nombre, edad) => {
    validarUsuario(nombre, edad);

    const usuarios = recuperarUsuarios();

    const actualizados = usuarios.map(usuario =>
        String(usuario.id) === String(id)
            ? { ...usuario, nombre: nombre.trim(), edad: Number(edad) }
            : usuario
    );

    guardarUsuarios(actualizados);
};

export const eliminarUsuario = (id) => {
    const usuarios = recuperarUsuarios();

    const actualizados = usuarios.filter(
        usuario => String(usuario.id) !== String(id)
    );

    guardarUsuarios(actualizados);
};