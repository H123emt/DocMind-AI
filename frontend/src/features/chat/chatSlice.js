import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getDashboardSummary,
  createNewConversation,
  getConversationsList,
  getConversationDetails,
  renameConversationById,
  deleteConversationById,
  postChatMessage,
} from '../../api/chatApi';
import { extractErrorMessage } from '../../api/api';

export const fetchDashboardStats = createAsyncThunk(
  'chat/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      return await getDashboardSummary();
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const createConversation = createAsyncThunk(
  'chat/createConversation',
  async (payload = {}, { rejectWithValue }) => {
    try {
      const data = await createNewConversation(payload);
      return data.conversation;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const fetchConversations = createAsyncThunk(
  'chat/fetchConversations',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getConversationsList();
      return data.conversations;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const fetchConversationMessages = createAsyncThunk(
  'chat/fetchConversationMessages',
  async (conversationId, { rejectWithValue }) => {
    try {
      const data = await getConversationDetails(conversationId);
      return data.conversation;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const renameConversation = createAsyncThunk(
  'chat/renameConversation',
  async ({ id, title }, { rejectWithValue }) => {
    try {
      const data = await renameConversationById(id, title);
      return data.conversation;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const deleteConversation = createAsyncThunk(
  'chat/deleteConversation',
  async (id, { rejectWithValue }) => {
    try {
      await deleteConversationById(id);
      return id;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ conversationId, question, documentIds }, { rejectWithValue }) => {
    try {
      return await postChatMessage(conversationId, { question, documentIds });
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    dashboard: {
      stats: {
        totalDocuments: 0,
        indexedDocuments: 0,
        processingDocuments: 0,
        failedDocuments: 0,
        totalQuestions: 0,
      },
      recentDocuments: [],
      recentConversations: [],
    },
    dashboardLoading: false,
    conversations: [],
    activeConversation: null,
    selectedDocumentIds: [],
    loadingConversations: false,
    loadingMessages: false,
    sendingMessage: false,
    error: null,
  },
  reducers: {
    setSelectedDocumentIds: (state, action) => {
      state.selectedDocumentIds = action.payload;
    },
    toggleSelectedDocumentId: (state, action) => {
      const id = action.payload;
      if (state.selectedDocumentIds.includes(id)) {
        state.selectedDocumentIds = state.selectedDocumentIds.filter((item) => item !== id);
      } else {
        state.selectedDocumentIds.push(id);
      }
    },
    clearActiveConversation: (state) => {
      state.activeConversation = null;
    },
    clearChatError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.dashboardLoading = true;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.dashboardLoading = false;
        state.dashboard = {
          stats: action.payload.stats,
          recentDocuments: action.payload.recentDocuments,
          recentConversations: action.payload.recentConversations,
        };
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.dashboardLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchConversations.pending, (state) => {
        state.loadingConversations = true;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.loadingConversations = false;
        state.conversations = action.payload;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.loadingConversations = false;
        state.error = action.payload;
      })
      .addCase(createConversation.fulfilled, (state, action) => {
        state.conversations.unshift(action.payload);
        state.activeConversation = action.payload;
      })
      .addCase(fetchConversationMessages.pending, (state) => {
        state.loadingMessages = true;
        state.error = null;
      })
      .addCase(fetchConversationMessages.fulfilled, (state, action) => {
        state.loadingMessages = false;
        state.activeConversation = action.payload;
        if (Array.isArray(action.payload.documentIds)) {
          state.selectedDocumentIds = action.payload.documentIds;
        }
      })
      .addCase(fetchConversationMessages.rejected, (state, action) => {
        state.loadingMessages = false;
        state.error = action.payload;
      })
      .addCase(renameConversation.fulfilled, (state, action) => {
        const updated = action.payload;
        const idx = state.conversations.findIndex((c) => c._id === updated._id);
        if (idx !== -1) state.conversations[idx] = updated;
        if (state.activeConversation?._id === updated._id) {
          state.activeConversation.title = updated.title;
        }
      })
      .addCase(deleteConversation.fulfilled, (state, action) => {
        state.conversations = state.conversations.filter((c) => c._id !== action.payload);
        if (state.activeConversation?._id === action.payload) {
          state.activeConversation = null;
        }
      })
      .addCase(sendMessage.pending, (state) => {
        state.sendingMessage = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sendingMessage = false;
        const { conversationId, title, userMessage, assistantMessage } = action.payload;
        if (state.activeConversation && state.activeConversation._id === conversationId) {
          state.activeConversation.title = title;
          state.activeConversation.messages.push(userMessage, assistantMessage);
        }
        const convIdx = state.conversations.findIndex((c) => c._id === conversationId);
        if (convIdx !== -1) {
          state.conversations[convIdx].title = title;
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sendingMessage = false;
        state.error = action.payload;
      });
  },
});

export const {
  setSelectedDocumentIds,
  toggleSelectedDocumentId,
  clearActiveConversation,
  clearChatError,
} = chatSlice.actions;

export default chatSlice.reducer;
