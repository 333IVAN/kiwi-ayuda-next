require("@babel/register")({
  extensions: [".js", ".jsx"],
  ignore: [/node_modules/],
  configFile: "./babel.config.json",
});
