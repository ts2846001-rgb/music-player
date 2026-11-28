module.exports = function(api) {
  api.cache(true);
  const isWeb = process.env.EXPO_PLATFORM === 'web';
  
  const plugins = [
    'react-native-reanimated/plugin',
    ['module-resolver', {
      root: ['.'],
      alias: { '@': './src' },
    }],
  ];

  // Decorators plugin only for native (not web)
  if (!isWeb) {
    plugins.unshift(['@babel/plugin-proposal-decorators', { version: '2023-05' }]);
  }

  return {
    presets: ['babel-preset-expo'],
    plugins,
  };
};
