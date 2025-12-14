// Blog Page Functionality

let currentPage = 1;
let currentCategory = '';
let currentTag = '';

// Initialize blog page
document.addEventListener('DOMContentLoaded', () => {
    loadPosts();
    loadSubscriberCount();
    loadTagsAndCategories();
    setupSubscribeForm();
    setupFilters();
});

// Load posts
async function loadPosts() {
    const container = document.getElementById('posts-container');
    if (!container) return;
    
    container.innerHTML = '<div class="loading">Loading articles...</div>';
    
    try {
        const params = {
            page: currentPage,
            limit: 9
        };
        
        if (currentCategory) params.category = currentCategory;
        if (currentTag) params.tag = currentTag;
        
        const data = await API.getPosts(params);
        
        if (data.posts.length === 0) {
            container.innerHTML = '<div class="loading">No articles found.</div>';
            return;
        }
        
        container.innerHTML = '';
        data.posts.forEach(post => {
            const card = createPostCard(post);
            container.appendChild(card);
        });
        
        renderPagination(data.currentPage, data.totalPages);
    } catch (error) {
        console.error('Error loading posts:', error);
        container.innerHTML = '<div class="loading">Error loading articles. Please try again.</div>';
    }
}

// Create post card element
function createPostCard(post) {
    const card = document.createElement('article');
    card.className = 'post-card';
    
    const imageHtml = post.featuredImage 
        ? `<img src="http://localhost:5000${post.featuredImage.url}" alt="${post.featuredImage.alt || post.title}" class="post-image">`
        : '<div class="post-image" style="background: linear-gradient(135deg, #1e1e1e, #2a2a2a);"></div>';
    
    const tagsHtml = post.tags && post.tags.length > 0
        ? `<div class="post-tags">
            ${post.tags.map(tag => `<span class="post-tag">${tag}</span>`).join('')}
           </div>`
        : '';
    
    card.innerHTML = `
        ${imageHtml}
        <div class="post-content">
            <div class="post-meta">
                <span>📅 ${formatDate(post.publishedAt)}</span>
                <span>⏱️ ${formatReadTime(post.readTime)}</span>
                ${post.views ? `<span>👁️ ${post.views}</span>` : ''}
            </div>
            <h3 class="post-title">
                <a href="post.html?slug=${post.slug}">${post.title}</a>
            </h3>
            <p class="post-excerpt">${post.excerpt || ''}</p>
            ${tagsHtml}
        </div>
    `;
    
    card.onclick = () => {
        window.location.href = `post.html?slug=${post.slug}`;
    };
    
    return card;
}

// Render pagination
function renderPagination(current, total) {
    const container = document.getElementById('pagination');
    if (!container || total <= 1) {
        if (container) container.innerHTML = '';
        return;
    }
    
    let html = '';
    
    // Previous button
    html += `<button class="page-btn" onclick="changePage(${current - 1})" ${current === 1 ? 'disabled' : ''}>
        ← Previous
    </button>`;
    
    // Page numbers
    for (let i = 1; i <= total; i++) {
        if (i === 1 || i === total || (i >= current - 2 && i <= current + 2)) {
            html += `<button class="page-btn ${i === current ? 'active' : ''}" onclick="changePage(${i})">
                ${i}
            </button>`;
        } else if (i === current - 3 || i === current + 3) {
            html += '<span style="padding: 0 0.5rem; color: var(--text-muted);">...</span>';
        }
    }
    
    // Next button
    html += `<button class="page-btn" onclick="changePage(${current + 1})" ${current === total ? 'disabled' : ''}>
        Next →
    </button>`;
    
    container.innerHTML = html;
}

// Change page
function changePage(page) {
    currentPage = page;
    loadPosts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Load subscriber count
async function loadSubscriberCount() {
    try {
        const data = await API.getSubscriberCount();
        const countElement = document.getElementById('subscriber-count');
        if (countElement) {
            countElement.textContent = data.count;
        }
    } catch (error) {
        console.error('Error loading subscriber count:', error);
    }
}

// Load tags and categories
async function loadTagsAndCategories() {
    try {
        const data = await API.getTagsAndCategories();
        
        // Populate category filter
        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter && data.categories) {
            data.categories.forEach(category => {
                if (category) {
                    const option = document.createElement('option');
                    option.value = category;
                    option.textContent = category;
                    categoryFilter.appendChild(option);
                }
            });
        }
        
        // Populate tags filter
        const tagsFilter = document.getElementById('tags-filter');
        if (tagsFilter && data.tags) {
            data.tags.slice(0, 10).forEach(tag => {
                if (tag) {
                    const button = document.createElement('button');
                    button.className = 'tag-button';
                    button.textContent = tag;
                    button.onclick = () => filterByTag(tag, button);
                    tagsFilter.appendChild(button);
                }
            });
        }
    } catch (error) {
        console.error('Error loading tags and categories:', error);
    }
}

// Setup filters
function setupFilters() {
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', (e) => {
            currentCategory = e.target.value;
            currentPage = 1;
            loadPosts();
        });
    }
}

// Filter by tag
function filterByTag(tag, button) {
    // Toggle active state
    const allTagButtons = document.querySelectorAll('.tag-button');
    allTagButtons.forEach(btn => btn.classList.remove('active'));
    
    if (currentTag === tag) {
        currentTag = '';
    } else {
        currentTag = tag;
        button.classList.add('active');
    }
    
    currentPage = 1;
    loadPosts();
}

// Setup subscribe form
function setupSubscribeForm() {
    const form = document.getElementById('subscribe-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const name = document.getElementById('name').value;
        const submitBtn = form.querySelector('button[type="submit"]');
        
        submitBtn.disabled = true;
        submitBtn.textContent = 'Subscribing...';
        
        try {
            await API.subscribe(email, name);
            showMessage('subscribe-message', 'Success! Please check your email to verify your subscription.', 'success');
            form.reset();
            
            // Reload subscriber count
            setTimeout(() => {
                loadSubscriberCount();
            }, 1000);
        } catch (error) {
            showError('subscribe-message', error.message || 'Failed to subscribe. Please try again.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Subscribe';
        }
    });
}
