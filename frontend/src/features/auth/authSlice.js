import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { registerUser, loginUser, fetchCurrentUser } from '../../api/authApi';
import { extractErrorMessage } from '../../api/api';

const storedToken = localStorage.getItem('intellidocs_token');
const parseStoredUser = () => {
  try {
    const raw = localStorage.getItem('intellidocs_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const storedUser = parseStoredUser();

export const register = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const data = await registerUser(payload);
    localStorage.setItem('intellidocs_token', data.token);
    localStorage.setItem('intellidocs_user', JSON.stringify(data.user));
    return data;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error));
  }
});

export const login = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const data = await loginUser(payload);
    localStorage.setItem('intellidocs_token', data.token);
    localStorage.setItem('intellidocs_user', JSON.stringify(data.user));
    return data;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error));
  }
});

export const getCurrentUser = createAsyncThunk('auth/getCurrentUser', async (_, { rejectWithValue }) => {
  try {
    const data = await fetchCurrentUser();
    localStorage.setItem('intellidocs_user', JSON.stringify(data.user));
    return data;
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error));
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  localStorage.removeItem('intellidocs_token');
  localStorage.removeItem('intellidocs_user');
  return null;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedUser,
    token: storedToken || null,
    isAuthenticated: Boolean(storedToken),
    loading: false,
    error: null,
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Current User
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
