// Polyfills MUST be imported first
import 'fast-text-encoding';
import 'react-native-get-random-values';
import { Buffer } from 'buffer';

// Make Buffer available globally
global.Buffer = Buffer;

// Then import Expo Router
import 'expo-router/entry';
