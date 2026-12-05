import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { obtenerSesion, obtenerUsuarios, cerrarSesion } from '../../servicios/usuarios';

// cursos de ejemplo
const cursos = [
  {
    id: 1,
    nombre: 'Curso de Cálculo',
    categoria: 'Matemáticas',
    duracion: '2 horas',
    creditos: 10
  },
  {
    id: 2,
    nombre: 'Aplicaciones Web',
    categoria: 'Programación',
    duracion: '3 horas',
    creditos: 15
  },
  {
    id: 3,
    nombre: 'Aplicaciones Móviles',
    categoria: 'Programación',
    duracion: '4 horas',
    creditos: 20
  },
  {
    id: 4,
    nombre: 'Base de Datos',
    categoria: 'Programación',
    duracion: '2 horas',
    creditos: 10
  }
];

export default function Home() {

  const router = useRouter();

  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  // consultar los datos de la cuenta
  useFocusEffect(
    useCallback(() => {

      cargarUsuario();

    }, [])
  );

  const cargarUsuario = async () => {

    try {

      const sesion = await obtenerSesion();

      if (!sesion) {
        router.replace('/usuario/Inicio');
        return;
      }

      if (sesion.rol === 'administrador') {
        router.replace('/administrador/Principal1');
        return;
      }

      const usuarios = await obtenerUsuarios();

      const cuenta = usuarios.find(
        item => item.id === sesion.id
      );

      if (!cuenta || cuenta.estado !== 'Activo') {
        await cerrarSesion();
        router.replace('/usuario/Inicio');
        return;
      }

      setUsuario({
        nombre: cuenta.nombre,
        correo: cuenta.correo,
        creditos: cuenta.creditos
      });

    } catch (error) {

      console.log(error);
      router.replace('/usuario/Inicio');

    } finally {

      setCargando(false);

    }
  };

  // cerrar la sesion actual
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

      <ScrollView showsVerticalScrollIndicator={false}>

        <View style={styles.encabezado}>

          <View style={styles.filaSuperior}>

            <View>
              <Text style={styles.titulo}>KRONA</Text>

              <Text style={styles.subtitulo}>
                Banco de Tiempo y Talento
              </Text>
            </View>

            <View style={styles.acciones}>

              <Pressable
                style={styles.botonIcono}
                onPress={() => router.push('/usuario/Favoritos')}
              >
                <Text style={styles.icono}>♡</Text>
              </Pressable>

              <Pressable
                style={styles.botonIcono}
                onPress={() => router.push('/usuario/PublicarServicio')}
              >
                <Text style={styles.icono}>+</Text>
              </Pressable>

            </View>

          </View>

          <View style={styles.creditos}>

            <Text style={styles.creditosEtiqueta}>
              Mis créditos disponibles
            </Text>

            <Text style={styles.creditosNumero}>
              {usuario.creditos} hrs
            </Text>

          </View>

        </View>

        <View style={styles.contenido}>

          <View style={styles.bienvenida}>

            <Text style={styles.bienvenidaTitulo}>
              ¡Bienvenido, {usuario.nombre}!
            </Text>

            <Text style={styles.bienvenidaTexto}>
              Aprende nuevas habilidades y comparte tus conocimientos.
            </Text>

          </View>

          <Text style={styles.seccion}>
            Mi espacio
          </Text>

          <View style={styles.menu}>

            <Pressable
              style={styles.opcion}
              onPress={() => router.push('/usuario/Perfil')}
            >
              <Text style={styles.opcionTexto}>
                Mi perfil
              </Text>
            </Pressable>

            <Pressable
              style={styles.opcion}
              onPress={() => router.push('/usuario/Cursos')}
            >
              <Text style={styles.opcionTexto}>
                Cursos
              </Text>
            </Pressable>

            <Pressable
              style={styles.opcion}
              onPress={() => router.push('/usuario/SolicitarServicio')}
            >
              <Text style={styles.opcionTexto}>
                Solicitar servicio
              </Text>
            </Pressable>

            <Pressable
              style={styles.opcion}
              onPress={() => router.push('/usuario/PublicarServicio')}
            >
              <Text style={styles.opcionTexto}>
                Publicar servicio
              </Text>
            </Pressable>

            <Pressable
              style={styles.opcion}
              onPress={() => router.push('/usuario/Recompensas')}
            >
              <Text style={styles.opcionTexto}>
                Recompensas
              </Text>
            </Pressable>

            <Pressable
              style={styles.opcion}
              onPress={() => router.push('/usuario/Favoritos')}
            >
              <Text style={styles.opcionTexto}>
                Favoritos
              </Text>
            </Pressable>

          </View>

          <View style={styles.filaSeccion}>

            <Text style={styles.seccion}>
              Cursos disponibles
            </Text>

            <Pressable
              onPress={() => router.push('/usuario/Cursos')}
            >
              <Text style={styles.verTodos}>
                Ver todos
              </Text>
            </Pressable>

          </View>

          {cursos.map((curso) => (

            <View key={curso.id} style={styles.tarjeta}>

              <Text style={styles.nombreCurso}>
                {curso.nombre}
              </Text>

              <Text style={styles.categoria}>
                {curso.categoria}
              </Text>

              <View style={styles.linea} />

              <View style={styles.filaDatos}>

                <View>

                  <Text style={styles.etiqueta}>
                    Duración
                  </Text>

                  <Text style={styles.valor}>
                    {curso.duracion}
                  </Text>

                </View>

                <View>

                  <Text style={styles.etiqueta}>
                    Costo
                  </Text>

                  <Text style={styles.valor}>
                    {curso.creditos} créditos
                  </Text>

                </View>

              </View>

              <Pressable
                style={styles.botonCurso}
                onPress={() => router.push({
                  pathname: '/usuario/SolicitarServicio',
                  params: {
                    id: curso.id,
                    nombre: curso.nombre,
                    categoria: curso.categoria,
                    duracion: curso.duracion,
                    creditos: curso.creditos
                  }
                })}
              >

                <Text style={styles.botonCursoTexto}>
                  Solicitar servicio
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
    padding: 22,
    paddingTop: 30,
    paddingBottom: 25,
  },

  filaSuperior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  titulo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  subtitulo: {
    fontSize: 11,
    color: '#EADCEB',
    marginTop: 5,
  },

  acciones: {
    flexDirection: 'row',
    gap: 8,
  },

  botonIcono: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: '#694A78',
    justifyContent: 'center',
    alignItems: 'center',
  },

  icono: {
    fontSize: 24,
    color: '#FFFFFF',
  },

  creditos: {
    backgroundColor: '#694A78',
    borderRadius: 15,
    padding: 17,
    marginTop: 22,
  },

  creditosEtiqueta: {
    fontSize: 12,
    color: '#EADCEB',
  },

  creditosNumero: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 6,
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
    padding: 18,
    elevation: 2,
  },

  bienvenidaTitulo: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  bienvenidaTexto: {
    fontSize: 12,
    color: '#777777',
    marginTop: 7,
    lineHeight: 19,
  },

  seccion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4D315C',
    marginTop: 23,
    marginBottom: 13,
  },

  menu: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  opcion: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    paddingVertical: 15,
    alignItems: 'center',
  },

  opcionTexto: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  filaSeccion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  verTodos: {
    fontSize: 11,
    color: '#4D315C',
    marginTop: 10,
  },

  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4D7E6',
    padding: 17,
    marginBottom: 14,
    elevation: 2,
  },

  nombreCurso: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4D315C',
  },

  categoria: {
    fontSize: 11,
    color: '#777777',
    marginTop: 5,
  },

  linea: {
    height: 1,
    backgroundColor: '#F0E5F1',
    marginVertical: 15,
  },

  filaDatos: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  etiqueta: {
    fontSize: 11,
    color: '#777777',
  },

  valor: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#4D315C',
    marginTop: 5,
  },

  botonCurso: {
    backgroundColor: '#4D315C',
    borderRadius: 25,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 18,
  },

  botonCursoTexto: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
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
    color: '#4D315C',
    fontWeight: 'bold',
    fontSize: 13,
  },

});