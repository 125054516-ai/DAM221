import React, { useState, useCallback } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack, Redirect, useFocusEffect, usePathname } from 'expo-router';
import { obtenerSesion } from '../servicios/usuarios';

export default function Proteccion({ rol }) {

  const pathname = usePathname();

  const [sesion, setSesion] = useState(null);
  const [rutaValidada, setRutaValidada] = useState(null);

  // comprobar la sesion al cambiar de pantalla
  useFocusEffect(
    useCallback(() => {

      let activo = true;

      const validar = async () => {

        try {

          const datos = await obtenerSesion();

          if (activo) {
            setSesion(datos);
            setRutaValidada(pathname);
          }

        } catch (error) {

          if (activo) {
            setSesion(null);
            setRutaValidada(pathname);
          }

        }
      };

      validar();

      return () => {
        activo = false;
      };

    }, [pathname])
  );

  // permitir las pantallas publicas
  if (
    pathname === '/usuario/Inicio' ||
    pathname === '/usuario/Registro'
  ) {
    return <Stack screenOptions={{ headerShown: false }} />;
  }

  // esperar la validacion
  if (rutaValidada !== pathname) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color="#4D315C"
        />
      </View>
    );
  }

  // comprobar que exista una sesion
  if (!sesion) {
    return <Redirect href="/usuario/Inicio" />;
  }

  // comprobar el rol de la cuenta
  if (sesion.rol !== rol) {

    if (sesion.rol === 'administrador') {
      return <Redirect href="/administrador/Principal1" />;
    }

    return <Redirect href="/usuario/Home" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}

// estilos
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFEE4',
    justifyContent: 'center',
    alignItems: 'center',
  },

});