import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Linking, Alert } from 'react-native';

export default function App() {
  const [callbackUrl, setCallbackUrl] = useState('');
  const [name, setName] = useState('John Doe');
  const [age, setAge] = useState('30');
  const [dob, setDob] = useState('1994-05-12');
  const [gender, setGender] = useState('male'); // male or female
  const [debugLog, setDebugLog] = useState('Waiting for deep link...');

  useEffect(() => {
    // Handle deep link if app was closed
    const getInitialURL = async () => {
      const url = await Linking.getInitialURL();
      if (url) processUrl(url);
    };
    getInitialURL();

    // Handle deep link if app is already open in background
    const subscription = Linking.addEventListener('url', ({ url }) => {
      processUrl(url);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const processUrl = (url) => {
    try {
      setDebugLog('Received URL: ' + url);
      // Example url: mynumberinno://scan?callback=rakuraku%3A%2F%2Fnfc-callback%3FsessionId%3D123
      
      // Basic manual parse for the 'callback' query parameter
      const callbackMatch = url.match(/callback=([^&]+)/);
      
      if (callbackMatch && callbackMatch[1]) {
        const decodedCallback = decodeURIComponent(callbackMatch[1]);
        setCallbackUrl(decodedCallback);
        setDebugLog('Extracted Callback: ' + decodedCallback);
      } else {
        setDebugLog('No callback found in URL: ' + url);
      }
    } catch (e) {
      setDebugLog('Error parsing URL: ' + e.message);
    }
  };

  const handleSubmit = () => {
    if (!callbackUrl) {
      Alert.alert('Error', 'No callback URL was provided via Deep Link. Cannot redirect.');
      return;
    }

    const encodedName = encodeURIComponent(name);
    const encodedAge = encodeURIComponent(age);
    const encodedDob = encodeURIComponent(dob);
    const encodedGender = encodeURIComponent(gender);

    const separator = callbackUrl.includes('?') ? '&' : '?';
    const finalUrl = `${callbackUrl}${separator}name=${encodedName}&age=${encodedAge}&dob=${encodedDob}&gender=${encodedGender}`;

    setDebugLog('Redirecting to: ' + finalUrl);
    
    // Trigger OS deep link to return to the original app (or browser PWA)
    Linking.openURL(finalUrl).catch(err => {
      Alert.alert('Failed to return', err.message);
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mock NFC Native App</Text>
      
      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <Text style={styles.label}>Age</Text>
        <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" />

        <Text style={styles.label}>DOB (YYYY-MM-DD)</Text>
        <TextInput style={styles.input} value={dob} onChangeText={setDob} />

        <Text style={styles.label}>Gender (male/female)</Text>
        <TextInput style={styles.input} value={gender} onChangeText={setGender} />

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Submit & Return</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.debugLabel}>Debug Log:</Text>
      <Text style={styles.debugText}>{debugLog}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333'
  },
  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
    elevation: 3, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  label: {
    fontWeight: '600',
    marginBottom: 5,
    color: '#555'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 4,
    marginBottom: 15,
    fontSize: 16
  },
  button: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 4,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold'
  },
  debugLabel: {
    marginTop: 30,
    fontWeight: 'bold',
    color: '#888'
  },
  debugText: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  }
});
