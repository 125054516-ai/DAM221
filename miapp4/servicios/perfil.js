import {
  obtenerUsuarios,
  guardarUsuarios,
  obtenerSesion,
  guardarSesion
} from './usuarios';

// consultar el perfil actual
export async function obtenerPerfil() {

  const sesion = await obtenerSesion();

  if (!sesion || sesion.rol !== 'usuario') {
    return null;
  }

  const usuarios = await obtenerUsuarios();

  const usuario = usuarios.find(
    item => item.id === sesion.id
  );

  if (!usuario || usuario.estado !== 'Activo') {
    return null;
  }

  const { contrasena, salt, ...perfil } = usuario;

  return perfil;
}

// actualizar los datos del perfil
export async function actualizarPerfil(nombre, correo, habilidades) {

  const sesion = await obtenerSesion();

  if (!sesion || sesion.rol !== 'usuario') {
    return false;
  }

  nombre = nombre.trim();
  correo = correo.trim().toLowerCase();

  if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return false;
  }

  const usuarios = await obtenerUsuarios();

  const posicion = usuarios.findIndex(
    usuario => usuario.id === sesion.id
  );

  if (posicion === -1 || usuarios[posicion].estado !== 'Activo') {
    return false;
  }

  // comprobar que el correo no este ocupado
  const existe = usuarios.some(
    usuario =>
      usuario.correo === correo &&
      usuario.id !== sesion.id
  );

  if (existe || correo === 'admin@krona.com') {
    return false;
  }

  usuarios[posicion] = {
    ...usuarios[posicion],
    nombre: nombre,
    correo: correo,
    habilidades: habilidades
  };

  await guardarUsuarios(usuarios);

  // actualizar la sesion sin guardar la contraseña
  const { contrasena, salt, ...datos } = usuarios[posicion];

  await guardarSesion(datos);

  return true;
}