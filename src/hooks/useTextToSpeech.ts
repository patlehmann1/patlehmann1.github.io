import { useState, useEffect, useRef, useCallback } from 'react';
import { releaseAudioFocus, takeAudioFocus } from '@/lib/audio-focus';

const VOICE_STORAGE_KEY = 'tts-voice-preference';
const PITCH_STORAGE_KEY = 'tts-pitch-preference';

interface UseTextToSpeechReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  speed: number;
  pitch: number;
  voices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  speak: (text: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  setSpeed: (speed: number) => void;
  setPitch: (pitch: number) => void;
  setVoice: (voice: SpeechSynthesisVoice | null) => void;
}

export function useTextToSpeech(): UseTextToSpeechReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeedState] = useState(1);
  const [pitch, setPitchState] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const textRef = useRef('');
  /** Index of the word being read, or null when the voice doesn't report its progress. */
  const positionRef = useRef<number | null>(null);
  const restartOnResumeRef = useRef(false);

  useEffect(() => {
    setIsSupported('speechSynthesis' in window && !!window.speechSynthesis);
  }, []);

  useEffect(() => {
    if (!isSupported || !window.speechSynthesis) return;

    const loadVoices = () => {
      if (!window.speechSynthesis) return;

      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);

      const savedVoiceURI = localStorage.getItem(VOICE_STORAGE_KEY);
      const savedPitch = localStorage.getItem(PITCH_STORAGE_KEY);

      if (savedPitch) {
        setPitchState(parseFloat(savedPitch));
      }

      if (savedVoiceURI && availableVoices.length > 0) {
        const voice = availableVoices.find(v => v.voiceURI === savedVoiceURI);
        if (voice) {
          setSelectedVoice(voice);
        }
      }
    };

    loadVoices();

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [isSupported]);

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (utteranceRef.current) {
        utteranceRef.current = null;
        releaseAudioFocus();
      }
    };
  }, []);

  const stop = useCallback(() => {
    if (!isSupported) return;
    if (utteranceRef.current) {
      utteranceRef.current = null;
      releaseAudioFocus();
    }
    restartOnResumeRef.current = false;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  }, [isSupported]);

  const speakFrom = useCallback((start: number, rate: number) => {
    const utterance = new SpeechSynthesisUtterance(textRef.current.slice(start));
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = 1;

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    // Canceled speech still reports its end, so only the current utterance may change the state.
    const handleEnd = () => {
      if (utteranceRef.current !== utterance) return;
      utteranceRef.current = null;
      releaseAudioFocus();
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onstart = () => {
      if (utteranceRef.current !== utterance) return;
      setIsSpeaking(true);
      setIsPaused(false);
    };
    utterance.onboundary = (event) => {
      if (utteranceRef.current === utterance) positionRef.current = start + event.charIndex;
    };
    utterance.onend = handleEnd;
    utterance.onerror = handleEnd;

    utteranceRef.current = utterance;
    restartOnResumeRef.current = false;
    window.speechSynthesis.cancel();
    // Browsers stay paused after a cancel, which would silence the new utterance.
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    window.speechSynthesis.speak(utterance);
  }, [pitch, selectedVoice]);

  const speak = useCallback((text: string) => {
    if (!isSupported) return;

    takeAudioFocus(stop);
    textRef.current = text;
    positionRef.current = null;
    speakFrom(0, speed);
  }, [isSupported, speed, speakFrom, stop]);

  const pause = useCallback(() => {
    if (!isSupported || !isSpeaking) return;
    window.speechSynthesis.pause();
    setIsPaused(true);
  }, [isSupported, isSpeaking]);

  const resume = useCallback(() => {
    if (!isSupported || !isPaused) return;
    if (restartOnResumeRef.current && positionRef.current !== null) {
      speakFrom(positionRef.current, speed);
    } else {
      window.speechSynthesis.resume();
    }
    setIsPaused(false);
  }, [isSupported, isPaused, speakFrom, speed]);

  /** Browsers ignore rate changes mid-utterance, so this restarts the speech from the current word. */
  const setSpeed = useCallback((newSpeed: number) => {
    setSpeedState(newSpeed);
    if (!utteranceRef.current || positionRef.current === null) return;
    if (isPaused) {
      restartOnResumeRef.current = true;
    } else {
      speakFrom(positionRef.current, newSpeed);
    }
  }, [isPaused, speakFrom]);

  const setPitch = useCallback((newPitch: number) => {
    setPitchState(newPitch);
    localStorage.setItem(PITCH_STORAGE_KEY, newPitch.toString());
    if (utteranceRef.current) {
      utteranceRef.current.pitch = newPitch;
    }
  }, []);

  const setVoice = useCallback((voice: SpeechSynthesisVoice | null) => {
    setSelectedVoice(voice);
    if (voice) {
      localStorage.setItem(VOICE_STORAGE_KEY, voice.voiceURI);
    } else {
      localStorage.removeItem(VOICE_STORAGE_KEY);
    }
  }, []);

  return {
    isSupported,
    isSpeaking,
    isPaused,
    speed,
    pitch,
    voices,
    selectedVoice,
    speak,
    pause,
    resume,
    stop,
    setSpeed,
    setPitch,
    setVoice,
  };
}