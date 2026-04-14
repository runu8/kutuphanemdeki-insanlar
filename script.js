document.addEventListener('DOMContentLoaded', () => {
    const book = document.getElementById('book');

    window.handleBloggerFeed = function(data) {
        let posts = data.feed.entry || [];
        
        posts.sort((a, b) => new Date(b.published.$t) - new Date(a.published.$t));
        
        renderBook(posts);
        initBookInteraction();
    };

    const script = document.createElement('script');
    script.src = 'https://kutuphanemdekinsanlar.blogspot.com/feeds/posts/default?alt=json-in-script&callback=handleBloggerFeed';
    script.onerror = () => {
        book.innerHTML = '<p style="text-align:center; padding: 100px; color: white;">Ağ tabanlı hata oluştu (Error loading posts).</p>';
    };
    document.body.appendChild(script);

    function cleanContentSnippet(htmlString) {
        let tempDiv = document.createElement("div");
        tempDiv.innerHTML = htmlString;
        let text = tempDiv.textContent || tempDiv.innerText || "";
        return text.split(' ').slice(0, 35).join(' ') + '...';
    }

    function renderBook(posts) {
        let html = '';

        const starPath = "M 20 8 C 20 14 16 18 8 18 C 16 18 20 22 20 28 C 20 22 24 18 32 18 C 24 18 20 14 20 8 Z";
        const svgFilters = `
        <svg style="width:0;height:0;position:absolute;"><defs>
            <linearGradient id="goldFiligree" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f9e596" />
                <stop offset="25%" stop-color="#dcb35c" />
                <stop offset="50%" stop-color="#fceabb" />
                <stop offset="75%" stop-color="#b2832a" />
                <stop offset="100%" stop-color="#f9e596" />
            </linearGradient>
            <filter id="raisedGold">
                <!-- Soft debossing effect mimicking foil stamped into leather -->
                <feDropShadow dx="-1" dy="-1" stdDeviation="0.5" flood-color="#000" flood-opacity="0.8"/>
                <feDropShadow dx="1" dy="1" stdDeviation="0.8" flood-color="#fff" flood-opacity="0.2"/>
            </filter>
        </defs></svg>
        `;

        const scatteredStars = `
        <div class="elegant-stars">
            <svg viewBox="0 0 40 40" class="north-star" style="top: 15%; left: 30%; width: 22px; height: 22px;"><path d="${starPath}" fill="url(#goldFiligree)" stroke="none"/></svg>
            <svg viewBox="0 0 40 40" class="north-star" style="top: 22%; left: 38%; width: 30px; height: 30px;"><path d="${starPath}" fill="url(#goldFiligree)" stroke="none"/></svg>
            <svg viewBox="0 0 40 40" class="north-star" style="top: 35%; left: 22%; width: 16px; height: 16px;"><path d="${starPath}" fill="url(#goldFiligree)" stroke="none"/></svg>
            <svg viewBox="0 0 40 40" class="north-star" style="top: 25%; right: 30%; width: 28px; height: 28px;"><path d="${starPath}" fill="url(#goldFiligree)" stroke="none"/></svg>
            <svg viewBox="0 0 40 40" class="north-star" style="top: 32%; right: 25%; width: 20px; height: 20px;"><path d="${starPath}" fill="url(#goldFiligree)" stroke="none"/></svg>
            <svg viewBox="0 0 40 40" class="north-star" style="bottom: 35%; left: 35%; width: 24px; height: 24px;"><path d="${starPath}" fill="url(#goldFiligree)" stroke="none"/></svg>
            <svg viewBox="0 0 40 40" class="north-star" style="bottom: 28%; right: 28%; width: 18px; height: 18px;"><path d="${starPath}" fill="url(#goldFiligree)" stroke="none"/></svg>
            <svg viewBox="0 0 40 40" class="north-star" style="bottom: 18%; left: 45%; width: 14px; height: 14px;"><path d="${starPath}" fill="url(#goldFiligree)" stroke="none"/></svg>
        </div>
        `;

        const raisedBands = `
        <div class="raised-bands">
            <div class="band" style="top: 15%;"></div>
            <div class="band" style="top: 35%;"></div>
            <div class="band" style="top: 55%;"></div>
            <div class="band" style="top: 75%;"></div>
        </div>
        `;

        html += `
            <div class="leaf">
                <div class="page front cover">
                    <div class="cover-bg-noise"></div>
                    <div class="spine-hinge"></div>
                    ${raisedBands}
                    ${svgFilters}
                    ${scatteredStars}
                    <div class="cover-content">
                        <h1 class="embossed-title">kütüphanemdeki<br>insanlar</h1>
                    </div>
                </div>
                <div class="page back inner-cover"></div>
            </div>
        `;

        for (let i = 0; i < posts.length; i += 2) {
            const postFront = posts[i];
            const postBack = posts[i + 1];

            html += `<div class="leaf">`;
            html += createPageHtml(postFront, 'front', i + 1);

            if (postBack) {
                html += createPageHtml(postBack, 'back', i + 2);
            } else {
                html += `<div class="page back back-cover"></div>`;
            }
            html += `</div>`;
        }

        if (posts.length % 2 === 0 && posts.length > 0) {
             html += `
                <div class="leaf">
                    <div class="page front empty-page"></div>
                    <div class="page back back-cover"></div>
                </div>
            `;
        }

        book.innerHTML = html;
    }

    function createPageHtml(post, side, pageNum) {
        const title = post.title.$t;
        const rawContent = post.content ? post.content.$t : (post.summary ? post.summary.$t : '');
        const snippet = cleanContentSnippet(rawContent);
        
        const linkObj = post.link.find(l => l.rel === 'alternate');
        const href = linkObj ? linkObj.href : '#';
        const date = new Date(post.published.$t).toLocaleDateString('tr-TR');

        return `
            <a href="${href}" target="_blank" class="page ${side} poem page-link">
                <div class="poem-header">
                    <span class="num">${date}</span>
                    <h2>${title}</h2>
                </div>
                <div class="poem-body snippet">
                    ${snippet}
                </div>
                <div class="read-more">Yazının devamı →</div>
                <div class="page-number">${pageNum}</div>
            </a>
        `;
    }

    function loadArchiveCards() {
        const archiveContainer = document.getElementById('archive-container');
        if (!archiveContainer) return;

        fetch('posts.json')
            .then(response => response.json())
            .then(posts => {
                let html = '';
                posts.forEach(post => {
                    html += `
                        <a href="#" class="feed-item">
                            <div class="feed-date">${post.date}</div>
                            <h3>${post.title}</h3>
                            <div class="feed-snippet">${post.snippet}</div>
                        </a>
                    `;
                });
                archiveContainer.innerHTML = html;
            })
            .catch(error => console.error('Error loading posts.json:', error));
    }
    
    loadArchiveCards();
    function initBookInteraction() {
        const leaves = document.querySelectorAll('.leaf');
        let currentLeafIndex = 0; 
        
        leaves.forEach(leaf => {
            leaf.style.transition = 'transform 0.8s cubic-bezier(0.645, 0.045, 0.355, 1)';
        });
        
        const setZIndexes = () => {
            leaves.forEach((leaf, i) => {
                leaf.style.transition = 'transform 0.8s cubic-bezier(0.645, 0.045, 0.355, 1)';
                if (i < currentLeafIndex) {
                    leaf.style.zIndex = i + 1;
                    leaf.style.transform = 'rotateY(-180deg)';
                } else {
                    leaf.style.zIndex = leaves.length - i + 10;
                    leaf.style.transform = 'rotateY(0deg)';
                }
            });
            if (leaves.length > 0) {
                let shift = 0;
                if (currentLeafIndex === 0) shift = -25; 
                else if (currentLeafIndex === leaves.length) shift = 25; 
                else shift = 0; 
                book.style.transform = `translateX(${shift}%)`;
                book.style.transition = 'transform 0.8s cubic-bezier(0.645, 0.045, 0.355, 1)';
            }
        };

        setZIndexes();

        let isDragging = false;
        let startX = 0;
        let lastDragDistance = 0;
        let activeLeafIndex = null;
        let dragDirection = null; 
        const swipeThreshold = 15; 

        document.querySelectorAll('.page-link').forEach(link => {
            link.addEventListener('click', (e) => {
                const bookRect = book.getBoundingClientRect();
                const navZoneWidth = 50;
                const clientX = (e.clientX !== undefined) ? e.clientX : (e.touches ? e.touches[0].clientX : 0);
                const isRightNav = clientX > bookRect.right - navZoneWidth;
                const isLeftNav = clientX < bookRect.left + navZoneWidth;

                if (Math.abs(lastDragDistance) > 5 || isRightNav || isLeftNav) {
                    e.preventDefault();
                }
            });
        });

        const getClientX = (e) => e.touches ? e.touches[0].clientX : e.clientX;
        const getClientY = (e) => e.touches ? e.touches[0].clientY : e.clientY;

        const onStart = (e) => {
            const clientX = getClientX(e);
            const clientY = getClientY(e);
            const bookRect = book.getBoundingClientRect();
            
            if (clientY < bookRect.top || clientY > bookRect.bottom || clientX < bookRect.left || clientX > bookRect.right) return;
            if (e.target.closest('.feed-container')) return;

            const navZoneWidth = 50;
            const isRightPage = clientX > bookRect.right - navZoneWidth;
            const isLeftPage = clientX < bookRect.left + navZoneWidth;

            if (!isRightPage && !isLeftPage) return;

            isDragging = true;
            startX = clientX;
            lastDragDistance = 0;

            if (isRightPage && currentLeafIndex < leaves.length) {
                activeLeafIndex = currentLeafIndex;
                dragDirection = 'left';
            } else if (isLeftPage && currentLeafIndex > 0) {
                activeLeafIndex = currentLeafIndex - 1;
                dragDirection = 'right';
            } else {
                activeLeafIndex = null;
            }

            if (activeLeafIndex !== null) {
                leaves[activeLeafIndex].style.transition = 'none';
                leaves[activeLeafIndex].style.zIndex = 1000;
            }
        };

        const onMove = (e) => {
            if (!isDragging) {
                if (!e.touches) {
                    const clientX = getClientX(e);
                    const clientY = getClientY(e);
                    const bookRect = book.getBoundingClientRect();
                    const navZoneWidth = 50;
                    if (clientY >= bookRect.top && clientY <= bookRect.bottom && clientX >= bookRect.left && clientX <= bookRect.right && !e.target.closest('.feed-container')) {
                           const isRightPage = clientX > bookRect.right - navZoneWidth;
                           const isLeftPage = clientX < bookRect.left + navZoneWidth;
                           if ((isRightPage && currentLeafIndex < leaves.length) || (isLeftPage && currentLeafIndex > 0)) {
                               document.body.style.cursor = 'pointer';
                           } else {
                               document.body.style.cursor = 'default';
                           }
                    } else {
                        document.body.style.cursor = 'default';
                    }
                }
                return;
            }

            if (activeLeafIndex !== null) {
                if(e.cancelable) e.preventDefault();
                const clientX = getClientX(e);
                const deltaX = clientX - startX;
                lastDragDistance = deltaX;
                
                let rotation = 0;
                const leafWidth = book.offsetWidth / 2;
                
                if (dragDirection === 'left') {
                    rotation = Math.max(-180, Math.min(0, (deltaX / leafWidth) * 180));
                } else if (dragDirection === 'right') {
                    rotation = -180 + Math.min(180, Math.max(0, (deltaX / leafWidth) * 180));
                }
                leaves[activeLeafIndex].style.transform = `rotateY(${rotation}deg)`;
            }
        };

        const onEnd = (e) => {
            if (!isDragging) return;
            isDragging = false;
            document.body.style.cursor = 'default';

            if (activeLeafIndex === null) return;

            const leaf = leaves[activeLeafIndex];
            leaf.style.transition = 'transform 0.8s cubic-bezier(0.645, 0.045, 0.355, 1)';

            const isClickOrTap = Math.abs(lastDragDistance) < 5;
            let pageTurned = false;

            if (isClickOrTap) {
                if (dragDirection === 'left' && currentLeafIndex < leaves.length) {
                    leaf.style.transform = `rotateY(-180deg)`;
                    currentLeafIndex++;
                    pageTurned = true;
                } else if (dragDirection === 'right' && currentLeafIndex > 0) {
                    leaf.style.transform = `rotateY(0deg)`;
                    currentLeafIndex--;
                    pageTurned = true;
                }
            } else {
                if (dragDirection === 'left') {
                    if (lastDragDistance < -swipeThreshold) {
                        leaf.style.transform = `rotateY(-180deg)`;
                        currentLeafIndex++;
                        pageTurned = true;
                    } else {
                        leaf.style.transform = `rotateY(0deg)`;
                    }
                } else if (dragDirection === 'right') {
                    if (lastDragDistance > swipeThreshold) {
                        leaf.style.transform = `rotateY(0deg)`;
                        currentLeafIndex--;
                        pageTurned = true;
                    } else {
                        leaf.style.transform = `rotateY(-180deg)`;
                    }
                }
            }
            
            if (pageTurned) {
                playPaperTurnSound();
            }
            
            setTimeout(() => setZIndexes(), 800);
            activeLeafIndex = null;
        };

        document.addEventListener('mousedown', onStart);
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onEnd);
        
        document.addEventListener('touchstart', onStart, {passive: true});
        document.addEventListener('touchmove', onMove, {passive: false});
        document.addEventListener('touchend', onEnd);
    }
});

