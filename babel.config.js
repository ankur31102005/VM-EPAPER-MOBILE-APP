module.exports = {
  presets: ['babel-preset-expo'],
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
    // reanimated plugin MUST be last (same config the working release APK used)
    'react-native-reanimated/plugin',
  ],
};
