const CLAVE = 'usuarios';

export const guardarUsuarios = (usuarios) => {
    localStorage.setItem(CLAVE, JSON.stringify(usuarios));
};

export const recuperarUsuarios = () => {
    const datos = localStorage.getItem(CLAVE);
    return datos ? JSON.parse(datos) : [];
};

export const eliminarUsuarios = () => {
    localStorage.removeItem(CLAVE);
};