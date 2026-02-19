// OpenID Authentication Handler
// This is a client-side demo. In production, OpenID authentication should be handled by a backend server.

// Store session state in localStorage (in production, use secure session management)
const AUTH_STORAGE_KEY = 'summithunter_auth';

// Check if user is logged in
function isLoggedIn() {
    const auth = localStorage.getItem(AUTH_STORAGE_KEY);
    if (auth) {
        try {
            const authData = JSON.parse(auth);
            // Check if session is still valid (24 hours)
            if (Date.now() - authData.timestamp < 24 * 60 * 60 * 1000) {
                return authData;
            } else {
                // Session expired
                localStorage.removeItem(AUTH_STORAGE_KEY);
                return null;
            }
        } catch (e) {
            return null;
        }
    }
    return null;
}

// Save auth session
function saveAuthSession(provider, userData) {
    const authData = {
        provider: provider,
        user: userData,
        timestamp: Date.now()
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
}

// Clear auth session
function logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    window.location.href = 'index.html';
}

// Login with OpenID provider
function loginWithOpenID(provider) {
    // In production, this would redirect to the OpenID provider's authorization endpoint
    // For demo purposes, we'll simulate a successful login

    console.log(`Initiating login with ${provider}...`);

    // Show loading state
    alert(`Redirecting to ${provider} for authentication...\n\nIn production, this would:\n1. Redirect to ${provider}'s login page\n2. Request authorization\n3. Redirect back with authentication token\n4. Verify token on server\n5. Create user session`);

    // Simulate successful login for demo
    const userData = {
        name: 'Demo User',
        email: `demo@${provider}.com`,
        id: Math.random().toString(36).substr(2, 9)
    };

    saveAuthSession(provider, userData);

    // Redirect to events page or intended destination
    const returnUrl = sessionStorage.getItem('return_url') || 'events.html';
    sessionStorage.removeItem('return_url');
    window.location.href = returnUrl;
}

// Show custom OpenID form
function showCustomOpenIDForm() {
    document.getElementById('custom-openid-form').style.display = 'block';
}

// Hide custom OpenID form
function hideCustomOpenIDForm() {
    document.getElementById('custom-openid-form').style.display = 'none';
}

// Submit custom OpenID
function submitCustomOpenID(event) {
    event.preventDefault();
    const openidUrl = document.getElementById('openid-url').value;

    console.log(`Initiating login with custom OpenID provider: ${openidUrl}`);

    alert(`Connecting to OpenID provider at:\n${openidUrl}\n\nIn production, this would:\n1. Discover OpenID configuration\n2. Redirect to provider's login\n3. Handle authentication callback\n4. Create user session`);

    // Simulate successful login
    const userData = {
        name: 'Demo User',
        email: 'demo@custom-provider.com',
        id: Math.random().toString(36).substr(2, 9)
    };

    saveAuthSession('custom', userData);

    const returnUrl = sessionStorage.getItem('return_url') || 'events.html';
    sessionStorage.removeItem('return_url');
    window.location.href = returnUrl;
}

// Handle event registration click
function handleEventRegistration(event, eventId) {
    const auth = isLoggedIn();

    if (!auth) {
        // Not logged in - save intended destination and redirect to login
        event.preventDefault();
        sessionStorage.setItem('return_url', `events.html?register=${eventId}`);
        sessionStorage.setItem('event_id', eventId);
        window.location.href = 'login.html';
        return false;
    }

    // User is logged in - proceed with registration
    event.preventDefault();
    showEventRegistrationForm(eventId, auth);
    return false;
}

// Show event registration form (for logged-in users)
function showEventRegistrationForm(eventId, auth) {
    // In production, this would show a registration form or modal
    const eventNames = {
        'trail-maintenance': 'Trail Maintenance at Mount Rainier National Park',
        'ski-workshop': 'Ski and Snowboard Maintenance Workshop',
        'climbing-seminar': 'Big Wall Climbing Techniques Seminar',
        'spring-hike': 'Spring Community Hike'
    };

    const eventName = eventNames[eventId] || 'Event';

    const confirmed = confirm(
        `Register for: ${eventName}\n\n` +
        `Logged in as: ${auth.user.name} (${auth.user.email})\n\n` +
        `Your information will be used to complete registration.\n\n` +
        `Click OK to confirm registration.`
    );

    if (confirmed) {
        alert(`Registration successful!\n\nYou're registered for: ${eventName}\n\nA confirmation email has been sent to ${auth.user.email}`);
        // In production, send registration to backend
    }
}

// Update UI based on login state
function updateNavForAuth() {
    const auth = isLoggedIn();
    const loginBtn = document.querySelector('.btn-login');

    if (auth && loginBtn) {
        // User is logged in - update button
        loginBtn.textContent = auth.user.name.split(' ')[0];
        loginBtn.onclick = function(e) {
            e.preventDefault();
            showUserMenu();
        };
    }
}

// Show user menu
function showUserMenu() {
    const auth = isLoggedIn();
    if (!auth) return;

    const action = confirm(
        `Logged in as: ${auth.user.name}\n${auth.user.email}\n\n` +
        `Provider: ${auth.provider}\n\n` +
        `Click OK to logout, or Cancel to stay logged in.`
    );

    if (action) {
        logout();
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateNavForAuth();

    // Check if returning from login with event registration intent
    const urlParams = new URLSearchParams(window.location.search);
    const registerEventId = urlParams.get('register');
    const savedEventId = sessionStorage.getItem('event_id');

    if (registerEventId || savedEventId) {
        const eventId = registerEventId || savedEventId;
        sessionStorage.removeItem('event_id');

        const auth = isLoggedIn();
        if (auth) {
            // Show registration form
            setTimeout(() => {
                showEventRegistrationForm(eventId, auth);
            }, 500);
        }
    }
});

// Production Implementation Notes:
//
// For a real OpenID implementation, you would need:
//
// 1. Backend Server (Node.js, Python, etc.)
//    - Handle OpenID discovery
//    - Manage authorization flow
//    - Verify tokens securely
//    - Store user sessions
//
// 2. OpenID Connect Library
//    - passport-openidconnect (Node.js)
//    - python-openid (Python)
//    - Or use provider-specific SDKs
//
// 3. Security Considerations
//    - Never store sensitive tokens in localStorage
//    - Use secure, httpOnly cookies for sessions
//    - Implement CSRF protection
//    - Use HTTPS for all authentication flows
//    - Validate state parameter
//    - Implement token refresh
//
// 4. Provider Configuration
//    - Register your app with each provider
//    - Obtain client ID and secret
//    - Configure redirect URIs
//    - Set appropriate scopes
//
// 5. Database
//    - Store user profiles
//    - Track event registrations
//    - Manage user preferences
