/**
 * VoiceAssist - React Native prototype
 * Entry point for the React Native application
 */

import {AppRegistry} from 'react-native';
import VoiceAssistApp from './App';
import {name as appName} from './app.json';

// Register the main app component
AppRegistry.registerComponent(appName, () => VoiceAssistApp);
