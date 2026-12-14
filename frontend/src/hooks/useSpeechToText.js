import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setIsListening,
  setSttStatus,
  setSttError,
  setTranscript,
} from '../features/voice/voiceSlice';

const getSpeechRecognition = () => {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

export const useSpeechToText = () => {
  const dispatch = useDispatch();
  const recognitionRef = useRef(null);
  const { isListening, sttStatus, sttError, transcript, selectedLanguage } = useSelector(
    (state) => state.voice
  );

  const isSupported = Boolean(getSpeechRecognition());

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
    }
    dispatch(setIsListening(false));
    dispatch(setSttStatus('Idle'));
  }, [dispatch]);

  const startListening = useCallback(async () => {
    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      const msg = 'Speech-to-Text is not supported in this browser. Try Chrome or Edge.';
      dispatch(setSttStatus('Error'));
      dispatch(setSttError(msg));
      return;
    }

    if (isListening) {
      stopListening();
      return;
    }

    // Request microphone permission explicitly if navigator.mediaDevices is available
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch {
        dispatch(setSttStatus('Error'));
        dispatch(setSttError('Microphone permission was denied. Please allow mic access in your browser.'));
        return;
      }
    }

    const recognition = new SpeechRecognition();
    recognition.lang = selectedLanguage || 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      dispatch(setSttError(null));
      dispatch(setIsListening(true));
      dispatch(setSttStatus('Listening'));
    };

    recognition.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript;
      }
      dispatch(setTranscript(combined.trim()));
      if (event.results[event.results.length - 1]?.isFinal) {
        dispatch(setSttStatus('Processing'));
      }
    };

    recognition.onerror = (event) => {
      let message = 'Speech recognition failed.';
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        message = 'Microphone permission denied.';
      } else if (event.error === 'no-speech') {
        message = 'No speech detected. Please try speaking again.';
      } else if (event.error === 'network') {
        message = 'Network error occurred during speech recognition.';
      }
      dispatch(setIsListening(false));
      dispatch(setSttStatus('Error'));
      dispatch(setSttError(message));
    };

    recognition.onend = () => {
      dispatch(setIsListening(false));
      dispatch(setSttStatus('Idle'));
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      dispatch(setIsListening(false));
      dispatch(setSttStatus('Error'));
      dispatch(setSttError('Could not start speech recognition. Please try again.'));
    }
  }, [dispatch, isListening, selectedLanguage, stopListening]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
      dispatch(setIsListening(false));
      dispatch(setSttStatus('Idle'));
    };
  }, [dispatch]);

  return {
    isSupported,
    isListening,
    sttStatus,
    sttError,
    transcript,
    startListening,
    stopListening,
  };
};
