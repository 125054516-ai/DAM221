import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, SafeAreaView, StyleSheet, Modal, FlatList, Alert, Platform, ActivityIndicator, KeyboardAvoidingView } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { obtenerCategorias } from '../../servicios/categorias';
import { publicarServicio } from '../../servicios/servicios';

export default function PublicarServicio() {

  const router = useRouter();

  const [nombre, setNombre] = useState('');
  const [duracion, setDuracion] = useState('');
  const [creditos, setCreditos] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const [categorias, setCategorias] = useState([]);
  const [categoria, setCategoria] = useState(null);

  const [modalVisible, setModalVisible] = useState(false);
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

  // consultar las categorias registradas
  const cargarCategorias = async () => {

    try {

      const datos = await obtenerCategorias();

      setCategorias(datos);

      setCategoria(anterior =>
        datos.find(item => item.id === anterior?.id) || null
      );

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

  // seleccionar una categoria
  const seleccionarCategoria = (item) => {

    setCategoria(item);
    setModalVisible(false);

  };

  // limpiar el formulario
  const limpiar = () => {

    setNombre('');
    setCategoria(null);
    setDuracion('');
    setCreditos('');
    setDescripcion('');

  };

  // registrar el servicio
  const publicar = async () => {

    if (
      !nombre.trim() ||
      !categoria ||
      !duracion.trim() ||
      !creditos.trim() ||
      !descripcion.trim()
    ) {

      mensaje('Completa todos los campos');
      return;

    }

    const horas = Number(duracion);
    const cantidad = Number(creditos);

    if (!Number.isFinite(horas) || horas <= 0) {

      mensaje('Ingresa una duración válida');
      return;

    }

    if (!Number.isFinite(cantidad) || cantidad <= 0) {

      mensaje('Ingresa una cantidad válida de créditos');
      return;

    }

    setGuardando(true);

    try {

      const resultado = await publicarServicio({

        nombre: nombre,
        idCategoria: categoria.id,
        duracion: horas,
        creditos: cantidad,
        descripcion: descripcion

      });

      if (!resultado) {

        mensaje('No se pudo publicar el servicio');
        return;

      }

      limpiar();

      mensaje('Servicio publicado correctamente');

      router.replace('/usuario/Home');

    } catch (error) {

      mensaje('Error al publicar el servicio');

    } finally {

      setGuardando(false);

    }
  };

  // cancelar la publicacion
  const cancelar = () => {

    limpiar();

    router.replace('/usuario/Home');

  };

  return (
    <SafeAreaView style={styles.container}>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >

        <View style={styles.encabezado}>

          <Text style={styles.titulo}>
            Publicar servicio
          </Text>

          <Pressable
            style={styles.regresar}
            onPress={cancelar}
            disabled={guardando}
          >

            <Text style={styles.textoRegresar}>
              Regresar
            </Text>

          </Pressable>

        </View>

        <ScrollView
          contentContainerStyle={styles.contenido}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          <Text style={styles.subtitulo}>
            Datos del servicio
          </Text>

          <Text style={styles.introduccion}>
            Comparte tus conocimientos con la comunidad KRONA.
          </Text>

          <View style={styles.formulario}>

            <Text style={styles.etiqueta}>
              Nombre del servicio
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Ejemplo: Curso de Java"
              placeholderTextColor="#999999"
              value={nombre}
              onChangeText={setNombre}
              maxLength={80}
            />

            <Text style={styles.etiqueta}>
              Categoría
            </Text>

            <Pressable
              style={styles.selector}
              onPress={() => setModalVisible(true)}
              disabled={cargando || guardando}
            >

              {cargando ? (

                <ActivityIndicator color="#4D315C" />

              ) : (

                <>

                  <Text style={[
                    styles.textoSelector,
                    !categoria && { color: '#999999' }
                  ]}>

                    {categoria
                      ? categoria.nombre
                      : 'Seleccionar categoría'}

                  </Text>

                  <Text style={styles.flecha}>⌄</Text>

                </>

              )}

            </Pressable>

            <View style={styles.fila}>

              <View style={styles.campo}>

                <Text style={styles.etiqueta}>
                  Duración
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Horas"
                  placeholderTextColor="#999999"
                  keyboardType="decimal-pad"
                  value={duracion}
                  onChangeText={setDuracion}
                />

              </View>

              <View style={styles.campo}>

                <Text style={styles.etiqueta}>
                  Créditos
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Cantidad"
                  placeholderTextColor="#999999"
                  keyboardType="decimal-pad"
                  value={creditos}
                  onChangeText={setCreditos}
                />

              </View>

            </View>

            <Text style={styles.etiqueta}>
              Descripción
            </Text>

            <TextInput
              style={styles.descripcion}
              placeholder="Describe tu servicio..."
              placeholderTextColor="#999999"
              multiline
              textAlignVertical="top"
              value={descripcion}
              onChangeText={setDescripcion}
              maxLength={255}
            />

            <Text style={styles.contador}>
              {descripcion.length}/255
            </Text>

          </View>

          <View style={styles.resumen}>

            <Text style={styles.textoResumen}>
              Resumen del servicio
            </Text>

            <Text style={styles.nombreResumen}>
              {nombre.trim() || 'Nombre del servicio'}
            </Text>

            <Text style={styles.textoDetalle}>
              {categoria?.nombre || 'Sin categoría'}
            </Text>

            <View style={styles.filaResumen}>

              <View style={styles.dato}>

                <Text style={styles.numero}>
                  {duracion || '0'}
                </Text>

                <Text style={styles.detalle}>
                  Horas
                </Text>

              </View>

              <View style={styles.dato}>

                <Text style={styles.numero}>
                  {creditos || '0'}
                </Text>

                <Text style={styles.detalle}>
                  Créditos
                </Text>

              </View>

            </View>

            <Text style={styles.textoDetalle}>
              Comparte tus conocimientos y gana créditos de tiempo.
            </Text>

          </View>

          <View style={styles.botones}>

            <Pressable
              style={styles.boton}
              onPress={publicar}
              disabled={guardando || cargando}
            >

              {guardando ? (

                <ActivityIndicator color="#FFFFFF" />

              ) : (

                <Text style={styles.textoBoton}>
                  Publicar
                </Text>

              )}

            </Pressable>

            <Pressable
              style={styles.botonCancelar}
              onPress={cancelar}
              disabled={guardando}
            >

              <Text style={styles.textoCancelar}>
                Cancelar
              </Text>

            </Pressable>

          </View>

        </ScrollView>

        {/* modal para seleccionar una categoria */}

        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >

          <View style={styles.fondoModal}>

            <View style={styles.modal}>

              <Text style={styles.tituloModal}>
                Seleccionar categoría
              </Text>

              <FlatList
                data={categorias}
                keyExtractor={item => String(item.id)}
                style={styles.lista}
                renderItem={({ item }) => (

                  <Pressable
                    style={styles.opcion}
                    onPress={() => seleccionarCategoria(item)}
                  >

                    <View style={styles.icono}>

                      <Text style={styles.letra}>
                        {item.nombre.charAt(0).toUpperCase()}
                      </Text>

                    </View>

                    <View style={styles.informacion}>

                      <Text style={styles.nombreCategoria}>
                        {item.nombre}
                      </Text>

                      <Text style={styles.detalleCategoria}>
                        {item.descripcion}
                      </Text>

                    </View>

                  </Pressable>

                )}
                ListEmptyComponent={

                  <Text style={styles.textoDetalle}>
                    No hay categorías disponibles.
                  </Text>

                }
              />

              <Pressable
                style={styles.botonCerrar}
                onPress={() => setModalVisible(false)}
              >

                <Text style={styles.textoBoton}>
                  Cerrar
                </Text>

              </Pressable>

            </View>

          </View>

        </Modal>

      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}

// estilos de la pantalla
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFEE4',
  },

  encabezado: {
    backgroundColor: '#4D315C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingVertical: 25,
  },

  titulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flexShrink: 1,
    marginRight: 10,
  },

  regresar: {
    backgroundColor: '#FFFEE4',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },

  textoRegresar: {
    fontSize: 12,
    color: '#4D315C',
    fontWeight: 'bold',
  },

  contenido: {
    padding: 18,
    paddingBottom: 30,
  },

  subtitulo: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#4D315C',
    marginBottom: 8,
  },

  introduccion: {
    fontSize: 12,
    color: '#777777',
    marginBottom: 20,
  },

  formulario: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    padding: 18,
  },

  etiqueta: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#4D315C',
    marginBottom: 8,
    marginTop: 8,
  },

  input: {
    minHeight: 45,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#8B728E',
    borderRadius: 15,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 13,
    color: '#4D315C',
    marginBottom: 12,
  },

  selector: {
    minHeight: 45,
    borderWidth: 1,
    borderColor: '#8B728E',
    borderRadius: 15,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  textoSelector: {
    fontSize: 13,
    color: '#4D315C',
    flex: 1,
  },

  flecha: {
    fontSize: 20,
    color: '#4D315C',
  },

  fila: {
    flexDirection: 'row',
    gap: 12,
  },

  campo: {
    flex: 1,
  },

  descripcion: {
    minHeight: 115,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#8B728E',
    borderRadius: 15,
    padding: 12,
    fontSize: 13,
    color: '#4D315C',
  },

  contador: {
    fontSize: 11,
    color: '#777777',
    textAlign: 'right',
    marginTop: 7,
  },

  resumen: {
    backgroundColor: '#F0E5F1',
    borderRadius: 18,
    padding: 20,
    marginTop: 20,
  },

  textoResumen: {
    fontSize: 16,
    color: '#4D315C',
    fontWeight: 'bold',
    marginBottom: 15,
  },

  nombreResumen: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  textoDetalle: {
    fontSize: 12,
    color: '#777777',
    marginTop: 7,
    lineHeight: 19,
  },

  filaResumen: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 15,
  },

  dato: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },

  numero: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  detalle: {
    fontSize: 12,
    color: '#777777',
    marginTop: 5,
  },

  botones: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 25,
  },

  boton: {
    flex: 1,
    backgroundColor: '#4D315C',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
  },

  textoBoton: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  botonCancelar: {
    flex: 1,
    backgroundColor: '#F0E5F1',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
  },

  textoCancelar: {
    fontSize: 13,
    color: '#4D315C',
    fontWeight: 'bold',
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
    maxHeight: '80%',
    backgroundColor: '#FFFEE4',
    borderRadius: 20,
    padding: 20,
  },

  tituloModal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4D315C',
    marginBottom: 20,
  },

  lista: {
    flexGrow: 0,
  },

  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 12,
    marginBottom: 10,
  },

  icono: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#F0E5F1',
    justifyContent: 'center',
    alignItems: 'center',
  },

  letra: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  informacion: {
    flex: 1,
    marginLeft: 12,
  },

  nombreCategoria: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  detalleCategoria: {
    fontSize: 11,
    color: '#777777',
    marginTop: 5,
  },

  botonCerrar: {
    backgroundColor: '#4D315C',
    borderRadius: 25,
    padding: 13,
    alignItems: 'center',
    marginTop: 15,
  },

});