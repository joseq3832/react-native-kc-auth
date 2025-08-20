module.exports = {
  // Configuración básica
  arrowParens: 'avoid',
  singleQuote: true,
  trailingComma: 'all',

  // Configuración adicional para React Native
  semi: true,
  tabWidth: 2,
  useTabs: false,
  printWidth: 80,
  bracketSpacing: true,
  bracketSameLine: false,
  endOfLine: 'lf',

  // Configuración para JSX
  jsxSingleQuote: true,

  // Archivos específicos
  overrides: [
    {
      files: '*.json',
      options: {
        printWidth: 200,
      },
    },
  ],
};
