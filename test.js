import * as React from 'react';
import {StatusBar} from "expo-status-bar";
import { StyleSheet, Text, View, Button, Image, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google'


WebBrowser.maybeCompleteAuthSession();



export default function Test(){
  const [userInfo, setUserInfo] = React.useState(null);
  const [request, response, promptAsync] = Google.useAuthRequest({
    // request standard OpenID scopes so we can fetch profile/email
    scopes: ['openid', 'profile', 'email'],
    iosClientId: "124754153161-3hujrakjaklkmbtf3pasapflpai2r8mh.apps.googleusercontent.com",
    webClientId: "124754153161-kjq5veirl8764l5eqlnb229bu0aukn3o.apps.googleusercontent.com",
    androidClientId: '124754153161-ct9ft27gmcp03p69l6ktq7vjbcpvohi3.apps.googleusercontent.com',
  })

  

  return (
    <View style={styles.container}>
        <Text>Code with Beta</Text>
        <Button title="Sign in with Google" onPress={() => promptAsync()}/>
        <StatusBar style='auto'/>
    </View>
  )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center"
    },

});