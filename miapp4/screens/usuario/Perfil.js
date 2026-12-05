import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable, TextInput, StyleSheet, Modal, Alert, Platform, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { obtenerPerfil, actualizarPerfil } from '../../servicios/perfil';
import { cerrarSesion } from '../../servicios/usuarios';

export default function Perfil() {

  const router = useRouter();

  const [usuario, setUsuario] = useState(null);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [habilidad, setHabilidad] = useState('');
  const [habilidades, setHabilidades] = useState([]);

  const [modalDatos, setModalDatos] = useState(false);
  const [modalHabilidad, setModalHabilidad] = useState(false);
  const [indice, setIndice] = useState(-1);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // mostrar mensajes en celular y web
  const mensaje = (texto) => {

    if (Platform.OS === 'web') {
      window.alert(texto);
    } else {
      Alert.alert('KRONA', texto);
    }
  };

  // consultar los datos del usuario
  const cargarPerfil = async () => {

    try {

      const datos = await obtenerPerfil();

      if (!datos) {
        router.replace('/usuario/Inicio');
        return;
      }

      setUsuario(datos);
      setNombre(datos.nombre);
      setCorreo(datos.correo);
      setHabilidades(datos.habilidades || []);

    } catch (error) {

      mensaje('Error al consultar el perfil');
      router.replace('/usuario/Inicio');

    } finally {

      setCargando(false);

    }
  };

  useFocusEffect(
    useCallback(() => {

      cargarPerfil();

    }, [])
  );

  // guardar los cambios del perfil
  const guardarCambios = async (
    nuevoNombre,
    nuevoCorreo,
    nuevasHabilidades
  ) => {

    setGuardando(true);

    try {

      const resultado = await actualizarPerfil(
        nuevoNombre,
        nuevoCorreo,
        nuevasHabilidades
      );

      if (!resultado) {

        mensaje('No se pudieron guardar los cambios');
        return false;
      }

      await cargarPerfil();

      return true;

    } catch (error) {

      mensaje('Error al guardar los cambios');
      return false;

    } finally {

      setGuardando(false);

    }
  };

  // actualizar nombre y correo
  const editarDatos = async () => {

    if (!nombre.trim() || !correo.trim()) {

      mensaje('Completa todos los campos');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {

      mensaje('Ingresa un correo válido');
      return;
    }

    const resultado = await guardarCambios(
      nombre,
      correo,
      habilidades
    );

    if (resultado) {

      setModalDatos(false);
      mensaje('Datos actualizados correctamente');

    }
  };

  // abrir el formulario de datos
  const abrirDatos = () => {

    setNombre(usuario.nombre);
    setCorreo(usuario.correo);
    setModalDatos(true);

  };

  // abrir el formulario de habilidades
  const abrirHabilidad = (posicion = -1) => {

    setIndice(posicion);

    if (posicion === -1) {
      setHabilidad('');
    } else {
      setHabilidad(habilidades[posicion]);
    }

    setModalHabilidad(true);
  };

  // agregar o actualizar una habilidad
  const guardarHabilidad = async () => {

    const texto = habilidad.trim();

    if (!texto) {

      mensaje('Escribe una habilidad');
      return;
    }

    const existe = habilidades.some(
      (item, i) =>
        item.toLowerCase() === texto.toLowerCase() &&
        i !== indice
    );

    if (existe) {

      mensaje('Esta habilidad ya existe');
      return;
    }

    const nuevasHabilidades = [...habilidades];

    if (indice === -1) {

      nuevasHabilidades.push(texto);

    } else {

      nuevasHabilidades[indice] = texto;

    }

    const resultado = await guardarCambios(
      usuario.nombre,
      usuario.correo,
      nuevasHabilidades
    );

    if (resultado) {

      setModalHabilidad(false);
      setHabilidad('');
      setIndice(-1);

    }
  };

  // eliminar una habilidad
  const eliminarHabilidad = async () => {

    if (indice === -1) {
      return;
    }

    const nuevasHabilidades = habilidades.filter(
      (item, i) => i !== indice
    );

    const resultado = await guardarCambios(
      usuario.nombre,
      usuario.correo,
      nuevasHabilidades
    );

    if (resultado) {

      setModalHabilidad(false);
      setIndice(-1);
      setHabilidad('');

    }
  };

  // cerrar la sesion
  const salir = async () => {

    await cerrarSesion();

    router.replace('/usuario/Inicio');

  };

  if (cargando || !usuario) {

    return (
      <View style={styles.carga}>

        <ActivityIndicator
          size="large"
          color="#4D315C"
        />

      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        <View style={styles.encabezado}>

          <Pressable
            onPress={() => router.replace('/usuario/Home')}
          >

            <Text style={styles.regresar}>
              ‹ Regresar
            </Text>

          </Pressable>

          <Text style={styles.titulo}>
            Tu Perfil
          </Text>

          <Text style={styles.subtitulo}>
            Información de tu cuenta
          </Text>

        </View>

        <View style={styles.contenido}>

          <View style={styles.tarjetaPerfil}>

            <View style={styles.avatar}>

              <Text style={styles.avatarTexto}>
                {usuario.nombre.charAt(0).toUpperCase()}
              </Text>

            </View>

            <Text style={styles.nombre}>
              {usuario.nombre}
            </Text>

            <Text style={styles.usuario}>
              {usuario.correo}
            </Text>

            <View style={styles.estado}>

              <Text style={styles.estadoTexto}>
                Cuenta {usuario.estado}
              </Text>

            </View>

          </View>

          <View style={styles.estadisticas}>

            <View style={styles.tarjetaEstadistica}>

              <Text style={styles.numero}>
                {usuario.creditos || 0}
              </Text>

              <Text style={styles.detalle}>
                Créditos
              </Text>

            </View>

            <View style={styles.tarjetaEstadistica}>

              <Text style={styles.numero}>
                {habilidades.length}
              </Text>

              <Text style={styles.detalle}>
                Habilidades
              </Text>

            </View>

            <View style={styles.tarjetaEstadistica}>

              <Text style={styles.numero}>
                {Number(usuario.calificacion || 0).toFixed(1)}
              </Text>

              <Text style={styles.detalle}>
                Calificación
              </Text>

            </View>

          </View>

          <Text style={styles.seccion}>
            Mis habilidades
          </Text>

          <View style={styles.panel}>

            <Text style={styles.descripcion}>
              Conocimientos que puedo compartir
            </Text>

            <View style={styles.listaHabilidades}>

              {habilidades.length === 0 && (

                <Text style={styles.descripcion}>
                  Todavía no tienes habilidades registradas.
                </Text>

              )}

              {habilidades.map((item, i) => (

                <Pressable
                  key={i}
                  style={styles.habilidad}
                  onPress={() => abrirHabilidad(i)}
                >

                  <Text style={styles.habilidadTexto}>
                    {item} ✎
                  </Text>

                </Pressable>

              ))}

            </View>

            <Pressable
              style={styles.botonAgregar}
              onPress={() => abrirHabilidad()}
            >

              <Text style={styles.textoAgregar}>
                + Agregar habilidad
              </Text>

            </Pressable>

          </View>

          <Text style={styles.seccion}>
            Mi cuenta
          </Text>

          <View style={styles.panel}>

            <Pressable
              style={styles.opcion}
              onPress={abrirDatos}
            >

              <Text style={styles.opcionTexto}>
                Editar datos
              </Text>

              <Text style={styles.flecha}>›</Text>

            </Pressable>

            <View style={styles.linea} />

            <Pressable
              style={styles.opcion}
              onPress={() => router.push('/usuario/Favoritos')}
            >

              <Text style={styles.opcionTexto}>
                Mis favoritos
              </Text>

              <Text style={styles.flecha}>›</Text>

            </Pressable>

            <View style={styles.linea} />

            <Pressable
              style={styles.opcion}
              onPress={() => router.push('/usuario/Recompensas')}
            >

              <Text style={styles.opcionTexto}>
                Mis recompensas
              </Text>

              <Text style={styles.flecha}>›</Text>

            </Pressable>

          </View>

          <Pressable
            style={styles.botonCerrar}
            onPress={salir}
          >

            <Text style={styles.textoCerrar}>
              Cerrar sesión
            </Text>

          </Pressable>

        </View>

      </ScrollView>

      {/* modal para editar datos */}

      <Modal
        visible={modalDatos}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!guardando) setModalDatos(false);
        }}
      >

        <View style={styles.fondoModal}>

          <View style={styles.modal}>

            <Text style={styles.tituloModal}>
              Editar datos
            </Text>

            <Text style={styles.etiqueta}>
              Nombre completo
            </Text>

            <TextInput
              style={styles.input}
              value={nombre}
              onChangeText={setNombre}
              placeholder="Nombre"
              placeholderTextColor="#999999"
            />

            <Text style={styles.etiqueta}>
              Correo electrónico
            </Text>

            <TextInput
              style={styles.input}
              value={correo}
              onChangeText={setCorreo}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Correo"
              placeholderTextColor="#999999"
            />

            <Pressable
              style={styles.botonCerrar}
              onPress={editarDatos}
              disabled={guardando}
            >

              {guardando ? (

                <ActivityIndicator color="#FFFFFF" />

              ) : (

                <Text style={styles.textoCerrar}>
                  Guardar cambios
                </Text>

              )}

            </Pressable>

            <Pressable
              style={styles.botonCancelar}
              onPress={() => setModalDatos(false)}
              disabled={guardando}
            >

              <Text style={styles.textoAgregar}>
                Cancelar
              </Text>

            </Pressable>

          </View>

        </View>

      </Modal>

      {/* modal para administrar habilidades */}

      <Modal
        visible={modalHabilidad}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!guardando) setModalHabilidad(false);
        }}
      >

        <View style={styles.fondoModal}>

          <View style={styles.modal}>

            <Text style={styles.tituloModal}>

              {indice === -1
                ? 'Agregar habilidad'
                : 'Editar habilidad'}

            </Text>

            <TextInput
              style={styles.input}
              placeholder="Ejemplo: Java"
              placeholderTextColor="#999999"
              value={habilidad}
              onChangeText={setHabilidad}
              maxLength={50}
            />

            <Pressable
              style={styles.botonCerrar}
              onPress={guardarHabilidad}
              disabled={guardando}
            >

              {guardando ? (

                <ActivityIndicator color="#FFFFFF" />

              ) : (

                <Text style={styles.textoCerrar}>
                  Guardar habilidad
                </Text>

              )}

            </Pressable>

            {indice !== -1 && (

              <Pressable
                style={styles.botonEliminar}
                onPress={eliminarHabilidad}
                disabled={guardando}
              >

                <Text style={styles.textoEliminar}>
                  Eliminar habilidad
                </Text>

              </Pressable>

            )}

            <Pressable
              style={styles.botonCancelar}
              onPress={() => setModalHabilidad(false)}
              disabled={guardando}
            >

              <Text style={styles.textoAgregar}>
                Cancelar
              </Text>

            </Pressable>

          </View>

        </View>

      </Modal>

    </SafeAreaView>
  );
}

