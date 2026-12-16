module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo ya añade react-native-worklets/plugin (Reanimated 4): no repetirlo aquí
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
