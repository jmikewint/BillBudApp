import 'react-native-gesture-handler'; // Must be at the top
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, Image, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Onboarding from './Onboarding';
import OnboardingFlow from './OnboardingFlow'; // Import your new onboarding flow
import { BlurView } from '@react-native-community/blur';


import { FontAwesome6 } from "@expo/vector-icons"
import HomeScreen from './HomeScreen';
import BillsScreen from './BillsScreen';
import InsightsScreen from './InsightsScreen';
import ProfileScreen from './ProfileScreen';
import SignInScreen from './SignInScreen'; // Import your sign-in screen
import Test from './test';



import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState, useEffect } from 'react';

import plus from './assets/plus.png'

const Tab = createBottomTabNavigator();

const Loading = () => {
  return (
    <View>
      <ActivityIndicator size="large" />
    </View>
  )

}


export default function App() {
  const [loading, setLoading] = useState(true);
  const [viewedOnboarding, setViewedOnboarding] = useState(false);
  const [showSignIn, setShowSignIn] = useState(false);
  const [showOnboardingFlow, setShowOnboardingFlow] = useState(false);

  const checkOnboarding = async () => {
    try {
      const value = await AsyncStorage.getItem('@viewedOnboarding')

      if (value !== null) {
        setViewedOnboarding(true)
      }
    } catch (err) {
      console.log('Error @checkOnboarding: ', err)

    } finally {
      setLoading(false)
    }
  }

  const clearOnboarding = async () => {
    try {
      await AsyncStorage.removeItem('@viewedOnboarding');
    } catch (err) {

    }

  }


  useEffect(() => {
    checkOnboarding();
  }, [])
  // Callback for onboarding finish
  const handleOnboardingFinish = () => {
    setShowSignIn(true);
  };

  // Callback for sign-in finish
  const handleSignIn = () => {
    setShowOnboardingFlow(true); // Show onboarding flow after sign-in
  };

  // Callback for onboarding flow finish
  const handleOnboardingFlowFinish = () => {
    setViewedOnboarding(true);      // <-- This shows the dashboard
    setShowOnboardingFlow(false);   // <-- This hides the onboarding flow
    setShowSignIn(false);           // <-- This hides the sign-in screen
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      {loading ? <Loading />
        : showOnboardingFlow ? (
          <OnboardingFlow onFinish={handleOnboardingFlowFinish} />
        )
          : showSignIn ? (
            <SignInScreen onSignIn={() => setShowOnboardingFlow(true)} />
          )
            : viewedOnboarding ? (
              <NavigationContainer>
                <Tab.Navigator screenOptions={{
                  animation: 'fade', // Use tabBarOptions for React Navigation 5.x and earlier
                  headerShown: false,
                  tabBarStyle: { // Styles for the tab bar container
                    backgroundColor: '#FFF9F5',
                    position: 'absolute',

                    borderRadius: 50,
                    bottom: 23,
                    width: 350,

                    paddingHorizontal: 20,
                    marginHorizontal: 20,
                    shadowColor: "#000000ff",
                    shadowOpacity: 0.4,
                    shadowOffset: {
                      width: 1,
                      height: 3,

                    },
                  },
                }}
                >

                  { }
                  <Tab.Screen name={"Home"} component={HomeScreen} options={{
                    tabBarLabel: ({ focused }) => (
                      <Text style={{
                        color: focused ? '#8FA870' : '#A68B7C', fontSize: 10,
                        bottom: -15, fontWeight: 'bold'
                      }}>
                        Home
                      </Text>
                    ),
                    tabBarIcon: ({ focused }) => (
                      <View style={{
                        position: 'absolute',

                        top: '50%'
                      }}>
                        <FontAwesome6 name="house" size={27} color={focused ? '#A3B18A' : '#A68B7C'}
                        ></FontAwesome6>
                      </View>

                    )
                  }}></Tab.Screen>

                  <Tab.Screen name={"Bills"} component={BillsScreen} options={{
                    tabBarLabel: ({ focused }) => (
                      <Text style={{
                        color: focused ? '#8FA870' : '#A68B7C', fontSize: 10,
                        bottom: -15, fontWeight: 'bold'
                      }}>
                        Bills
                      </Text>
                    ),
                    tabBarIcon: ({ focused }) => (
                      <View style={{
                        position: 'absolute',
                        top: '50%'
                      }}>
                        <FontAwesome6 name="receipt" size={27} color={focused ? '#A3B18A' : '#A68B7C'}></FontAwesome6>
                      </View>

                    )
                  }}></Tab.Screen>


                  {

                  }

                  <Tab.Screen name={"ActiveButton"} component={EmptyScreen} options={{
                    tabBarLabel: ({ focused }) => (
                      <Text style={{
                        color: focused ? '#8FA870' : '#A68B7C', fontSize: 9,
                        bottom: -24, fontWeight: 'bold'
                      }}>
                        Add New Bill
                      </Text>
                    ),
                    tabBarIcon: ({ focused }) => (

                      <TouchableOpacity onPress={clearOnboarding}>
                        <View style={{
                          width: 75,
                          height: 75,
                          backgroundColor: '#BF9B7B',
                          borderRadius: '50%',
                          justifyContent: 'center',
                          alignItems: 'center',
                          marginBottom: 0,

                          borderWidth: 9,
                          borderColor: "#FFF9F5",
                          borderStyle: 'solid'
                        }}>
                          <Image source={plus} style={{
                            width: 22,
                            height: 22,
                            tintColor: 'white',
                          }}></Image>
                        </View>
                      </TouchableOpacity>
                    )
                  }}></Tab.Screen>





                  <Tab.Screen name={"Insights"} component={InsightsScreen} options={{
                    tabBarLabel: ({ focused }) => (
                      <Text style={{
                        color: focused ? '#8FA870' : '#A68B7C', fontSize: 10,
                        bottom: -15, fontWeight: 'bold'
                      }}>
                        Insights
                      </Text>
                    ),
                    tabBarIcon: ({ focused }) => (
                      <View style={{
                        position: 'absolute',
                        top: '50%'
                      }}>
                        <FontAwesome6 name="chart-simple" size={27} color={focused ? '#A3B18A' : '#A68B7C'}></FontAwesome6>
                      </View>

                    )
                  }}></Tab.Screen>

                  <Tab.Screen name={"Profile"} component={ProfileScreen} options={{
                    tabBarLabel: ({ focused }) => (
                      <Text style={{
                        color: focused ? '#8FA870' : '#A68B7C', fontSize: 10,
                        bottom: -15, fontWeight: 'bold'
                      }}>
                        Profile
                      </Text>
                    ),
                    tabBarIcon: ({ focused }) => (
                      <View style={{
                        position: 'absolute',
                        top: '50%'
                      }}>
                        <FontAwesome6 name="user" size={27} color={focused ? '#A3B18A' : '#A68B7C'}></FontAwesome6>
                      </View>
                    )
                  }}></Tab.Screen>

                </Tab.Navigator>
              </NavigationContainer>
            ) : <Onboarding onFinish={() => setShowSignIn(true)} />}
    </View>

  );
}


function EmptyScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Home!</Text>
    </View>
  )

}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabBarLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'blue',
  },
});
