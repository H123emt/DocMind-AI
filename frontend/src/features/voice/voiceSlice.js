import { createSlice } from '@reduxjs/toolkit';

const voiceSlice = createSlice({
  name: 'voice',
  initialState: {
    isListening: false,
    isSpeaking: false,
    isPaused: false,
    transcript: '',
    selectedVoice: '',
    selectedLanguage: 'en-US',
    speechRate: 1,
    speakingMessageId: null,
    sttStatus: 'Idle', // Idle | Listening | Processing | Error
    sttError: null,
  },
  reducers: {
    setIsListening: (state, action) => {
      state.isListening = action.payload;
    },
    setSttStatus: (state, action) => {
      state.sttStatus = action.payload;
    },
    setSttError: (state, action) => {
      state.sttError = action.payload;
    },
    setTranscript: (state, action) => {
      state.transcript = action.payload;
    },
    setIsSpeaking: (state, action) => {
      state.isSpeaking = action.payload;
    },
    setIsPaused: (state, action) => {
      state.isPaused = action.payload;
    },
    setSpeakingMessageId: (state, action) => {
      state.speakingMessageId = action.payload;
    },
    setSelectedVoice: (state, action) => {
      state.selectedVoice = action.payload;
    },
    setSelectedLanguage: (state, action) => {
      state.selectedLanguage = action.payload;
    },
    setSpeechRate: (state, action) => {
      state.speechRate = action.payload;
    },
    resetVoicePlayback: (state) => {
      state.isSpeaking = false;
      state.isPaused = false;
      state.speakingMessageId = null;
    },
  },
});

export const {
  setIsListening,
  setSttStatus,
  setSttError,
  setTranscript,
  setIsSpeaking,
  setIsPaused,
  setSpeakingMessageId,
  setSelectedVoice,
  setSelectedLanguage,
  setSpeechRate,
  resetVoicePlayback,
} = voiceSlice.actions;

export default voiceSlice.reducer;
