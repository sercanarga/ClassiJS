export default {
  multipass: true,
  js2svg: {
    eol: "lf",
    finalNewline: true,
    pretty: false,
  },
  plugins: [
    {
      name: "preset-default",
    },
    "sortAttrs",
  ],
};
