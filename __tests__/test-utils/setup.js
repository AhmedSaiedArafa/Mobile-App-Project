// Global Jest setup for SwiftFlow React Native tests

// Enable React act() environment for all tests
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => {
  const inset = { top: 0, right: 0, bottom: 0, left: 0 };
  return {
    SafeAreaProvider: ({ children }) => children,
    SafeAreaView: ({ children }) => children,
    useSafeAreaInsets: () => inset,
  };
});

// Mock @expo/vector-icons
jest.mock('@expo/vector-icons', () => {
  const { Text } = require('react-native');
  const Icon = ({ name, ...props }) => <Text {...props}>{name}</Text>;
  return { Ionicons: Icon, MaterialIcons: Icon, FontAwesome: Icon };
});

// Mock nativewind vars
jest.mock('nativewind', () => ({
  vars: (v) => v,
  cssInterop: () => {},
  remapProps: () => {},
}));

// Silence the console warnings in tests
const originalWarn = console.warn;
console.warn = (...args) => {
  if (typeof args[0] === 'string' && args[0].includes('NativeWind')) return;
  originalWarn.call(console, ...args);
};
