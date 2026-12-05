import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { obtenerSesion, obtenerUsuarios, cerrarSesion } from '../../servicios/usuarios';

// opciones del administrador
const opciones = [
  {
    id: 1,
    titulo: 'Panel administrativo',
    descripcion: 'Consulta los usuarios registrados.',
    boton: 'Abrir panel',
    ruta: '/administrador/Principal2'
  },
  {
    id: 2,
    titulo: 'Perfiles de usuario',
    descripcion: 'Administra las cuentas de los usuarios.',
    boton: 'Ver perfiles',
    ruta: '/administrador/PerfilesUsuario'
  },
  {
    id: 3,
    titulo: 'Categorías',
    descripcion: 'Gestiona las categorías de KRONA.',
    boton: 'Ver categorías',
    ruta: '/administrador/Categorias'
  },
  {
    id: 4,
    titulo: 'Supervisar servicios',
    descripcion: 'Revisa los servicios publicados.',
    boton: 'Supervisar',
    ruta: '/administrador/Supervisar'
  },
  {
    id: 5,
    titulo: 'Solicitudes',
    descripcion: 'Consulta las solicitudes de servicios.',
    boton: 'Ver solicitudes',
    ruta: '/administrador/Solicitar'
  },
  {
    id: 6,
    titulo: 'Reportes',
    descripcion: 'Consulta los reportes del sistema.',
    boton: 'Ver reportes',
    ruta: '/administrador/Reportes1'
  },
  {
    id: 7,
    titulo: 'Dashboard',
    descripcion: 'Consulta las estadísticas de KRONA.',
    boton: 'Ver estadísticas',
    ruta: '/administrador/Dashboard'
  },
  {
    id: 8,
    titulo: 'Calificaciones',
    descripcion: 'Consulta las evaluaciones de los usuarios.',
    boton: 'Ver calificaciones',
    ruta: '/administrador/Calificaciones'
  }
];

export default function Principal1() {

  const router = useRouter();

  const [administrador, setAdministrador] = useState(null);
  const [totalUsuarios, setTotalUsuarios] = useState(0);
  const [cargando, setCargando] = useState(true);

  // consultar los datos del administrador
  useFocusEffect(
    useCallback(() => {

      cargarDatos();

    }, [])
  );

  const cargarDatos = async () => {

    try {

      const sesion = await obtenerSesion();

      if (!sesion) {
        router.replace('/usuario/Inicio');
        return;
      }

      if (sesion.rol !== 'administrador') {
        router.replace('/usuario/Home');
        return;
      }

      setAdministrador(sesion);

      const usuarios = await obtenerUsuarios();

      setTotalUsuarios(usuarios.length);

    } catch (error) {

      console.log(error);
      router.replace('/usuario/Inicio');

    } finally {

      setCargando(false);

    }
  };

  // cerrar la sesion del administrador
  const salir = async () => {

    await cerrarSesion();

    router.replace('/usuario/Inicio');
  };

  if (cargando || !administrador) {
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

      <ScrollView showsVerticalScrollIndicator={false}>

        <View style={styles.encabezado}>

          <Text style={styles.titulo}>
            KRONA
          </Text>

          <Text style={styles.subtitulo}>
            Banco de Tiempo y Talento
          </Text>

          <Text style={styles.rol}>
            Administrador
          </Text>

        </View>

        <View style={styles.contenido}>

          <View style={styles.bienvenida}>

            <Text style={styles.bienvenidaTitulo}>
              Bienvenido, {administrador.nombre}
            </Text>

            <Text style={styles.bienvenidaTexto}>
              Gestiona los usuarios y servicios de KRONA.
            </Text>

          </View>

          <View style={styles.resumen}>

            <Text style={styles.resumenTexto}>
              Usuarios registrados
            </Text>

            <Text style={styles.resumenNumero}>
              {totalUsuarios}
            </Text>

          </View>

          <Text style={styles.seccion}>
            Administración
          </Text>

          {opciones.map((opcion) => (

            <View key={opcion.id} style={styles.tarjeta}>

              <Text style={styles.nombre}>
                {opcion.titulo}
              </Text>

              <Text style={styles.descripcion}>
                {opcion.descripcion}
              </Text>

              <Pressable
                style={styles.boton}
                onPress={() => router.push(opcion.ruta)}
              >

                <Text style={styles.botonTexto}>
                  {opcion.boton}
                </Text>

              </Pressable>

            </View>

          ))}

          <Pressable
            style={styles.botonSalir}
            onPress={salir}
          >

            <Text style={styles.textoSalir}>
              Cerrar sesión
            </Text>

          </Pressable>

        </View>

      </ScrollView>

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

  titulo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  subtitulo: {
    fontSize: 12,
    color: '#EADCEB',
    marginTop: 5,
  },

  rol: {
    color: '#FFFFFF',
    fontSize: 13,
    marginTop: 15,
    fontWeight: 'bold',
  },

  contenido: {
    padding: 18,
    paddingBottom: 30,
  },

  bienvenida: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    padding: 20,
    elevation: 2,
  },

  bienvenidaTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  bienvenidaTexto: {
    fontSize: 12,
    color: '#777777',
    marginTop: 7,
    lineHeight: 18,
  },

  resumen: {
    backgroundColor: '#4D315C',
    borderRadius: 16,
    padding: 20,
    marginTop: 18,
  },

  resumenTexto: {
    fontSize: 13,
    color: '#EADCEB',
  },

  resumenNumero: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 5,
  },

  seccion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4D315C',
    marginTop: 25,
    marginBottom: 15,
  },

  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    padding: 18,
    marginBottom: 15,
    elevation: 2,
  },

  nombre: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  descripcion: {
    fontSize: 12,
    color: '#777777',
    marginTop: 8,
    marginBottom: 18,
    lineHeight: 18,
  },

  boton: {
    backgroundColor: '#4D315C',
    borderRadius: 25,
    paddingVertical: 11,
    alignItems: 'center',
  },

  botonTexto: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  botonSalir: {
    borderWidth: 1.5,
    borderColor: '#4D315C',
    borderRadius: 25,
    padding: 13,
    alignItems: 'center',
    marginTop: 15,
  },

  textoSalir: {
    fontSize: 13,
    color: '#4D315C',
    fontWeight: 'bold',
  },

});