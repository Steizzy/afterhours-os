export const DEFAULT_MUSIC_DB = -30;
export const MUSIC_PLAYBACK_RATE = 0.97;
export function dbToGain(db) { return Math.pow(10, Math.min(-18, Math.max(-48, db)) / 20); }

// Overlap the decoded tail with the beginning. The final loop sample then joins
// its actual adjacent source sample at the start, rather than an MP3 boundary.
export function makeLoopSamples(channels, sampleRate, crossfadeSeconds = 2.5) {
  if (!channels.length || !channels[0].length) throw new Error('Audio has no samples.');
  const length = Math.min(...channels.map(channel => channel.length));
  const overlap = Math.min(Math.round(sampleRate * crossfadeSeconds), Math.floor(length / 4));
  if (overlap < 2) return channels.map(channel => new Float32Array(channel));
  const outputLength = length - overlap;
  return channels.map(channel => {
    const output = new Float32Array(outputLength);
    output.set(channel.subarray(overlap, length));
    for (let i = 0; i < overlap; i++) {
      const progress = i / (overlap - 1);
      // Equal-gain mixing avoids a +3 dB rise when the music is correlated.
      const weight = 0.5 - 0.5 * Math.cos(Math.PI * progress);
      output[outputLength - overlap + i] = channel[length - overlap + i] * (1 - weight) + channel[i] * weight;
    }
    return output;
  });
}

export function makeLoopBuffer(context, decoded) {
  const channels = Array.from({ length: decoded.numberOfChannels }, (_, i) => decoded.getChannelData(i));
  const loop = makeLoopSamples(channels, decoded.sampleRate);
  const buffer = context.createBuffer(loop.length, loop[0].length, decoded.sampleRate);
  loop.forEach((samples, i) => buffer.copyToChannel(samples, i));
  return buffer;
}
