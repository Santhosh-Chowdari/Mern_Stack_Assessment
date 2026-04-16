import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { api } from '@/lib/axios';
import type { PaginatedUsers, User, UserStats } from '@/types/user';

interface UserState {
  list: PaginatedUsers | null;
  stats: UserStats | null;
  current: User | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  list: null,
  stats: null,
  current: null,
  loading: false,
  error: null,
};

export const fetchUsers = createAsyncThunk(
  'users/fetchAll',
  async (
    params: { page?: number; limit?: number; search?: string; role?: string; status?: string },
    { rejectWithValue },
  ) => {
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
      );
      const { data } = await api.get<PaginatedUsers>('/api/users', { params: cleanParams });
      return data;
    } catch (e: unknown) {
      const msg = axios.isAxiosError(e) ? e.response?.data?.message ?? 'Failed to load users' : 'Failed';
      return rejectWithValue(msg);
    }
  },
);

export const fetchUserById = createAsyncThunk('users/fetchOne', async (id: string, { rejectWithValue }) => {
  try {
    const { data } = await api.get<{ user: User }>(`/api/users/${id}`);
    return data.user;
  } catch (e: unknown) {
    const msg = axios.isAxiosError(e) ? e.response?.data?.message ?? 'Failed to load user' : 'Failed';
    return rejectWithValue(msg);
  }
});

export const fetchUserStats = createAsyncThunk('users/fetchStats', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get<UserStats>('/api/users/stats');
    return data;
  } catch (e: unknown) {
    const msg = axios.isAxiosError(e) ? e.response?.data?.message ?? 'Failed to load stats' : 'Failed';
    return rejectWithValue(msg);
  }
});

export const createUser = createAsyncThunk(
  'users/create',
  async (
    payload: {
      name: string;
      email: string;
      role: string;
      status: string;
      password?: string;
      autoGeneratePassword?: boolean;
    },
    { rejectWithValue },
  ) => {
    try {
      const { data } = await api.post<{ user: User; generatedPassword?: string }>('/api/users', payload);
      return data;
    } catch (e: unknown) {
      const msg = axios.isAxiosError(e) ? e.response?.data?.message ?? 'Create failed' : 'Failed';
      return rejectWithValue(msg);
    }
  },
);

export const updateUser = createAsyncThunk(
  'users/update',
  async (
    payload: { id: string; body: Record<string, unknown> },
    { rejectWithValue },
  ) => {
    try {
      const { data } = await api.put<{ user: User }>(`/api/users/${payload.id}`, payload.body);
      return data.user;
    } catch (e: unknown) {
      const msg = axios.isAxiosError(e) ? e.response?.data?.message ?? 'Update failed' : 'Failed';
      return rejectWithValue(msg);
    }
  },
);

export const deleteUser = createAsyncThunk('users/delete', async (id: string, { rejectWithValue }) => {
  try {
    await api.delete(`/api/users/${id}`);
    return id;
  } catch (e: unknown) {
    const msg = axios.isAxiosError(e) ? e.response?.data?.message ?? 'Delete failed' : 'Failed';
    return rejectWithValue(msg);
  }
});

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearCurrent(state) {
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Error';
      })
      .addCase(fetchUserById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Error';
      })
      .addCase(fetchUserStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      .addCase(createUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createUser.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Error';
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.current = action.payload;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        if (state.list?.items) {
          state.list.items = state.list.items.map((u) =>
            u._id === action.payload ? { ...u, status: 'inactive' } : u,
          );
        }
      });
  },
});

export const { clearCurrent } = userSlice.actions;
export default userSlice.reducer;
