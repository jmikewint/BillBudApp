import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image } from "react-native";
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google'

//ios 
WebBrowser.maybeCompleteAuthSession();


export default function SignInScreen({ onSignIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      {/* Top squiggle */}
   

      {/* Logo */}
      <View style={styles.logoContainer}>
        <Image source={require("./assets/bud-logo.png")} style={styles.logoIcon} resizeMode="contain" />
        <Text style={styles.logoText}>
          <Text style={styles.logoBud}>Bill</Text>
          <Text style={styles.logoBud2}> Bud</Text>
        </Text>
      </View>

      {/* Email Input */}
      <View style={styles.inputGroup}>
        <View style={styles.inputLabelRow}>
          <Image source={require("./assets/email-icon.png")} style={styles.inputIcon} />
          <Text style={styles.inputLabel}>Email Address:</Text>
        </View>
        <View style={styles.inputBox}>
          <TextInput
            style={styles.input}
            placeholder="example@gmail.com"
            placeholderTextColor="#A68B7C"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
      </View>

      {/* Password Input */}
      <View style={styles.inputGroup}>
        <View style={styles.inputLabelRow}>
          <Image source={require("./assets/lock-icon.png")} style={styles.inputIcon} />
          <Text style={styles.inputLabel}>Password:</Text>
        </View>
        <View style={styles.inputBox}>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#A68B7C"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <TouchableOpacity>
            <Image source={require("./assets/eye-icon.png")} style={styles.eyeIcon} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.forgotBtn}>
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>
      </View>

      {/* Sign In Button */}
      <TouchableOpacity onPress={onSignIn} style={styles.bigButton}>
        <Text style={styles.buttonText}>Sign In</Text>
      </TouchableOpacity>

      {/* Or divider */}
      <View style={styles.dividerRow}>
        <View style={styles.divider} />
        <Text style={styles.orText}>or sign in with</Text>
        <View style={styles.divider} />
      </View>

      {/* Social Buttons */}
      <View style={styles.socialRow}>
        <TouchableOpacity style={styles.socialBtn} >
          <Image source={require("./assets/facebook-icon.png")} style={styles.socialIcon} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialBtn} onPress={() => promptAsync()}>
          <Image source={require("./assets/google-icon.png")} style={styles.socialIcon} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialBtn}>
          <Image source={require("./assets/apple-icon.png")} style={styles.socialIcon} />
        </TouchableOpacity>
      </View>

      {/* Sign up link */}
      <View style={styles.signupRow}>
        <Text style={styles.signupText}>Don't have an account? </Text>
        <TouchableOpacity>
          <Text style={styles.signupLink}>Sign up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF9F5",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 24,
    paddingTop: 0,
  },
  squiggleTopLeft: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 160,
    height: 110,
    zIndex: 2,
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 90,
    marginBottom: 36,
  },
  logoIcon: {
    width: 48,
    height: 48,
    marginBottom: 2,
  },
  logoText: {
    fontSize: 38,
    fontWeight: "bold",
    color: "#7A5547",
    textShadowColor: "#000000ff",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 1,
    letterSpacing: 1,
  },
  logoBud: {
    color: "#7A5547",
  },
  logoBud2: {
    color: "#7A5547",
  },
  inputGroup: {
    width: "100%",
    marginBottom: 18,
  },
  inputLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    marginLeft: 4,
  },
  inputIcon: {
    width: 22,
    height: 22,
    marginRight: 8,
    tintColor: "#7A5547",
  },
  inputLabel: {
    fontSize: 16,
    color: "#7A5547",
    fontWeight: "bold",
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    width: "100%",
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#fff",
    paddingVertical: 8,
    letterSpacing: 0.5,
  },
  eyeIcon: {
    width: 22,
    height: 22,
    tintColor: "#fff",
    marginLeft: 8,
  },
  forgotBtn: {
    alignSelf: "flex-end",
    marginTop: 4,
    marginRight: 8,
  },
  forgotText: {
    fontSize: 13,
    color: "#A68B7C",
    fontWeight: "bold",
    opacity: 0.7,
  },
  bigButton: {
    backgroundColor: "#A3B18A",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    width: "100%",
    marginTop: 10,
    marginBottom: 18,
    elevation: 2,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginVertical: 18,
  },
  divider: {
    flex: 1,
    height: 1.5,
    backgroundColor: "#E3CDB6",
    borderRadius: 1,
  },
  orText: {
    marginHorizontal: 12,
    color: "#BFA08A",
    fontWeight: "bold",
    fontSize: 14,
    opacity: 0.8,
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    marginBottom: 18,
  },
  socialBtn: {
    backgroundColor: "#FFF9F5",
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#7A5547",
  },
  socialIcon: {
    width: 28,
    height: 28,
    resizeMode: "contain",
  },
  signupRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 18,
  },
  signupText: {
    color: "#BFA08A",
    fontSize: 15,
    fontWeight: "bold",
    opacity: 0.8,
  },
  signupLink: {
    color: "#A68B7C",
    fontSize: 15,
    fontWeight: "bold",
    marginLeft: 2,
    textDecorationLine: "underline",
  },
});