import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { obtenerSesion } from './usuarios';

const CLAVE = 'krona_categorias';

// categorias iniciales
const categoriasIniciales = [
  {
    id: '1',
    nombre: 'Matemáticas',
    descripcion: 'Cálculo, álgebra y asesorías.'
  },
  {
    id: '2',
    nombre: 'Ciencias',
    descripcion: 'Física, química y ciencias.'
  },
  {
    id: '3',
    nombre: 'Programación',
    descripcion: 'Java, HTML y aplicaciones.'
  }
];

// comprobar el rol
async function validarAdministrador() {

  const sesion = await obtenerSesion();

  return sesion && sesion.rol === 'administrador';
}

// consultar las categorias
export async function obtenerCategorias() {

  const datos = await AsyncStorage.getItem(CLAVE);

  if (datos !== null) {
    return JSON.parse(datos);
  }

  await guardarCategorias(categoriasIniciales);

  return categoriasIniciales;
}

// guardar las categorias
async function guardarCategorias(categorias) {

  await AsyncStorage.setItem(
    CLAVE,
    JSON.stringify(categorias)
  );
}

// registrar una categoria
export async function agregarCategoria(nombre, descripcion) {

  if (!(await validarAdministrador())) {
    return false;
  }

  nombre = nombre.trim();
  descripcion = descripcion.trim();

  if (!nombre || !descripcion) {
    return false;
  }

  const categorias = await obtenerCategorias();

  const existe = categorias.some(
    categoria =>
      categoria.nombre.toLowerCase() === nombre.toLowerCase()
  );

  if (existe) {
    return false;
  }

  const nuevaCategoria = {
    id: Crypto.randomUUID(),
    nombre: nombre,
    descripcion: descripcion
  };

  categorias.push(nuevaCategoria);

  await guardarCategorias(categorias);

  return true;
}

// actualizar una categoria
export async function editarCategoria(id, nombre, descripcion) {

  if (!(await validarAdministrador())) {
    return false;
  }

  nombre = nombre.trim();
  descripcion = descripcion.trim();

  if (!nombre || !descripcion) {
    return false;
  }

  const categorias = await obtenerCategorias();

  const posicion = categorias.findIndex(
    categoria => categoria.id === id
  );

  if (posicion === -1) {
    return false;
  }

  const existe = categorias.some(
    categoria =>
      categoria.nombre.toLowerCase() === nombre.toLowerCase() &&
      categoria.id !== id
  );

  if (existe) {
    return false;
  }

  categorias[posicion] = {
    ...categorias[posicion],
    nombre: nombre,
    descripcion: descripcion
  };

  await guardarCategorias(categorias);

  return true;
}

// eliminar una categoria
export async function eliminarCategoria(id) {

  if (!(await validarAdministrador())) {
    return false;
  }

  const categorias = await obtenerCategorias();

  const nuevasCategorias = categorias.filter(
    categoria => categoria.id !== id
  );

  if (categorias.length === nuevasCategorias.length) {
    return false;
  }

  await guardarCategorias(nuevasCategorias);

  return true;
}
