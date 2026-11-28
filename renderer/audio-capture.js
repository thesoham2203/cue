/* Shared AudioWorklet + ScriptProcessor PCM capture pipeline for mic and system audio. */
(function (root) {
  async function createPcmPipeline(mediaStream, onPcm, label) {
    const ctx = new AudioContext({ sampleRate: 16000 });
    cue.log(`${label} AudioContext sampleRate=${ctx.sampleRate}`);

    let workletNode = null;
    try {
      await ctx.audioWorklet.addModule('audio-worklet-processor.js');
      const source = ctx.createMediaStreamSource(mediaStream);
      workletNode = new AudioWorkletNode(ctx, 'cue-audio-processor');
      workletNode.port.onmessage = (e) => onPcm(e.data);
      source.connect(workletNode);
      cue.log(`${label} AudioWorklet processor attached`);
    } catch (workletErr) {
      cue.log(`${label} AudioWorklet failed, falling back to ScriptProcessor: ${workletErr.message}`);
      const node = ctx.createMediaStreamSource(mediaStream);
      const proc = ctx.createScriptProcessor(4096, 1, 1);
      const sink = ctx.createGain();
      sink.gain.value = 0;
      node.connect(proc);
      proc.connect(sink);
      sink.connect(ctx.destination);
      proc.onaudioprocess = (e) => {
        const f = e.inputBuffer.getChannelData(0);
        const out = new Int16Array(f.length);
        for (let i = 0; i < f.length; i++) {
          const s = Math.max(-1, Math.min(1, f[i]));
          out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        onPcm(out.buffer);
      };
      workletNode = { _legacy: true, proc, node, sink };
    }

    return {
      stop() {
        if (workletNode) {
          if (workletNode._legacy) {
            workletNode.proc.disconnect();
            workletNode.proc.onaudioprocess = null;
            workletNode.node.disconnect();
            workletNode.sink.disconnect();
          } else {
            workletNode.disconnect();
          }
          workletNode = null;
        }
        try { ctx.close(); } catch (_e) { /* already closed */ }
      }
    };
  }

  root.CueAudioCapture = { createPcmPipeline };
})(window);
