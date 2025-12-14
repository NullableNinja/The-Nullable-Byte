// Admin Dashboard Functionality

let quill;
let currentEditingPostId = null;
let featuredImageData = null;

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupNavigation();
    setupLoginForm();
    setupPostForm();
    setupImageUpload();
    setupLogout();
});

// Check authentication
async function checkAuth() {
    const token = getToken();
    
    if (!token) {
        showView('login');
        return;
    }
    
    try {
        const data = await API.getCurrentUser();
        document.getElementById('user-name').textContent = data.user.name;
        showView('posts');
        loadAdminPosts();
    } catch (error) {
        console.error('Auth error:', error);
        removeToken();
        showView('login');
    }
}

// Setup navigation
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-view]');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            showView(view);
            
            if (view === 'posts') loadAdminPosts();
            if (view === 'new-post') resetPostForm();
            if (view === 'subscribers') loadSubscriberStats();
        });
    });
}

// Show view
function showView(viewName) {
    const views = document.querySelectorAll('.admin-view');
    views.forEach(view => view.classList.remove('active'));
    
    const targetView = document.getElementById(`${viewName}-view`);
    if (targetView) {
        targetView.classList.add('active');
    }
}

// Setup login form
function setupLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const errorDiv = document.getElementById('login-error');
        const submitBtn = form.querySelector('button[type="submit"]');
        
        submitBtn.disabled = true;
        submitBtn.textContent = 'Logging in...';
        errorDiv.textContent = '';
        
        try {
            await API.login(email, password);
            window.location.reload();
        } catch (error) {
            errorDiv.textContent = error.message || 'Login failed. Please check your credentials.';
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
        }
    });
}

// Setup logout
function setupLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            removeToken();
            window.location.reload();
        });
    }
}

