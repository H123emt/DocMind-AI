import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  uploadDocumentFile,
  getDocumentsList,
  deleteDocumentById,
  reprocessDocumentById,
} from '../../api/documentApi';
import { extractErrorMessage } from '../../api/api';

export const fetchDocuments = createAsyncThunk(
  'documents/fetchDocuments',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getDocumentsList();
      return data.documents;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const uploadDocument = createAsyncThunk(
  'documents/uploadDocument',
  async (file, { rejectWithValue }) => {
    try {
      const data = await uploadDocumentFile(file);
      return data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const deleteDocument = createAsyncThunk(
  'documents/deleteDocument',
  async (id, { rejectWithValue }) => {
    try {
      await deleteDocumentById(id);
      return id;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const reprocessDocument = createAsyncThunk(
  'documents/reprocessDocument',
  async (id, { rejectWithValue }) => {
    try {
      const data = await reprocessDocumentById(id);
      return data.document;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

const documentSlice = createSlice({
  name: 'documents',
  initialState: {
    items: [],
    loading: false,
    uploading: false,
    processingIds: [],
    error: null,
  },
  reducers: {
    clearDocumentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDocuments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(uploadDocument.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })
      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.uploading = false;
        if (action.payload.document) {
          state.items.unshift(action.payload.document);
        }
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload;
      })
      .addCase(reprocessDocument.pending, (state, action) => {
        state.processingIds.push(action.meta.arg);
        state.error = null;
      })
      .addCase(reprocessDocument.fulfilled, (state, action) => {
        state.processingIds = state.processingIds.filter((id) => id !== action.meta.arg);
        const idx = state.items.findIndex((doc) => doc._id === action.payload._id);
        if (idx !== -1) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(reprocessDocument.rejected, (state, action) => {
        state.processingIds = state.processingIds.filter((id) => id !== action.meta.arg);
        state.error = action.payload;
      })
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.items = state.items.filter((doc) => doc._id !== action.payload);
      })
      .addCase(deleteDocument.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearDocumentError } = documentSlice.actions;
export default documentSlice.reducer;
