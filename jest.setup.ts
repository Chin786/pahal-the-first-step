/**
 * Jest setup — mocks for AsyncStorage and other platform-specific modules
 * Runs before each test file in node environment
 */

// Mock AsyncStorage with in-memory implementation (avoids window.localStorage error)
const asyncStorageData: Record<string, string | null> = {};
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem:     jest.fn((key: string, val: string) => { asyncStorageData[key] = val; return Promise.resolve(); }),
  getItem:     jest.fn((key: string) => Promise.resolve(asyncStorageData[key] ?? null)),
  removeItem:  jest.fn((key: string) => { delete asyncStorageData[key]; return Promise.resolve(); }),
  clear:       jest.fn(() => { Object.keys(asyncStorageData).forEach((k) => delete asyncStorageData[k]); return Promise.resolve(); }),
  getAllKeys:   jest.fn(() => Promise.resolve(Object.keys(asyncStorageData))),
  multiGet:    jest.fn((keys: string[]) => Promise.resolve(keys.map((k) => [k, asyncStorageData[k] ?? null]))),
  multiSet:    jest.fn((pairs: [string, string][]) => { pairs.forEach(([k, v]) => { asyncStorageData[k] = v; }); return Promise.resolve(); }),
  multiRemove: jest.fn((keys: string[]) => { keys.forEach((k) => delete asyncStorageData[k]); return Promise.resolve(); }),
}));

// Mock expo-location
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  getCurrentPositionAsync:           jest.fn().mockResolvedValue({ coords: { latitude: 28.6139, longitude: 77.209 } }),
  reverseGeocodeAsync:               jest.fn().mockResolvedValue([{ name: 'Test', city: 'Delhi', region: 'DL' }]),
  Accuracy:                          { High: 5 },
}));
