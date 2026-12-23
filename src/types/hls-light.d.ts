// The package exports its light build but does not ship separate declarations.
// It uses the same public playback API as the full Hls class.
declare module 'hls.js/light' {
  import Hls from 'hls.js';
  export default Hls;
}
