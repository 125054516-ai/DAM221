import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const CLAVE = 'krona_usuarios';

// consultar usuarios registrados
export async function obtenerUsuarios() {

  const datos = await AsyncStorage.getItem(CLAVE);

  return datos ? JSON.parse(datos) : [];
}

// guardar usuarios
export async function guardarUsuarios(usuarios) {

  await AsyncStorage.setItem(
    CLAVE,
    JSON.stringify(usuarios)
  );
}

// generar hash de la contraseña de prueba
export async function generarHash(contrasena, salt) {

  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    salt + contrasena
  );
}

// registrar un nuevo usuario
export async function registrarUsuario(nombre, correo, contrasena) {

  const usuarios = await obtenerUsuarios();

  correo = correo.trim().toLowerCase();

  const existe = usuarios.some(
    usuario => usuario.correo === correo
  );

  if (existe || correo === 'admin@krona.com') {
    return false;
  }

  const salt = Crypto.randomUUID();

  const hash = await generarHash(contrasena, salt);

  const nuevoUsuario = {
    id: Crypto.randomUUID(),
    nombre: nombre.trim(),
    correo: correo,
    contrasena: hash,
    salt: salt,
    rol: 'usuario',
    creditos: 0,
    calificacion: 0,
    estado: 'Activo'
  };

  usuarios.push(nuevoUsuario);

  await guardarUsuarios(usuarios);

  return true;
}

// validar el inicio de sesion
export async function iniciarSesion(correo, contrasena) {

  correo = correo.trim().toLowerCase();

  // acceso provisional del administrador
  if (correo === 'admin@krona.com') {

    if (contrasena !== 'Admin123') {
      return null;
    }

    return {
      id: 'admin',
      nombre: 'Administrador',
      correo: correo,
      rol: 'administrador',
      estado: 'Activo'
    };
  }

  // buscar al usuario registrado
  const usuarios = await obtenerUsuarios();

  const usuario = usuarios.find(
    usuario => usuario.correo === correo
  );

  if (!usuario || !usuario.salt) {
    return null;
  }

  const hash = await generarHash(
    contrasena,
    usuario.salt
  );

  if (usuario.contrasena !== hash) {
    return null;
  }

  if (usuario.estado !== 'Activo') {
    return null;
  }

  // devolver los datos sin la contraseña
  const { contrasena: hashGuardado, salt, ...datos } = usuario;

  return datos;
}

// guardar la sesion actual
export async function guardarSesion(usuario) {

  await AsyncStorage.setItem(
    'krona_sesion',
    JSON.stringify(usuario)
  );
}

// consultar la sesion actual
export async function obtenerSesion() {

  const datos = await AsyncStorage.getItem('krona_sesion');

  return datos ? JSON.parse(datos) : null;
}

// cerrar sesion
export async function cerrarSesion() {

  await AsyncStorage.removeItem('krona_sesion');
}