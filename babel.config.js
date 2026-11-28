module.exports = function(api) {
  api.cache(true);
  // Check if running for web via caller or env
  const isWeb = api.caller?.((c) => c?.name === 'metro-web') || 
                process.env.EXPO_PLATFORM === 'web' ||
                process.argv.some(arg => arg.includes('web'));
  
  const plugins = [
    'react-native-reanimated/plugin',
    ['module-resolver', {
      root: ['.'],
      alias: { '@': './src' },
    }],
  ];

  // Decorators plugin only for native
  if (!isWeb) {
    plugins.unshift(['@babel/plugin-proposal-decorators', { version: '2023-05' }]);
  }

  return {
    presets: ['babel-preset-expo'],
    plugins,
  };
};
