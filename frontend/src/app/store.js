import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import documentReducer from '../features/documents/documentSlice';
import chatReducer from '../features/chat/chatSlice';
import voiceReducer from '../features/voice/voiceSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    documents: documentReducer,
    chat: chatReducer,
    voice: voiceReducer,
  },
});
