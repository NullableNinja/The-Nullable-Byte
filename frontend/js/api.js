// API Configuration and Helper Functions

const API_URL = 'http://localhost:5000/api';

// Get auth token
function getToken() {
    return localStorage.getItem('token');
}

// Set auth token
function setToken(token) {
    localStorage.setItem('token', token);
}

// Remove auth token
function removeToken() {
    localStorage.removeItem('token');
}

// API request helper
async function apiRequest(endpoint, options = {}) {
    const url = `${API_URL}${endpoint}`;
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    const token = getToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const config = {
        ...options,
        headers
    };
    
    try {
        const response = await fetch(url, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// API Methods
const API = {
    // Authentication
    async login(email, password) {
        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        if (data.token) {
            setToken(data.token);
        }
        return data;
    },
    
    async getCurrentUser() {
        return await apiRequest('/auth/me');
    },
    
    async updateProfile(updates) {
        return await apiRequest('/auth/me', {
            method: 'PATCH',
            body: JSON.stringify(updates)
        });
    },
    
    // Posts
    async getPosts(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return await apiRequest(`/posts?${queryString}`);
    },
    
    async getPostBySlug(slug) {
        return await apiRequest(`/posts/slug/${slug}`);
    },
    
    async getAdminPosts(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return await apiRequest(`/posts/admin/all?${queryString}`);
    },
    
    async getPostById(id) {
        return await apiRequest(`/posts/admin/${id}`);
    },
    
    async createPost(postData) {
        return await apiRequest('/posts', {
            method: 'POST',
            body: JSON.stringify(postData)
        });
    },
    
    async updatePost(id, postData) {
        return await apiRequest(`/posts/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(postData)
        });
    },
    
    async deletePost(id) {
        return await apiRequest(`/posts/${id}`, {
            method: 'DELETE'
        });
    },
    
    async getTagsAndCategories() {
        return await apiRequest('/posts/meta/tags');
    },
    
    // Subscribers
    async subscribe(email, name) {
        return await apiRequest('/subscribers', {
            method: 'POST',
            body: JSON.stringify({ email, name })
        });
    },
    
    async getSubscriberCount() {
        return await apiRequest('/subscribers/count');
    },
    
    // Media
    async uploadImage(file) {
        const formData = new FormData();
        formData.append('image', file);
        
        const token = getToken();
        const response = await fetch(`${API_URL}/media/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Upload failed');
        }
        
        return await response.json();
    },
    
    async editImage(imageUrl, edits) {
        return await apiRequest('/media/edit', {
            method: 'POST',
            body: JSON.stringify({ imageUrl, ...edits })
        });
    },
    
    async deleteImage(filename) {
        return await apiRequest(`/media/${filename}`, {
            method: 'DELETE'
        });
    }
};

// Helper Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatReadTime(minutes) {
    return `${minutes} min read`;
}

function showMessage(elementId, message, type = 'success') {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    element.textContent = message;
    element.className = `message ${type}`;
    element.style.display = 'block';
    
    setTimeout(() => {
        element.style.display = 'none';
    }, 5000);
}

function showError(elementId, message) {
    showMessage(elementId, message, 'error');
}
