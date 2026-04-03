/* b:\All\1\jj2b\js\script.js */

/**
 * Update Kick Stream Status and Follower Count
 * Fetches real-time data from Kick API via a CORS proxy.
 */
async function updateKickStatus() {
    const statusEl = document.getElementById('stream-status');
    const followersEl = document.getElementById('follower-count');
    
    if (!statusEl || !followersEl) return;

    const channelName = 'jaber1';
    // Using AllOrigins CORS proxy to bypass Kick's CORS protection
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(`https://kick.com/api/v1/channels/${channelName}`)}`;

    try {
        const response = await fetch(proxyUrl);
        if (!response.ok) throw new Error('Network response was not ok');
        
        const data = await response.json();
        const channelData = JSON.parse(data.contents);

        const isOnline = channelData.livestream !== null;
        const followersCount = channelData.followersCount;
        
        // Format followers count (e.g., 32500 -> 32.5K)
        let formattedFollowers = followersCount;
        if (followersCount >= 1000) {
            formattedFollowers = (followersCount / 1000).toFixed(1) + 'K';
        }

        // Update UI
        if (isOnline) {
            const viewers = channelData.livestream.viewer_count || 0;
            statusEl.innerHTML = `<span class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span><span>بث مباشر الآن! (${viewers} مشاهد)</span>`;
            statusEl.className = 'status-online text-sm flex items-center gap-1';
        } else {
            statusEl.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-500"></span><span>أوف لاين</span>';
            statusEl.className = 'status-offline text-sm flex items-center gap-1';
        }
        
        followersEl.innerText = `${formattedFollowers} متابع`;
    } catch (error) {
        console.error('Error fetching Kick status:', error);
        // Fallback to manual value if API fails
        if (followersEl.innerText === 'جاري التحميل...') {
            followersEl.innerText = '32.5K متابع'; 
        }
    }
}

// Initial update and interval
document.addEventListener('DOMContentLoaded', () => {
    updateKickStatus();
    setInterval(updateKickStatus, 60000); // Update every minute

    // Custom Cursor logic
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    if (!isTouchDevice) {
        const cursor = document.createElement('div');
        cursor.className = 'cursor';
        document.body.appendChild(cursor);

        const follower = document.createElement('div');
        follower.className = 'cursor-follower';
        document.body.appendChild(follower);

        document.addEventListener('mousemove', (e) => {
            cursor.style.left = `${e.clientX - 10}px`;
            cursor.style.top = `${e.clientY - 10}px`;
            follower.style.left = `${e.clientX - 4}px`;
            follower.style.top = `${e.clientY - 4}px`;
        });

        // Cursor scale on hover
        document.querySelectorAll('a, .card').forEach(link => {
            link.addEventListener('mouseenter', () => {
                cursor.style.transform = 'scale(1.5)';
                follower.style.transform = 'scale(0.5)';
            });
            link.addEventListener('mouseleave', () => {
                cursor.style.transform = 'scale(1)';
                follower.style.transform = 'scale(1)';
            });
        });
    }

    // AOS initialization
    if (typeof AOS !== 'undefined') {
        AOS.init({
            once: true,
            mirror: false
        });
    }
});

// Basic security to discourage simple copying (Optional)
/*
document.addEventListener('contextmenu', (e) => {
    // e.preventDefault(); 
    // Not truly secure, but requested by some users to deter casual inspection
});
*/
