// Individual Post Page

document.addEventListener('DOMContentLoaded', () => {
    loadPost();
});

async function loadPost() {
    const urlParams = new URLSearchParams(window.location.search);
    const slug = urlParams.get('slug');
    
    if (!slug) {
        showError();
        return;
    }
    
    try {
        const post = await API.getPostBySlug(slug);
        renderPost(post);
    } catch (error) {
        console.error('Error loading post:', error);
        showError();
    }
}

function renderPost(post) {
    const article = document.getElementById('post-article');
    
    // Update page title and meta
    document.getElementById('page-title').textContent = `${post.title} - The Nullable Byte`;
    if (post.metaDescription) {
        document.getElementById('page-description').setAttribute('content', post.metaDescription);
    }
    
    // Featured image
    const featuredImageHtml = post.featuredImage
        ? `<img src="http://localhost:5000${post.featuredImage.url}" 
                alt="${post.featuredImage.alt || post.title}" 
                class="post-featured-image">`
        : '';
    
    // Tags
    const tagsHtml = post.tags && post.tags.length > 0
        ? `<div class="post-tags-section">
            <h4>Tags</h4>
            <div class="post-tags-list">
                ${post.tags.map(tag => 
                    `<span class="post-tag" onclick="window.location.href='index.html?tag=${encodeURIComponent(tag)}'">${tag}</span>`
                ).join('')}
            </div>
           </div>`
        : '';
    
    // Author bio
    const authorAvatar = post.author.avatar
        ? `<img src="http://localhost:5000${post.author.avatar}" alt="${post.author.name}">`
        : '👤';
    
    const authorBio = post.author.bio || 'No bio available';
    
    article.innerHTML = `
        <a href="index.html" class="back-link">← Back to all posts</a>
        
        <header class="post-header">
            <h1>${post.title}</h1>
            <div class="post-header-meta">
                <span>📅 ${formatDate(post.publishedAt)}</span>
                <span>⏱️ ${formatReadTime(post.readTime)}</span>
                <span>👁️ ${post.views}</span>
                ${post.category ? `<span>📁 ${post.category}</span>` : ''}
            </div>
        </header>
        
        ${featuredImageHtml}
        
        <div class="post-body">
            ${post.content}
        </div>
        
        <footer class="post-footer">
            ${tagsHtml}
            
            <div class="author-bio">
                <div class="author-avatar">
                    ${authorAvatar}
                </div>
                <div class="author-info">
                    <h4>About ${post.author.name}</h4>
                    <p>${authorBio}</p>
                </div>
            </div>
        </footer>
    `;
}

function showError() {
    const article = document.getElementById('post-article');
    article.innerHTML = `
        <div style="text-align: center; padding: 4rem;">
            <h2>Post Not Found</h2>
            <p style="color: var(--text-secondary); margin-top: 1rem;">
                The post you're looking for doesn't exist or has been removed.
            </p>
            <a href="index.html" class="btn-primary" style="display: inline-block; margin-top: 2rem; padding: 1rem 2rem; text-decoration: none;">
                Back to Home
            </a>
        </div>
    `;
}
