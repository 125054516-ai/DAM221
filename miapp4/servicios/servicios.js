import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { obtenerSesion, obtenerUsuarios } from './usuarios';
import { obtenerCategorias } from './categorias';

const CLAVE = 'krona_servicios';

// consultar los servicios registrados
export async function obtenerServicios() {

  const datos = await AsyncStorage.getItem(CLAVE);

  return datos ? JSON.parse(datos) : [];
}

// guardar los servicios
async function guardarServicios(servicios) {

  await AsyncStorage.setItem(
    CLAVE,
    JSON.stringify(servicios)
  );
}

// comprobar los datos del servicio
async function validarDatos(datos) {

  const categorias = await obtenerCategorias();

  const categoria = categorias.find(
    item => item.id === datos.idCategoria
  );

  return (
    datos.nombre.trim() !== '' &&
    datos.descripcion.trim() !== '' &&
    Number.isFinite(Number(datos.duracion)) &&
    Number(datos.duracion) > 0 &&
    Number.isFinite(Number(datos.creditos)) &&
    Number(datos.creditos) > 0 &&
    categoria !== undefined
  );
}

// publicar un servicio
export async function publicarServicio(datos) {

  const sesion = await obtenerSesion();

  if (!sesion || sesion.rol !== 'usuario') {
    return false;
  }

  const usuarios = await obtenerUsuarios();

  const usuario = usuarios.find(
    item => item.id === sesion.id
  );

  if (!usuario || usuario.estado !== 'Activo') {
    return false;
  }

  if (!(await validarDatos(datos))) {
    return false;
  }

  const servicios = await obtenerServicios();

  const nuevoServicio = {
    id: Crypto.randomUUID(),
    idUsuario: usuario.id,
    idCategoria: datos.idCategoria,
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion.trim(),
    duracion: Number(datos.duracion),
    creditos: Number(datos.creditos),
    estado: 'Activo',
    fecha: new Date().toISOString()
  };

  servicios.push(nuevoServicio);

  await guardarServicios(servicios);

  return true;
}

// consultar los servicios activos
export async function obtenerServiciosActivos() {

  const servicios = await obtenerServicios();
  const categorias = await obtenerCategorias();
  const usuarios = await obtenerUsuarios();

  return servicios
    .filter(servicio => servicio.estado === 'Activo')
    .map(servicio => {

      const categoria = categorias.find(
        item => item.id === servicio.idCategoria
      );

      const usuario = usuarios.find(
        item => item.id === servicio.idUsuario
      );

      return {
        ...servicio,
        categoria: categoria?.nombre || 'Sin categoría',
        autor: usuario?.nombre || 'Usuario no disponible',
        autorActivo: usuario?.estado === 'Activo'
      };

    })
    .filter(servicio => servicio.autorActivo);
}

// consultar los servicios del usuario actual
export async function obtenerMisServicios() {

  const sesion = await obtenerSesion();

  if (!sesion || sesion.rol !== 'usuario') {
    return [];
  }

  const servicios = await obtenerServicios();

  return servicios.filter(
    servicio => servicio.idUsuario === sesion.id
  );
}

// comprobar los permisos de modificacion
async function puedeModificar(servicio) {

  const sesion = await obtenerSesion();

  if (!sesion) {
    return false;
  }

  if (sesion.rol === 'administrador') {
    return true;
  }

  const usuarios = await obtenerUsuarios();

  const usuario = usuarios.find(
    item => item.id === sesion.id
  );

  return (
    usuario?.estado === 'Activo' &&
    servicio.idUsuario === sesion.id
  );
}

// actualizar un servicio
export async function editarServicio(id, datos) {

  const servicios = await obtenerServicios();

  const posicion = servicios.findIndex(
    servicio => servicio.id === id
  );

  if (posicion === -1) {
    return false;
  }

  if (!(await puedeModificar(servicios[posicion]))) {
    return false;
  }

  if (!(await validarDatos(datos))) {
    return false;
  }

  servicios[posicion] = {
    ...servicios[posicion],
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion.trim(),
    idCategoria: datos.idCategoria,
    duracion: Number(datos.duracion),
    creditos: Number(datos.creditos)
  };

  await guardarServicios(servicios);

  return true;
}

// eliminar un servicio
export async function eliminarServicio(id) {

  const servicios = await obtenerServicios();

  const servicio = servicios.find(
    item => item.id === id
  );

  if (!servicio || !(await puedeModificar(servicio))) {
    return false;
  }

  const nuevosServicios = servicios.filter(
    item => item.id !== id
  );

  await guardarServicios(nuevosServicios);

  return true;
}