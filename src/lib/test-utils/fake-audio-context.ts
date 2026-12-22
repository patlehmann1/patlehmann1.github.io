function param() {
  return {
    value: 0,
    setValueAtTime: jest.fn(),
    linearRampToValueAtTime: jest.fn(),
    exponentialRampToValueAtTime: jest.fn(),
  };
}

export function fakeContext() {
  const oscillators: { type: string; detune: { value: number }; start: jest.Mock }[] = [];
  const noiseSources: { start: jest.Mock }[] = [];
  const ctx = {
    currentTime: 0,
    sampleRate: 8000,
    destination: {},
    close: jest.fn(),
    createGain: () => ({ gain: param(), connect: jest.fn() }),
    createBiquadFilter: () => ({ type: "", frequency: param(), Q: param(), connect: jest.fn() }),
    createDynamicsCompressor: () => ({ connect: jest.fn() }),
    createAnalyser: () => ({ fftSize: 0, connect: jest.fn(), getByteFrequencyData: jest.fn((data: Uint8Array) => data.fill(128)) }),
    createConvolver: () => ({ buffer: null, connect: jest.fn() }),
    createDelay: () => ({ delayTime: param(), connect: jest.fn() }),
    createPeriodicWave: jest.fn(() => ({})),
    createBuffer: (_channels: number, length: number) => {
      const data = new Float32Array(length);
      return { getChannelData: () => data };
    },
    createBufferSource: () => {
      const source = { buffer: null, connect: jest.fn(), start: jest.fn(), stop: jest.fn() };
      noiseSources.push(source);
      return source;
    },
    createOscillator: () => {
      const osc = {
        type: "",
        frequency: param(),
        detune: param(),
        connect: jest.fn(),
        start: jest.fn(),
        stop: jest.fn(),
        setPeriodicWave: jest.fn(),
      };
      oscillators.push(osc);
      return osc;
    },
  };
  return { ctx, oscillators, noiseSources };
}
