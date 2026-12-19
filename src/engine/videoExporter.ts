import { fmtTime } from './utils';
import type { MakeoverConfig, StudioSettings } from './library';
import type { TimelineStep } from './faceEngine';
import { TimelineEngine, AnimationEngine } from './timelineAndRender';
import { AudioManager } from './audioManager';

declare global {
  interface Window {
    Mp4Muxer?: {
      ArrayBufferTarget: new () => { buffer: ArrayBuffer };
      Muxer: new (opts: Record<string, unknown>) => {
        addVideoChunk: (chunk: unknown, meta?: unknown) => void;
        addAudioChunk: (chunk: unknown, meta?: unknown) => void;
        finalize: () => void;
      };
    };
  }
}

export interface ExportProgressFn {
  (phase: 'audio' | 'video' | 'final' | 'done', frac: number, detail: string, eta?: number): void;
}

export const VideoExporter = {
  busy: false,
  cancelled: false,
  lastBlob: null as Blob | null,
  lastUrl: null as string | null,
  lastName: '',

  async pickAvcConfig(w: number, h: number, fps: number, bitrate: number) {
    const codecs = ['avc1.42003E', 'avc1.4D003E', 'avc1.64003E'];
    for (const codec of codecs) {
      const cfg = {
        codec,
        width: w,
        height: h,
        bitrate,
        framerate: fps,
        latencyMode: 'quality' as const,
        avc: { format: 'avc' as const },
      };
      try {
        const sup = await VideoEncoder.isConfigSupported(cfg);
        if (sup.supported) return cfg;
      } catch {
        // try next codec profile
      }
    }
    return null;
  },

  async export(opts: {
    fps: number;
    dur: number;
    cfg: MakeoverConfig;
    cfgB?: MakeoverConfig;
    settings: StudioSettings;
    fileName?: string;
    onProgress: ExportProgressFn;
  }) {
    const { fps, dur, cfg, cfgB, settings, fileName, onProgress } = opts;
    this.busy = true;
    this.cancelled = false;
    const steps = TimelineEngine.build(cfg, dur);
    const W = 1080;
    const H = 1920;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext('2d', { alpha: false })!;
    const canWC =
      'VideoEncoder' in window && 'VideoFrame' in window && typeof window.Mp4Muxer !== 'undefined';
    try {
      if (canWC) {
        const bitrate = dur <= 60 ? 9e6 : dur <= 180 ? 6.5e6 : 4.5e6;
        const vcfg = await this.pickAvcConfig(W, H, fps, bitrate);
        if (vcfg) {
          return await this.webcodecs(cv, cx, vcfg, fps, dur, cfg, cfgB, settings, steps, onProgress, fileName);
        }
      }
      return await this.recorder(cv, cx, fps, dur, cfg, cfgB, settings, steps, onProgress, fileName);
    } finally {
      this.busy = false;
    }
  },

  async webcodecs(
    cv: HTMLCanvasElement,
    cx: CanvasRenderingContext2D,
    vcfg: VideoEncoderConfig,
    fps: number,
    dur: number,
    cfg: MakeoverConfig,
    cfgB: MakeoverConfig | undefined,
    settings: StudioSettings,
    steps: TimelineStep[],
    onProgress: ExportProgressFn,
    fileName?: string
  ) {
    const Mp4Muxer = window.Mp4Muxer!;
    const N = Math.round(dur * fps);
    onProgress('audio', 0, 'Renderizando música e efeitos…');
    let audioBuf: AudioBuffer | null = null;
    let aCfg: AudioEncoderConfig | null = null;
    let aCodecName: string | null = null;

    if ('AudioEncoder' in window) {
      try {
        const cand: AudioEncoderConfig = {
          codec: 'mp4a.40.2',
          sampleRate: 44100,
          numberOfChannels: 2,
          bitrate: 128000,
        };
        const sup = await AudioEncoder.isConfigSupported(cand);
        if (sup.supported) {
          aCfg = cand;
          aCodecName = 'aac';
        } else {
          const op: AudioEncoderConfig = {
            codec: 'opus',
            sampleRate: 48000,
            numberOfChannels: 2,
            bitrate: 128000,
          };
          const sup2 = await AudioEncoder.isConfigSupported(op);
          if (sup2.supported) {
            aCfg = op;
            aCodecName = 'opus';
          }
        }
      } catch {
        // audio encoding unavailable
      }
    }
    if (aCfg) {
      try {
        audioBuf = await AudioManager.renderScore(cfg, steps, dur);
      } catch {
        audioBuf = null;
      }
      if (this.cancelled) throw new Error('cancelado');
    }

    const target = new Mp4Muxer.ArrayBufferTarget();
    const muxOpts: Record<string, unknown> = {
      target,
      video: { codec: 'avc', width: 1080, height: 1920, frameRate: fps },
      fastStart:
        dur <= 180
          ? 'in-memory'
          : {
              expectedVideoChunks: N + 8,
              expectedAudioChunks: aCfg ? Math.ceil((dur * 44100) / 4096) + 64 : undefined,
            },
      firstTimestampBehavior: 'offset',
    };
    if (aCfg && aCodecName) {
      muxOpts.audio = { codec: aCodecName, sampleRate: aCfg.sampleRate, numberOfChannels: 2 };
    }
    const muxer = new Mp4Muxer.Muxer(muxOpts);
    let encErr: unknown = null;
    const venc = new VideoEncoder({
      output: (chunk, meta) => {
        try {
          muxer.addVideoChunk(chunk, meta);
        } catch (e) {
          encErr = e;
        }
      },
      error: (e) => {
        encErr = e;
      },
    });
    venc.configure(vcfg);

    const t0 = performance.now();
    for (let f = 0; f < N; f++) {
      if (this.cancelled || encErr) {
        try {
          venc.close();
        } catch {
          // ignore
        }
        throw encErr || new Error('cancelado');
      }
      const t = f / fps;
      AnimationEngine.render(cx, t, cfg, settings, steps, { cfgB });
      const frame = new VideoFrame(cv, {
        timestamp: Math.round((f * 1e6) / fps),
        duration: Math.round(1e6 / fps),
      });
      venc.encode(frame, { keyFrame: f % (fps * 2) === 0 });
      frame.close();
      while (venc.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 2));
      if (f % 6 === 0) {
        const el = (performance.now() - t0) / 1000;
        const eta = (el / (f + 1)) * (N - f);
        onProgress('video', (f / N) * (aCfg ? 0.88 : 1), `Quadro ${f + 1} / ${N}`, eta);
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    await venc.flush();
    venc.close();
    if (encErr) throw encErr;

    if (aCfg && audioBuf) {
      onProgress('audio', 0.9, 'Codificando áudio AAC…');
      let aErr: unknown = null;
      const aenc = new AudioEncoder({
        output: (chunk, meta) => {
          try {
            muxer.addAudioChunk(chunk, meta);
          } catch (e) {
            aErr = e;
          }
        },
        error: (e) => {
          aErr = e;
        },
      });
      aenc.configure(aCfg);
      const sr = audioBuf.sampleRate;
      const chL = audioBuf.getChannelData(0);
      const chR = audioBuf.numberOfChannels > 1 ? audioBuf.getChannelData(1) : chL;
      const CH = 4096;
      const total = audioBuf.length;
      for (let off = 0; off < total; off += CH) {
        if (this.cancelled || aErr) {
          try {
            aenc.close();
          } catch {
            // ignore
          }
          throw aErr || new Error('cancelado');
        }
        const n = Math.min(CH, total - off);
        const data = new Float32Array(n * 2);
        data.set(chL.subarray(off, off + n), 0);
        data.set(chR.subarray(off, off + n), n);
        const ad = new AudioData({
          format: 'f32-planar',
          sampleRate: sr,
          numberOfFrames: n,
          numberOfChannels: 2,
          timestamp: Math.round((off / sr) * 1e6),
          data,
        });
        aenc.encode(ad);
        ad.close();
        while (aenc.encodeQueueSize > 10) await new Promise((r) => setTimeout(r, 2));
        if (off % (CH * 40) === 0) await new Promise((r) => setTimeout(r, 0));
      }
      await aenc.flush();
      aenc.close();
      if (aErr) throw aErr;
    }

    onProgress('final', 0.97, 'Finalizando arquivo MP4…');
    await new Promise((r) => setTimeout(r, 30));
    muxer.finalize();
    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    this.finish(blob, fileName || 'salao-magico-1080x1920.mp4');
    onProgress('done', 1, 'MP4 pronto!');
    return blob;
  },

  async recorder(
    cv: HTMLCanvasElement,
    cx: CanvasRenderingContext2D,
    fps: number,
    dur: number,
    cfg: MakeoverConfig,
    cfgB: MakeoverConfig | undefined,
    settings: StudioSettings,
    steps: TimelineStep[],
    onProgress: ExportProgressFn,
    fileName?: string
  ) {
    onProgress('video', 0, 'Gravação em tempo real (fallback do navegador)…');
    const stream = cv.captureStream(fps);
    let audioDest: MediaStreamAudioDestinationNode | null = null;
    if (AudioManager.ensure() && AudioManager.ctx && AudioManager.master) {
      audioDest = AudioManager.ctx.createMediaStreamDestination();
      AudioManager.master.connect(audioDest);
      audioDest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      AudioManager.startLive();
    }
    const mimes = [
      'video/mp4;codecs="avc1.42E01E,mp4a.40.2"',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    let mime = '';
    for (const m of mimes) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) {
        mime = m;
        break;
      }
    }
    if (!mime) throw new Error('Este navegador não suporta gravação de vídeo.');
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8e6 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    const done = new Promise<void>((res) => {
      rec.onstop = () => res();
    });
    AnimationEngine.render(cx, 0, cfg, settings, steps, { cfgB });
    rec.start(400);
    const t0 = performance.now();
    let lastStep = -1;
    await new Promise<void>((resolve) => {
      const loop = () => {
        if (this.cancelled) {
          resolve();
          return;
        }
        const t = (performance.now() - t0) / 1000;
        if (t >= dur) {
          resolve();
          return;
        }
        AnimationEngine.render(cx, t, cfg, settings, steps, { cfgB });
        const idx = steps.findIndex((s) => t >= s.start && t < s.start + s.dur);
        if (idx !== lastStep && idx >= 0 && steps[idx].sfx) {
          AudioManager.sfx(steps[idx].sfx!);
          lastStep = idx;
        }
        onProgress('video', t / dur, `Gravando ${fmtTime(t)} / ${fmtTime(dur)}`, dur - t);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    rec.stop();
    await done;
    AudioManager.stopLive();
    if (audioDest && AudioManager.master) {
      try {
        AudioManager.master.disconnect(audioDest);
      } catch {
        // ignore
      }
    }
    if (this.cancelled) throw new Error('cancelado');
    const isMp4 = mime.includes('mp4');
    const blob = new Blob(chunks, { type: mime.split(';')[0] });
    const baseName = fileName ? fileName.replace(/\.(mp4|webm)$/i, '') : 'salao-magico-1080x1920';
    this.finish(blob, isMp4 ? `${baseName}.mp4` : `${baseName}.webm`);
    onProgress('done', 1, isMp4 ? 'MP4 pronto!' : 'Vídeo WebM pronto (navegador sem WebCodecs MP4).');
    return blob;
  },

  finish(blob: Blob, name: string) {
    if (this.lastUrl) URL.revokeObjectURL(this.lastUrl);
    this.lastBlob = blob;
    this.lastName = name;
    this.lastUrl = URL.createObjectURL(blob);
  },

  download() {
    if (!this.lastBlob || !this.lastUrl) return;
    const a = document.createElement('a');
    a.href = this.lastUrl;
    a.download = this.lastName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  },
};
