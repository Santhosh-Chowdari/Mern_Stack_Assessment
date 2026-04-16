import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { api } from '@/lib/axios';
import type { User } from '@/types/user';
import { ACCESS_TOKEN_KEY, USER_KEY } from '@/utils/constants';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: localStorage.getItem(ACCESS_TOKEN_KEY),
  loading: false,
  error: null,
};

export const login = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const { data } = await api.post<{ user: User; accessToken: string }>('/api/auth/login', payload);
      return data;
    } catch (e: unknown) {
      const msg = axios.isAxiosError(e) ? e.response?.data?.message ?? 'Login failed' : 'Login failed';
      return rejectWithValue(msg);
    }
  },
);

export const fetchProfile = createAsyncThunk('auth/fetchProfile', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get<{ user: User }>('/api/profile');
    return data.user;
  } catch (e: unknown) {
    const msg = axios.isAxiosError(e) ? e.response?.data?.message ?? 'Failed to load profile' : 'Failed';
    return rejectWithValue(msg);
  }
});

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (body: { name?: string; currentPassword?: string; newPassword?: string }, { rejectWithValue }) => {
    try {
      const { data } = await api.put<{ user: User }>('/api/profile', body);
      return data.user;
    } catch (e: unknown) {
      const msg = axios.isAxiosError(e) ? e.response?.data?.message ?? 'Update failed' : 'Failed';
      return rejectWithValue(msg);
    }
  },
);

export const logoutSession = createAsyncThunk('auth/logoutSession', async () => {
  try {
    await api.post('/api/auth/logout');
  } catch {
    // Ignore logout API errors to always clear local session
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.error = null;
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    },
    hydrateFromStorage(state) {
      const token = localStorage.getItem(ACCESS_TOKEN_KEY);
      const rawUser = localStorage.getItem(USER_KEY);
      state.accessToken = token;
      if (rawUser) {
        try {
          state.user = JSON.parse(rawUser) as User;
        } catch {
          state.user = null;
        }
      }
    },
    setCredentials(state, action: { payload: { user: User; accessToken: string } }) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      localStorage.setItem(ACCESS_TOKEN_KEY, action.payload.accessToken);
      localStorage.setItem(USER_KEY, JSON.stringify(action.payload.user));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        localStorage.setItem(ACCESS_TOKEN_KEY, action.payload.accessToken);
        localStorage.setItem(USER_KEY, JSON.stringify(action.payload.user));
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Login failed';
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        localStorage.setItem(USER_KEY, JSON.stringify(action.payload));
      })
      .addCase(fetchProfile.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        localStorage.setItem(USER_KEY, JSON.stringify(action.payload));
      })
      .addCase(logoutSession.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.error = null;
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      });
  },
});

export const { logout, hydrateFromStorage, setCredentials } = authSlice.actions;
export default authSlice.reducer;
