import {Stack} from 'expo-router';
import { Platform, View, Text } from 'react-native';

export default function RootLayout(){
    if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Aplicacion disponible solo en dispositivos moviles</Text>
        </View>
    );
}
    return <Stack screenOptions={{headerShown:false}}/>
}
