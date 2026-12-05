import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, SafeAreaView, StyleSheet, Platform, Image, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { iniciarSesion as validarUsuario, guardarSesion } from '../../servicios/usuarios';

export default function Inicio() {

  const router = useRouter();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);

  // mostrar mensajes en celular y web
  const mostrarMensaje = (mensaje) => {

    if (Platform.OS === 'web') {
      window.alert(mensaje);
    } else {
      Alert.alert('KRONA', mensaje);
    }
  };

  // validar el inicio de sesion
  const iniciarSesion = async () => {

    const email = correo.trim().toLowerCase();

    if (!email || !contrasena) {

      mostrarMensaje('Completa todos los campos');
      return;
    }

    setCargando(true);

    try {

      const usuario = await validarUsuario(
        email,
        contrasena
      );

      if (!usuario) {

        mostrarMensaje('Correo o contraseña incorrectos');
        return;
      }

      // guardar los datos de la cuenta
      await guardarSesion(usuario);

      // navegar dependiendo del rol
      if (usuario.rol === 'administrador') {

        router.replace('/administrador/Principal1');

      } else {

        router.replace('/usuario/Home');

      }

    } catch (error) {

      mostrarMensaje('Error al iniciar sesión');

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

            <Image
              source={require('../../assets/logo_krona.jpeg')}
              style={styles.logo}
              resizeMode="contain"
            />

          </View>

          <View style={styles.formulario}>

            <View style={styles.grupo}>

              <TextInput
                style={styles.input}
                placeholder="Correo electrónico"
                placeholderTextColor="#888888"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={correo}
                onChangeText={setCorreo}
              />

              <Text style={styles.etiqueta}>
                Correo
              </Text>

            </View>

            <View style={styles.grupo}>

              <TextInput
                style={styles.input}
                placeholder="Contraseña"
                placeholderTextColor="#888888"
                secureTextEntry
                autoCapitalize="none"
                value={contrasena}
                onChangeText={setContrasena}
              />

              <Text style={styles.etiqueta}>
                Contraseña
              </Text>

            </View>

            <Pressable
              style={styles.boton}
              onPress={iniciarSesion}
              disabled={cargando}
            >

              {cargando ? (

                <ActivityIndicator color="#FFFFFF" />

              ) : (

                <Text style={styles.textoBoton}>
                  Iniciar sesión
                </Text>

              )}

            </Pressable>

          </View>

          <View style={styles.registro}>

            <Text style={styles.textoRegistro}>
              ¿Eres nuevo?
            </Text>

            <Pressable
              onPress={() => router.push('/usuario/Registro')}
            >

              <Text style={styles.enlace}>
                Regístrate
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
    paddingVertical: 35,
  },

  encabezado: {
    alignItems: 'center',
    marginTop: 20,
  },

  logo: {
    width: 250,
    height: 190,
    alignSelf: 'center',
  },

  formulario: {
    width: '100%',
    alignItems: 'center',
    gap: 35,
  },

  grupo: {
    width: '100%',
  },

  input: {
    width: '100%',
    height: 43,
    borderWidth: 1.5,
    borderColor: '#4D315C',
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    fontSize: 14,
    color: '#4D315C',
  },

  etiqueta: {
    fontSize: 12,
    color: '#222222',
    marginLeft: 7,
    marginTop: 4,
  },

  boton: {
    backgroundColor: '#4D315C',
    paddingHorizontal: 25,
    paddingVertical: 11,
    borderRadius: 25,
    alignItems: 'center',
    minWidth: 140,
  },

  textoBoton: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
  },

  registro: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },

  textoRegistro: {
    fontSize: 13,
    color: '#4D315C',
  },

  enlace: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#4D315C',
    textDecorationLine: 'underline',
  },

});