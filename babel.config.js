module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./'],
        extensions: ['.ts', '.tsx', '.js', '.jsx', '.json', '.png', '.jpg', '.jpeg', '.svg', '.webp'],
        alias: {
          '@': './src',
          '@components': './src/components',
          '@screens': './src/screens',
          '@services': './src/services',
          '@theme': './src/theme',
          '@hooks': './src/hooks',
          '@context': './src/context',
          '@constants': './src/constants',
          '@utils': './src/utils',
          '@navigation': './src/navigation',
          '@app-types': './src/types',
        },
      },
    ],
    // reanimated plugin MUST be last
    'react-native-reanimated/plugin',
  ],
};
