/** Babel config — handles both Expo (dev/prod) and Jest (test) environments */
module.exports = function (api) {
  const isTest = process.env.NODE_ENV === 'test';
  api.cache(!isTest);

  if (isTest) {
    return {
      presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        '@babel/preset-typescript',
      ],
      plugins: [
        [
          'module-resolver',
          {
            root: ['.'],
            alias: {
              '@':           './src',
              '@features':   './src/features',
              '@components': './src/components',
              '@hooks':      './src/hooks',
              '@store':      './src/store',
              '@api':        './src/api',
              '@constants':  './src/constants',
              '@utils':      './src/utils',
              '@theme':      './src/theme',
              '@types':      './src/types',
              '@providers':  './src/providers',
              '@assets':     './assets',
            },
          },
        ],
      ],
    };
  }

  // Expo (non-test) config
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
    ],
    plugins: [
      [
        'module-resolver',
        {
          root: ['.'],
          alias: {
            '@':           './src',
            '@features':   './src/features',
            '@components': './src/components',
            '@hooks':      './src/hooks',
            '@store':      './src/store',
            '@api':        './src/api',
            '@constants':  './src/constants',
            '@utils':      './src/utils',
            '@theme':      './src/theme',
            '@types':      './src/types',
            '@providers':  './src/providers',
            '@assets':     './assets',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
