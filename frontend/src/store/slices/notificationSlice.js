import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchNotifications = createAsyncThunk('notifications/fetchAll', async (_, thunkAPI) => {
    try {
        const response = await api.get('/notifications');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const markAsRead = createAsyncThunk('notifications/markAsRead', async (id, thunkAPI) => {
    try {
        const response = await api.put(`/notifications/${id}/read`);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const fetchRequests = createAsyncThunk('notifications/fetchRequests', async (_, thunkAPI) => {
    try {
        const response = await api.get('/collaboration/requests');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const respondToRequest = createAsyncThunk('notifications/respondToRequest', async ({ id, action }, thunkAPI) => {
    try {
        const response = await api.put(`/collaboration/${id}/${action}`);
        return { id, action, message: response.data.message };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

const initialState = {
    notifications: [],
    requests: [],
    isLoading: false,
    isError: false,
    isSuccess: false,
    message: '',
};

const notificationSlice = createSlice({
    name: 'notifications',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchNotifications.pending, (state) => { state.isLoading = true; })
            .addCase(fetchNotifications.fulfilled, (state, action) => {
                state.isLoading = false;
                state.notifications = action.payload;
            })
            .addCase(fetchNotifications.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(markAsRead.fulfilled, (state, action) => {
                const index = state.notifications.findIndex(n => n._id === action.payload._id);
                if (index !== -1) {
                    state.notifications[index].isRead = true;
                }
            })
            .addCase(fetchRequests.fulfilled, (state, action) => {
                state.requests = action.payload;
            })
            .addCase(respondToRequest.fulfilled, (state, action) => {
                state.requests = state.requests.filter(req => req._id !== action.payload.id);
            });
    },
});

export default notificationSlice.reducer;
