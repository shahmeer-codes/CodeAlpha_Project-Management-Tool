import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchProjects = createAsyncThunk('projects/fetchProjects', async (_, thunkAPI) => {
    try {
        const response = await api.get('/projects');
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const createProject = createAsyncThunk('projects/createProject', async (projectData, thunkAPI) => {
    try {
        const response = await api.post('/projects', projectData);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

export const fetchProjectById = createAsyncThunk('projects/fetchProjectById', async (id, thunkAPI) => {
    try {
        const response = await api.get(`/projects/${id}`);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
});

const initialState = {
    ownedProjects: [],
    joinedProjects: [],
    currentProject: null,
    isLoading: false,
    isError: false,
    isSuccess: false,
    message: '',
};

const projectSlice = createSlice({
    name: 'projects',
    initialState,
    reducers: {
        resetProjectState: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Projects
            .addCase(fetchProjects.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchProjects.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.ownedProjects = action.payload.ownedProjects;
                state.joinedProjects = action.payload.joinedProjects;
            })
            .addCase(fetchProjects.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // Create Project
            .addCase(createProject.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createProject.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.ownedProjects.push(action.payload);
            })
            .addCase(createProject.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // Fetch Project By ID
            .addCase(fetchProjectById.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchProjectById.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.currentProject = action.payload;
            })
            .addCase(fetchProjectById.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { resetProjectState } = projectSlice.actions;
export default projectSlice.reducer;
