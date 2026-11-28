module.exports = function (config) {
  config.set({
    frameworks: ["jasmine"],

    files: [
      {
        pattern: "spec/karma/**/*.spec.jsx",
        watched: false
      }
    ],

    preprocessors: {
      "spec/karma/**/*.spec.jsx": ["webpack"]
    },

    webpack: {
      mode: "development",
      module: {
        rules: [
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            use: {
              loader: "babel-loader"
            }
          }
        ]
      },
      resolve: {
        extensions: [".js", ".jsx"]
      }
    },

    plugins: [
      require("karma-jasmine"),
      require("karma-firefox-launcher"),
      require("karma-webpack")
    ],

    reporters: ["progress"],
    browsers: ["Firefox"],
    singleRun: true
  });
};
