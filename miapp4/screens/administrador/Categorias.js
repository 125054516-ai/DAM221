import React, { useState, useCallback } from 'react';
import { View, Text, SafeAreaView, Pressable, TextInput, FlatList, StyleSheet, Modal, Alert, Platform, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { obtenerCategorias, agregarCategoria, editarCategoria, eliminarCategoria } from '../../servicios/categorias';

export default function Categorias() {

  const router = useRouter();

  const [categorias, setCategorias] = useState([]);
  const [busqueda, setBusqueda] = useState('');

  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [seleccionada, setSeleccionada] = useState(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalEliminar, setModalEliminar] = useState(false);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // mostrar mensajes
  const mensaje = (texto) => {

    if (Platform.OS === 'web') {
      window.alert(texto);
    } else {
      Alert.alert('KRONA', texto);
    }

  };

  // consultar las categorias
  const cargarCategorias = async () => {

    try {

      const datos = await obtenerCategorias();

      setCategorias(datos);

    } catch (error) {

      mensaje('Error al consultar las categorías');

    } finally {

      setCargando(false);

    }
  };

  useFocusEffect(
    useCallback(() => {

      cargarCategorias();

    }, [])
  );

  // filtrar las categorias
  const categoriasFiltradas = categorias.filter(
    categoria =>
      categoria.nombre.toLowerCase().includes(
        busqueda.trim().toLowerCase()
      )
  );

  // abrir el formulario de registro
  const abrirAgregar = () => {

    setSeleccionada(null);
    setNombre('');
    setDescripcion('');
    setModalVisible(true);

  };

  // abrir el formulario de edicion
  const abrirEditar = (categoria) => {

    setSeleccionada(categoria);
    setNombre(categoria.nombre);
    setDescripcion(categoria.descripcion);
    setModalVisible(true);

  };

  // guardar una categoria
  const guardar = async () => {

    if (!nombre.trim() || !descripcion.trim()) {

      mensaje('Completa todos los campos');
      return;

    }

    setGuardando(true);

    try {

      let resultado;

      if (seleccionada) {

        resultado = await editarCategoria(
          seleccionada.id,
          nombre,
          descripcion
        );

      } else {

        resultado = await agregarCategoria(
          nombre,
          descripcion
        );

      }

      if (!resultado) {

        mensaje('No se pudo guardar. Revisa si la categoría ya existe');
        return;

      }

      await cargarCategorias();

      setModalVisible(false);
      setNombre('');
      setDescripcion('');
      setSeleccionada(null);

      mensaje('Categoría guardada correctamente');

    } catch (error) {

      mensaje('Error al guardar la categoría');

    } finally {

      setGuardando(false);

    }
  };

  // confirmar la eliminacion
  const confirmarEliminar = (categoria) => {

    setSeleccionada(categoria);
    setModalEliminar(true);

  };

  // eliminar la categoria
  const eliminar = async () => {

    if (!seleccionada) {
      return;
    }

    setGuardando(true);

    try {

      const resultado = await eliminarCategoria(
        seleccionada.id
      );

      if (!resultado) {

        mensaje('No se pudo eliminar la categoría');
        return;

      }

      await cargarCategorias();

      setModalEliminar(false);
      setSeleccionada(null);

      mensaje('Categoría eliminada correctamente');

    } catch (error) {

      mensaje('Error al eliminar la categoría');

    } finally {

      setGuardando(false);

    }
  };

  // mostrar cada categoria
  const renderCategoria = ({ item }) => (

    <View style={styles.tarjeta}>

      <View style={styles.fila}>

        <View style={styles.icono}>

          <Text style={styles.letra}>
            {item.nombre.charAt(0).toUpperCase()}
          </Text>

        </View>

        <View style={styles.informacion}>

          <Text style={styles.nombre}>
            {item.nombre}
          </Text>

          <Text style={styles.descripcion}>
            {item.descripcion}
          </Text>

        </View>

      </View>

      <View style={styles.botones}>

        <Pressable
          style={styles.botonEditar}
          onPress={() => abrirEditar(item)}
        >

          <Text style={styles.textoEditar}>
            Editar
          </Text>

        </Pressable>

        <Pressable
          style={styles.botonEliminar}
          onPress={() => confirmarEliminar(item)}
        >

          <Text style={styles.textoEliminar}>
            Eliminar
          </Text>

        </Pressable>

      </View>

    </View>

  );

  return (
    <SafeAreaView style={styles.container}>

      <View style={styles.encabezado}>

        <Pressable
          onPress={() => router.replace('/administrador/Principal1')}
        >

          <Text style={styles.regresar}>
            ‹ Regresar
          </Text>

        </Pressable>

        <Text style={styles.titulo}>
          Categorías
        </Text>

        <Text style={styles.subtitulo}>
          Administración de categorías
        </Text>

      </View>

      <View style={styles.contenido}>

        <View style={styles.resumen}>

          <View style={styles.informacionResumen}>

            <Text style={styles.resumenTitulo}>
              Categorías disponibles
            </Text>

            <Text style={styles.resumenTexto}>
              Organiza los cursos de KRONA
            </Text>

          </View>

          <View style={styles.contador}>

            <Text style={styles.contadorTexto}>
              {categorias.length}
            </Text>

          </View>

        </View>

        <TextInput
          style={styles.buscador}
          placeholder="Buscar categoría..."
          placeholderTextColor="#999999"
          value={busqueda}
          onChangeText={setBusqueda}
        />

        <Text style={styles.seccion}>
          Lista de categorías
        </Text>

        {cargando ? (

          <ActivityIndicator
            size="large"
            color="#4D315C"
          />

        ) : (

          <FlatList
            data={categoriasFiltradas}
            keyExtractor={item => String(item.id)}
            renderItem={renderCategoria}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={

              <Text style={styles.vacio}>
                No se encontraron categorías
              </Text>

            }
          />

        )}

        <Pressable
          style={styles.botonAgregar}
          onPress={abrirAgregar}
          disabled={cargando}
        >

          <Text style={styles.textoAgregar}>
            + Agregar categoría
          </Text>

        </Pressable>

      </View>

      {/* modal para registrar y editar */}

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!guardando) setModalVisible(false);
        }}
      >

        <View style={styles.fondoModal}>

          <View style={styles.modal}>

            <Text style={styles.tituloModal}>

              {seleccionada
                ? 'Editar categoría'
                : 'Nueva categoría'}

            </Text>

            <Text style={styles.etiqueta}>
              Nombre
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre de la categoría"
              placeholderTextColor="#999999"
              value={nombre}
              onChangeText={setNombre}
              maxLength={50}
            />

            <Text style={styles.etiqueta}>
              Descripción
            </Text>

            <TextInput
              style={[styles.input, styles.areaTexto]}
              placeholder="Descripción de la categoría"
              placeholderTextColor="#999999"
              value={descripcion}
              onChangeText={setDescripcion}
              multiline
              maxLength={255}
            />

            <Pressable
              style={styles.botonAgregar}
              onPress={guardar}
              disabled={guardando}
            >

              {guardando ? (

                <ActivityIndicator color="#FFFFFF" />

              ) : (

                <Text style={styles.textoAgregar}>
                  Guardar categoría
                </Text>

              )}

            </Pressable>

            <Pressable
              style={styles.botonCancelar}
              onPress={() => setModalVisible(false)}
              disabled={guardando}
            >

              <Text style={styles.textoCancelar}>
                Cancelar
              </Text>

            </Pressable>

          </View>

        </View>

      </Modal>

      {/* modal para eliminar */}

      <Modal
        visible={modalEliminar}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!guardando) setModalEliminar(false);
        }}
      >

        <View style={styles.fondoModal}>

          <View style={styles.modal}>

            <Text style={styles.tituloModal}>
              Eliminar categoría
            </Text>

            <Text style={styles.mensaje}>
              ¿Deseas eliminar la categoría {seleccionada?.nombre}?
            </Text>

            <Pressable
              style={styles.botonConfirmar}
              onPress={eliminar}
              disabled={guardando}
            >

              {guardando ? (

                <ActivityIndicator color="#B83B3B" />

              ) : (

                <Text style={styles.textoConfirmar}>
                  Confirmar eliminación
                </Text>

              )}

            </Pressable>

            <Pressable
              style={styles.botonCancelar}
              onPress={() => setModalEliminar(false)}
              disabled={guardando}
            >

              <Text style={styles.textoCancelar}>
                Cancelar
              </Text>

            </Pressable>

          </View>

        </View>

      </Modal>

    </SafeAreaView>
  );
}