// Load admin posts
async function loadAdminPosts() {
    const tbody = document.getElementById('posts-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '<tr><td colspan="5" class="loading">Loading posts...</td></tr>';
    
    try {
        const statusFilter = document.getElementById('status-filter')?.value || '';
        const params = { limit: 50 };
        if (statusFilter) params.status = statusFilter;
        
        const data = await API.getAdminPosts(params);
        
        if (data.posts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="loading">No posts found.</td></tr>';
            return;
        }
        
        tbody.innerHTML = '';
        data.posts.forEach(post => {
            const row = createPostRow(post);
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading posts:', error);
        tbody.innerHTML = '<tr><td colspan="5" class="loading">Error loading posts.</td></tr>';
    }
}

// Create post table row
function createPostRow(post) {
    const row = document.createElement('tr');
    
    const statusClass = `status-${post.status}`;
    const publishedDate = post.publishedAt ? formatDate(post.publishedAt) : 'Not published';
    
    row.innerHTML = `
        <td>
            <div class="post-title-cell" onclick="editPost('${post._id}')" style="cursor: pointer;">
                ${post.title}
            </div>
        </td>
        <td><span class="status-badge ${statusClass}">${post.status}</span></td>
        <td>${post.views || 0}</td>
        <td>${publishedDate}</td>
        <td>
            <div class="post-actions">
                <button class="action-btn" onclick="editPost('${post._id}')">Edit</button>
                <button class="action-btn delete" onclick="deletePost('${post._id}', '${post.title.replace(/'/g, "\\'")}')">Delete</button>
            </div>
        </td>
    `;
    
    return row;
}

// Setup status filter
document.getElementById('status-filter')?.addEventListener('change', loadAdminPosts);

// Edit post
async function editPost(postId) {
    try {
        const post = await API.getPostById(postId);
        
        currentEditingPostId = postId;
        
        // Populate form
        document.getElementById('post-id').value = postId;
        document.getElementById('post-title').value = post.title;
        document.getElementById('post-excerpt').value = post.excerpt || '';
        document.getElementById('post-category').value = post.category || '';
        document.getElementById('post-tags').value = post.tags ? post.tags.join(', ') : '';
        document.getElementById('post-status').value = post.status;
        document.getElementById('post-meta-description').value = post.metaDescription || '';
        
        // Update excerpt counter
        const excerptCount = document.getElementById('excerpt-count');
        if (excerptCount) excerptCount.textContent = (post.excerpt || '').length;
        
        // Set content in Quill
        if (quill) {
            quill.root.innerHTML = post.content;
        }
        
        // Show featured image if exists
        if (post.featuredImage) {
            featuredImageData = post.featuredImage;
            showImagePreview(post.featuredImage.url);
        }
        
        // Update form title
        document.getElementById('post-form-title').textContent = 'Edit Post';
        document.getElementById('save-btn-text').textContent = 'Update Post';
        
        // Navigate to form
        showView('new-post');
        document.querySelector('.nav-item[data-view="new-post"]').classList.add('active');
        document.querySelector('.nav-item[data-view="posts"]').classList.remove('active');
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        alert('Error loading post: ' + error.message);
    }
}

// Delete post
async function deletePost(postId, postTitle) {
    if (!confirm(`Are you sure you want to delete "${postTitle}"?`)) {
        return;
    }
    
    try {
        await API.deletePost(postId);
        loadAdminPosts();
        alert('Post deleted successfully');
    } catch (error) {
        alert('Error deleting post: ' + error.message);
    }
}

// Setup post form
function setupPostForm() {
    // Initialize Quill editor
    quill = new Quill('#editor-container', {
        theme: 'snow',
        modules: {
            toolbar: [
                [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                ['bold', 'italic', 'underline', 'strike'],
                ['blockquote', 'code-block'],
                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                [{ 'script': 'sub'}, { 'script': 'super' }],
                [{ 'indent': '-1'}, { 'indent': '+1' }],
                ['link', 'image'],
                [{ 'color': [] }, { 'background': [] }],
                [{ 'align': [] }],
                ['clean']
            ]
        },
        placeholder: 'Write your post content here...'
    });
    
    // Excerpt character counter
    const excerptInput = document.getElementById('post-excerpt');
    const excerptCount = document.getElementById('excerpt-count');
    if (excerptInput && excerptCount) {
        excerptInput.addEventListener('input', () => {
            excerptCount.textContent = excerptInput.value.length;
        });
    }
    
    // Form submission
    const form = document.getElementById('post-form');
    if (form) {
        form.addEventListener('submit', handlePostSubmit);
    }
}

// Handle post form submission
async function handlePostSubmit(e) {
    e.preventDefault();
    
    const submitBtn = document.querySelector('#post-form button[type="submit"]');
    const btnText = document.getElementById('save-btn-text');
    const originalText = btnText.textContent;
    
    submitBtn.disabled = true;
    btnText.textContent = 'Saving...';
    
    try {
        const postData = {
            title: document.getElementById('post-title').value,
            excerpt: document.getElementById('post-excerpt').value,
            content: quill.root.innerHTML,
            category: document.getElementById('post-category').value,
            tags: document.getElementById('post-tags').value
                .split(',')
                .map(tag => tag.trim())
                .filter(tag => tag),
            status: document.getElementById('post-status').value,
            metaDescription: document.getElementById('post-meta-description').value,
            featuredImage: featuredImageData
        };
        
        if (currentEditingPostId) {
            await API.updatePost(currentEditingPostId, postData);
            alert('Post updated successfully!');
        } else {
            await API.createPost(postData);
            alert('Post created successfully!');
        }
        
        resetPostForm();
        showView('posts');
        loadAdminPosts();
        
        // Update nav
        document.querySelector('.nav-item[data-view="posts"]').classList.add('active');
        document.querySelector('.nav-item[data-view="new-post"]').classList.remove('active');
    } catch (error) {
        alert('Error saving post: ' + error.message);
    } finally {
        submitBtn.disabled = false;
        btnText.textContent = originalText;
    }
}

// Reset post form
function resetPostForm() {
    currentEditingPostId = null;
    featuredImageData = null;
    
    document.getElementById('post-form').reset();
    document.getElementById('post-id').value = '';
    
    if (quill) {
        quill.setContents([]);
    }
    
    document.getElementById('post-form-title').textContent = 'New Post';
    document.getElementById('save-btn-text').textContent = 'Save Post';
    document.getElementById('excerpt-count').textContent = '0';
    document.getElementById('featured-image-preview').innerHTML = '';
}

// Setup image upload
function setupImageUpload() {
    const dropzone = document.getElementById('image-dropzone');
    const fileInput = document.getElementById('image-upload');
    
    if (!dropzone || !fileInput) return;
    
    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    // Highlight on drag
    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, () => {
            dropzone.classList.add('drag-over');
        });
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, () => {
            dropzone.classList.remove('drag-over');
        });
    });
    
    // Handle drop
    dropzone.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleImageUpload(files[0]);
        }
    });
    
    // Handle file input
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleImageUpload(e.target.files[0]);
        }
    });
}

// Handle image upload
async function handleImageUpload(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
    }
    
    try {
        const data = await API.uploadImage(file);
        featuredImageData = {
            url: data.url,
            alt: '',
            width: data.width,
            height: data.height
        };
        showImagePreview(data.url);
    } catch (error) {
        alert('Error uploading image: ' + error.message);
    }
}

// Show image preview
function showImagePreview(imageUrl) {
    const preview = document.getElementById('featured-image-preview');
    if (!preview) return;
    
    preview.innerHTML = `
        <img src="http://localhost:5000${imageUrl}" alt="Featured image">
        <div class="image-preview-actions">
            <button onclick="removeImage()" type="button">Remove</button>
        </div>
    `;
}

// Remove image
function removeImage() {
    featuredImageData = null;
    document.getElementById('featured-image-preview').innerHTML = '';
}

// Load subscriber stats
async function loadSubscriberStats() {
    try {
        const data = await API.getSubscriberCount();
        document.getElementById('total-subscribers').textContent = data.count;
        document.getElementById('verified-subscribers').textContent = data.count;
    } catch (error) {
        console.error('Error loading subscriber stats:', error);
    }
}
