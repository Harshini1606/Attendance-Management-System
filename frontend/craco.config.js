// craco.config.js
module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.module.rules = webpackConfig.module.rules.map(rule => {
        if (
          rule.enforce === 'pre' &&
          rule.use &&
          rule.use.loader &&
          rule.use.loader.includes('source-map-loader')
        ) {
          rule.exclude = /node_modules\/html5-qrcode/;
        }
        return rule;
      });
      return webpackConfig;
    },
  },
};
