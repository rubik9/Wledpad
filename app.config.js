export default ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    // esto modifica AndroidManifest para permitir HTTP
    usesCleartextTraffic: true,
  },
});