// estilos
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFEE4',
  },

  encabezado: {
    backgroundColor: '#4D315C',
    padding: 25,
    paddingVertical: 30,
  },

  regresar: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 15,
  },

  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  subtitulo: {
    fontSize: 12,
    color: '#EADCEB',
    marginTop: 5,
  },

  contenido: {
    flex: 1,
    padding: 18,
    paddingBottom: 25,
  },

  resumen: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },

  informacionResumen: {
    flex: 1,
  },

  resumenTitulo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  resumenTexto: {
    fontSize: 11,
    color: '#777777',
    marginTop: 5,
  },

  contador: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#F0E5F1',
    justifyContent: 'center',
    alignItems: 'center',
  },

  contadorTexto: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  buscador: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    padding: 13,
    paddingHorizontal: 18,
    marginTop: 18,
    color: '#4D315C',
  },

  seccion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4D315C',
    marginTop: 22,
    marginBottom: 15,
  },

  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    padding: 16,
    marginBottom: 15,
    elevation: 2,
  },

  fila: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  icono: {
    width: 55,
    height: 55,
    borderRadius: 12,
    backgroundColor: '#F0E5F1',
    justifyContent: 'center',
    alignItems: 'center',
  },

  letra: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  informacion: {
    flex: 1,
    marginLeft: 13,
  },

  nombre: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  descripcion: {
    fontSize: 12,
    color: '#777777',
    marginTop: 5,
  },

  botones: {
    flexDirection: 'row',
    marginTop: 18,
    gap: 10,
  },

  botonEditar: {
    flex: 1,
    backgroundColor: '#4D315C',
    borderRadius: 20,
    paddingVertical: 10,
    alignItems: 'center',
  },

  textoEditar: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  botonEliminar: {
    flex: 1,
    backgroundColor: '#F0E5F1',
    borderRadius: 20,
    paddingVertical: 10,
    alignItems: 'center',
  },

  textoEliminar: {
    fontSize: 12,
    color: '#4D315C',
    fontWeight: 'bold',
  },

  botonAgregar: {
    backgroundColor: '#4D315C',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },

  textoAgregar: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  vacio: {
    textAlign: 'center',
    color: '#777777',
    marginTop: 25,
  },

  fondoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  modal: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFEE4',
    borderRadius: 20,
    padding: 22,
  },

  tituloModal: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#4D315C',
    marginBottom: 20,
  },

  etiqueta: {
    fontSize: 13,
    color: '#4D315C',
    marginBottom: 7,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#4D315C',
    borderRadius: 15,
    padding: 12,
    marginBottom: 15,
    color: '#4D315C',
  },

  areaTexto: {
    minHeight: 90,
    textAlignVertical: 'top',
  },

  botonCancelar: {
    padding: 14,
    alignItems: 'center',
    marginTop: 5,
  },

  textoCancelar: {
    fontSize: 13,
    color: '#4D315C',
    fontWeight: 'bold',
  },

  mensaje: {
    fontSize: 14,
    color: '#777777',
    lineHeight: 22,
  },

  botonConfirmar: {
    backgroundColor: '#FBE5E5',
    borderRadius: 25,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
  },

  textoConfirmar: {
    color: '#B83B3B',
    fontSize: 13,
    fontWeight: 'bold',
  },

});