// estilos de la pantalla
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFEE4',
  },

  carga: {
    flex: 1,
    backgroundColor: '#FFFEE4',
    justifyContent: 'center',
    alignItems: 'center',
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
    padding: 18,
    paddingBottom: 30,
  },

  tarjetaPerfil: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    padding: 20,
    alignItems: 'center',
    elevation: 2,
  },

  avatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: '#F0E5F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  avatarTexto: {
    fontSize: 35,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  nombre: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  usuario: {
    fontSize: 12,
    color: '#777777',
    marginTop: 5,
  },

  estado: {
    backgroundColor: '#F0E5F1',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 6,
    marginTop: 12,
  },

  estadoTexto: {
    color: '#4D315C',
    fontSize: 11,
  },

  estadisticas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },

  tarjetaEstadistica: {
    width: '31%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    paddingVertical: 18,
    alignItems: 'center',
    elevation: 2,
  },

  numero: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  detalle: {
    fontSize: 11,
    color: '#777777',
    marginTop: 5,
  },

  seccion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4D315C',
    marginTop: 24,
    marginBottom: 13,
  },

  panel: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    padding: 17,
    elevation: 2,
  },

  descripcion: {
    fontSize: 12,
    color: '#777777',
    marginBottom: 15,
  },

  listaHabilidades: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },

  habilidad: {
    backgroundColor: '#F0E5F1',
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },

  habilidadTexto: {
    fontSize: 12,
    color: '#4D315C',
    fontWeight: 'bold',
  },

  botonAgregar: {
    borderWidth: 1,
    borderColor: '#4D315C',
    borderRadius: 25,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 20,
  },

  textoAgregar: {
    fontSize: 12,
    color: '#4D315C',
    fontWeight: 'bold',
  },

  opcion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },

  opcionTexto: {
    fontSize: 13,
    color: '#4D315C',
    fontWeight: 'bold',
  },

  flecha: {
    fontSize: 22,
    color: '#4D315C',
  },

  linea: {
    height: 1,
    backgroundColor: '#F0E5F1',
  },

  botonCerrar: {
    backgroundColor: '#4D315C',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 25,
  },

  textoCerrar: {
    fontSize: 12,
    color: '#FFFFFF',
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
    backgroundColor: '#FFFEE4',
    borderRadius: 20,
    padding: 25,
  },

  tituloModal: {
    fontSize: 21,
    color: '#4D315C',
    fontWeight: 'bold',
    marginBottom: 20,
  },

  etiqueta: {
    fontSize: 13,
    color: '#4D315C',
    marginBottom: 8,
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

  botonCancelar: {
    padding: 15,
    alignItems: 'center',
    marginTop: 5,
  },

  botonEliminar: {
    backgroundColor: '#FBE5E5',
    borderRadius: 25,
    padding: 13,
    alignItems: 'center',
    marginTop: 12,
  },

  textoEliminar: {
    color: '#B83B3B',
    fontSize: 12,
    fontWeight: 'bold',
  },

});