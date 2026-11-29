import { useEffect, useRef, useState } from 'react';
import { Music2, Pause, Play, Upload } from 'lucide-react';
import { dbToGain, makeLoopBuffer } from '../lib/audio.js';
export default function LocalAudio() {
  const audio = useRef({}); const [playing, setPlaying] = useState(false); const [name, setName] = useState('Your own soundtrack'); const [db, setDb] = useState(-30); const [message, setMessage] = useState('Choose a local audio file. It stays on this device.'); const [busy, setBusy] = useState(false);
  useEffect(() => () => { audio.current.context?.close(); }, []);
  async function choose(event) {
    const file = event.target.files?.[0]; event.target.value = ''; if (!file) return;
    if (file.size > 50_000_000) { setMessage('Choose an audio file smaller than 50 MB.'); return; }
    setBusy(true); setPlaying(false);
    try { await audio.current.context?.close(); const context = new AudioContext(); audio.current = { context }; const decoded = await context.decodeAudioData(await file.arrayBuffer()); const source = context.createBufferSource(); source.buffer = makeLoopBuffer(context, decoded); source.loop = true; source.playbackRate.value = 0.97; const low = context.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 160; low.gain.value = 2; const gain = context.createGain(); gain.gain.value = dbToGain(db); source.connect(low).connect(gain).connect(context.destination); await context.suspend(); source.start(); audio.current = { context, gain, source }; setName(file.name); setMessage('Ready. Press play to listen.'); }
    catch { setMessage('That audio file could not be opened. Try another file.'); await audio.current.context?.close(); audio.current = {}; }
    finally { setBusy(false); }
  }
  async function toggle() { try { if (playing) await audio.current.context.suspend(); else await audio.current.context.resume(); setPlaying(!playing); } catch { setMessage('Playback is unavailable. Choose the file again.'); } }
  return <details className="audio-menu"><summary aria-label="Soundtrack settings"><Music2 size={18} /><span>Sound</span></summary><div className="audio-popover"><span className="eyebrow">LOCAL FREQUENCIES</span><h3>{name}</h3><p className="subtle" role="status">{busy ? 'Preparing seamless loop…' : message}</p><div className="row"><label className="button secondary"><Upload size={16} /> Choose audio<input className="sr-only" type="file" accept="audio/*" onChange={choose} disabled={busy} /></label><button className="icon-button" aria-label={playing ? 'Pause audio' : 'Play audio'} disabled={!audio.current.source || busy} onClick={toggle}>{playing ? <Pause /> : <Play />}</button></div><label className="volume-label">Output gain <output>{db} dB</output><input type="range" aria-label="Audio output gain" min="-48" max="-18" value={db} onChange={event => { const value = Number(event.target.value); setDb(value); if (audio.current.gain) audio.current.gain.gain.setTargetAtTime(dbToGain(value), audio.current.context.currentTime, 0.1); }} /></label></div></details>;
}
