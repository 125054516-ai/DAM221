import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, SafeAreaView, StyleSheet, Platform, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { registrarUsuario, iniciarSesion, guardarSesion } from '../../servicios/usuarios';

export default function Registro() {

  const router = useRouter();

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [cargando, setCargando] = useState(false);

  // mostrar mensajes en celular y web
  const mostrarMensaje = (mensaje) => {

    if (Platform.OS === 'web') {
      window.alert(mensaje);
    } else {
      Alert.alert('KRONA', mensaje);
    }
  };

  // validar y registrar usuario
  const registrar = async () => {

    if (!nombre.trim() || !correo.trim() || !contrasena || !confirmar) {

      mostrarMensaje('Completa todos los campos');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {

      mostrarMensaje('Ingresa un correo válido');
      return;
    }

    if (contrasena.length < 8) {

      mostrarMensaje('La contraseña debe tener mínimo 8 caracteres');
      return;
    }

    if (contrasena !== confirmar) {

      mostrarMensaje('Las contraseñas no coinciden');
      return;
    }

    setCargando(true);

    try {

      // guardar la nueva cuenta
      const resultado = await registrarUsuario(
        nombre,
        correo,
        contrasena
      );

      if (!resultado) {

        mostrarMensaje('El correo no está disponible');
        return;
      }

      // iniciar sesion automaticamente
      const usuario = await iniciarSesion(
        correo,
        contrasena
      );

      if (!usuario) {

        mostrarMensaje('Cuenta creada. Inicia sesión manualmente');

        router.replace('/usuario/Inicio');
        return;
      }

      // guardar la sesion del usuario
      await guardarSesion(usuario);

      mostrarMensaje('Cuenta creada correctamente');

      // entrar a la pantalla principal del usuario
      router.replace('/usuario/Home');

    } catch (error) {

      console.log(error);

      mostrarMensaje('Error al registrar el usuario');

    } finally {

      setCargando(false);

    }
  };

  return (
    <SafeAreaView style={styles.container}>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >

        <ScrollView
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          <View style={styles.encabezado}>

            <Text style={styles.titulo}>
              KRONA
            </Text>

            <Text style={styles.subtitulo}>
              BANCO DE TIEMPO Y TALENTO
            </Text>

            <Text style={styles.tituloRegistro}>
              Crear cuenta
            </Text>

          </View>

          <View style={styles.formulario}>

            <View style={styles.grupo}>

              <Text style={styles.etiqueta}>
                Nombre completo
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Ingresa tu nombre"
                placeholderTextColor="#888888"
                value={nombre}
                onChangeText={setNombre}
              />

            </View>

            <View style={styles.grupo}>

              <Text style={styles.etiqueta}>
                Correo electrónico
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Ingresa tu correo"
                placeholderTextColor="#888888"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={correo}
                onChangeText={setCorreo}
              />

            </View>

            <View style={styles.grupo}>

              <Text style={styles.etiqueta}>
                Contraseña
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Crea una contraseña"
                placeholderTextColor="#888888"
                secureTextEntry
                autoCapitalize="none"
                value={contrasena}
                onChangeText={setContrasena}
              />

            </View>

            <View style={styles.grupo}>

              <Text style={styles.etiqueta}>
                Confirmar contraseña
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Confirma tu contraseña"
                placeholderTextColor="#888888"
                secureTextEntry
                autoCapitalize="none"
                value={confirmar}
                onChangeText={setConfirmar}
              />

            </View>

            <Pressable
              style={styles.boton}
              onPress={registrar}
              disabled={cargando}
            >

              {cargando ? (

                <ActivityIndicator color="#FFFFFF" />

              ) : (

                <Text style={styles.textoBoton}>
                  Registrarse
                </Text>

              )}

            </Pressable>

            <Pressable
              onPress={() => router.replace('/usuario/Inicio')}
            >

              <Text style={styles.enlace}>
                ¿Ya tienes cuenta? Inicia sesión
              </Text>

            </Pressable>

          </View>

        </ScrollView>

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

  contenido: {
    flexGrow: 1,
    justifyContent: 'space-around',
    paddingHorizontal: 30,
    paddingVertical: 25,
  },

  encabezado: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 25,
  },

  titulo: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#4D315C',
    letterSpacing: 3,
  },

  subtitulo: {
    fontSize: 11,
    color: '#4D315C',
    marginTop: 5,
    textAlign: 'center',
  },

  tituloRegistro: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#4D315C',
    marginTop: 30,
  },

  formulario: {
    width: '100%',
    gap: 20,
  },

  grupo: {
    width: '100%',
  },

  etiqueta: {
    fontSize: 14,
    color: '#4D315C',
    marginBottom: 7,
    marginLeft: 8,
  },

  input: {
    width: '100%',
    height: 45,
    borderWidth: 1.5,
    borderColor: '#4D315C',
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    color: '#4D315C',
    fontSize: 14,
  },

  boton: {
    backgroundColor: '#4D315C',
    borderRadius: 25,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 15,
  },

  textoBoton: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  enlace: {
    color: '#4D315C',
    fontSize: 13,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },

});