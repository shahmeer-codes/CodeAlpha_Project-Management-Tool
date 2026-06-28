import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchMyTasks = createAsyncThunk('tasks/fetchMyTasks', async (_, thunkAPI) => {
    try {
        const response = await api.get('/tasks/my-tasks');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const updateTaskStatus = createAsyncThunk('tasks/updateTaskStatus', async ({ id, status }, thunkAPI) => {
    try {
        const response = await api.put(`/tasks/${id}`, { status });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

const initialState = {
    myTasks: [],
    isLoading: false,
    isError: false,
    isSuccess: false,
    message: '',
};

const taskSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        resetTaskState: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch My Tasks
            .addCase(fetchMyTasks.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchMyTasks.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.myTasks = action.payload;
            })
            .addCase(fetchMyTasks.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // Update Task Status
            .addCase(updateTaskStatus.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(updateTaskStatus.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                // Update the specific task in the list
                const index = state.myTasks.findIndex(t => t._id === action.payload._id);
                if (index !== -1) {
                    state.myTasks[index] = action.payload;
                }
            })
            .addCase(updateTaskStatus.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { resetTaskState } = taskSlice.actions;
export default taskSlice.reducer;
