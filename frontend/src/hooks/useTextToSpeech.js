import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setIsSpeaking,
  setIsPaused,
  setSpeakingMessageId,
  resetVoicePlayback,
} from '../features/voice/voiceSlice';

export const useTextToSpeech = () => {
  const dispatch = useDispatch();
  const { isSpeaking, isPaused, speakingMessageId, selectedVoice, selectedLanguage, speechRate } =
    useSelector((state) => state.voice);

  const [voices, setVoices] = useState([]);
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!isSupported) return undefined;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      setVoices(available);
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
      dispatch(resetVoicePlayback());
    };
  }, [isSupported, dispatch]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    dispatch(resetVoicePlayback());
  }, [isSupported, dispatch]);

  const pause = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.pause();
    dispatch(setIsPaused(true));
  }, [isSupported, dispatch]);

  const resume = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.resume();
    dispatch(setIsPaused(false));
  }, [isSupported, dispatch]);

  const speak = useCallback(
    (messageId, text) => {
      if (!isSupported || !text) return;

      // Cancel any ongoing speech before starting another answer
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate || 1;
      utterance.lang = selectedLanguage || 'en-US';

      if (selectedVoice) {
        const matched = voices.find((v) => v.name === selectedVoice);
        if (matched) utterance.voice = matched;
      }

      utterance.onstart = () => {
        dispatch(setIsSpeaking(true));
        dispatch(setIsPaused(false));
        dispatch(setSpeakingMessageId(messageId));
      };

      utterance.onend = () => {
        dispatch(resetVoicePlayback());
      };

      utterance.onerror = () => {
        dispatch(resetVoicePlayback());
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, speechRate, selectedLanguage, selectedVoice, voices, dispatch]
  );

  return {
    isSupported,
    voices,
    isSpeaking,
    isPaused,
    speakingMessageId,
    speak,
    pause,
    resume,
    stop,
  };
};