// Ambient Dust Generator
const dustContainer = document.getElementById('dust-container');
if (dustContainer) {
  for (let i = 0; i < 150; i++) {
    let particle = document.createElement('div');
    particle.classList.add('dust-particle');
    let size = Math.random() * 3 + 1; // 1px to 4px
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    particle.style.left = Math.random() * 100 + 'vw';
    particle.style.animationDuration = (Math.random() * 20 + 10) + 's'; // 10s to 30s float time
    particle.style.animationDelay = Math.random() * 15 + 's';
    particle.style.opacity = Math.random() * 0.6 + 0.1;
    dustContainer.appendChild(particle);
  }
}

// Spotlight & Glare Logic
const root = document.documentElement;
document.addEventListener('mousemove', (e) => {
  root.style.setProperty('--mouse-x', e.clientX + 'px');
  root.style.setProperty('--mouse-y', e.clientY + 'px');
});

// 3D Parallax Tilt Effect with Dynamic Box-Shadow
const bookEl = document.getElementById('book-wrapper');
if (bookEl) {
  bookEl.addEventListener('mousemove', (e) => {
    const rect = bookEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Calculate rotation (max 8 degrees for dramatic effect)
    const rotateX = ((y - centerY) / centerY) * -8; 
    const rotateY = ((x - centerX) / centerX) * 8;
    
    // Calculate dynamic shadow tracking opposite to tilt direction
    const shadowX = ((centerX - x) / centerX) * 40;
    const shadowY = ((centerY - y) / centerY) * 40;
    
    bookEl.style.transform = `perspective(2000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    
    // Update Glare position
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;
    bookEl.style.setProperty('--glare-x', `${glareX}%`);
    bookEl.style.setProperty('--glare-y', `${glareY}%`);
  });

  bookEl.addEventListener('mouseleave', () => {
    // Reset to flat when mouse leaves
    bookEl.style.transform = `perspective(2000px) rotateX(0deg) rotateY(0deg)`;
    bookEl.style.setProperty('--glare-x', `50%`);
    bookEl.style.setProperty('--glare-y', `50%`);
    bookEl.style.transition = `transform 0.5s ease-out`; 
  });
}
