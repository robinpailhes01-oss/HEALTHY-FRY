// Dans les tests, le stockage du téléphone est remplacé par un stockage en mémoire.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
