/* ==========================================================================
   LearnWithSule - Main JavaScript Functionality
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Dark Mode Management
    initDarkMode();

    // 2. Mobile Navigation Toggle
    initMobileNav();

    // 2b. Dynamic Grid Loader (Load custom courses/resources from CMS)
    loadCustomContentIntoGrids();

    // 3. Card Search and Filter Logic
    initSearchAndFilter();

    // 4. Table of Contents & Reading Progress Highlight (for Lesson pages)
    initTOCAndReadingProgress();

    // 5. Authentication and Login/Signup State
    initAuth();

    // 6. Interactive Floating Recommendation Chatbot
    initChatbot();

    // 7. Creator Dashboard CMS Logic
    initDashboard();
});

/**
 * Initialize Dark Mode toggle and persistence
 */
function initDarkMode() {
    const themeToggleBtn = document.querySelector('.theme-toggle-btn');
    if (!themeToggleBtn) return;

    // Check for saved theme preference or use system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
    }

    // Toggle theme on button click
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        let newTheme = 'light';

        if (currentTheme === 'light') {
            newTheme = 'dark';
        }

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });
}

/**
 * Mobile Navigation Drawer Toggle
 */
function initMobileNav() {
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (!mobileToggle || !navMenu) return;

    mobileToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        navMenu.classList.toggle('active');
        
        // Accessibility attribute update
        const expanded = navMenu.classList.contains('active');
        mobileToggle.setAttribute('aria-expanded', expanded);
    });

    // Close menu when clicking outside or on a link
    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
            navMenu.classList.remove('active');
            mobileToggle.setAttribute('aria-expanded', 'false');
        }
    });

    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            mobileToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

/**
 * Handles Real-time Search and Category Filtering for Cards
 */
function initSearchAndFilter() {
    const searchInput = document.querySelector('.search-input');
    const filterTags = document.querySelectorAll('.filter-tag');
    const cards = document.querySelectorAll('.card');

    if (!searchInput && filterTags.length === 0) return;

    let activeFilter = 'all';
    let searchQuery = '';

    const applyFilterAndSearch = () => {
        let matchesCount = 0;
        
        cards.forEach(card => {
            const cardCategory = card.getAttribute('data-category') || '';
            const cardTitle = card.querySelector('.card-title')?.textContent.toLowerCase() || '';
            const cardText = card.querySelector('.card-text')?.textContent.toLowerCase() || '';
            
            const matchesCategory = activeFilter === 'all' || cardCategory.toLowerCase() === activeFilter.toLowerCase();
            const matchesSearch = cardTitle.includes(searchQuery) || cardText.includes(searchQuery);

            if (matchesCategory && matchesSearch) {
                card.style.display = 'flex';
                matchesCount++;
            } else {
                card.style.display = 'none';
            }
        });

        // Handle empty search results feedback if container exists
        const noResultsMessage = document.getElementById('no-results-message');
        if (noResultsMessage) {
            if (matchesCount === 0) {
                noResultsMessage.style.display = 'block';
            } else {
                noResultsMessage.style.display = 'none';
            }
        }
    };

    // Listen to search keyboard inputs
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            applyFilterAndSearch();
        });
    }

    // Listen to category filters clicks
    filterTags.forEach(tag => {
        tag.addEventListener('click', () => {
            filterTags.forEach(t => t.classList.remove('active'));
            tag.classList.add('active');
            activeFilter = tag.getAttribute('data-filter') || 'all';
            applyFilterAndSearch();
        });
    });
}

/**
 * Handle Lesson Navigation highlighting and Table of Contents scrollspy
 */
function initTOCAndReadingProgress() {
    const tocLinks = document.querySelectorAll('.toc-link');
    const headings = document.querySelectorAll('.lesson-body h2, .lesson-body h3');

    if (tocLinks.length === 0 || headings.length === 0) return;

    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -60% 0px',
        threshold: 0
    };

    const headingObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                if (!id) return;

                // Highlight corresponding TOC item
                tocLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    headings.forEach(heading => {
        // Ensure every heading observed has an ID
        if (!heading.getAttribute('id')) {
            const id = heading.textContent
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            heading.setAttribute('id', id);
        }
        headingObserver.observe(heading);
    });
}

/**
 * Authentication and Login/Signup State Management
 */
function initAuth() {
    const authBtn = document.getElementById('nav-auth-btn');
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

    if (authBtn) {
        if (loggedInUser) {
            // Update auth button to represent Logout
            authBtn.textContent = 'Logout';
            authBtn.href = '#';
            
            // Insert a welcome badge
            const welcomeSpan = document.createElement('span');
            welcomeSpan.className = 'user-welcome';
            welcomeSpan.textContent = `Hi, ${loggedInUser.name.split(' ')[0]}`;
            authBtn.parentNode.insertBefore(welcomeSpan, authBtn);

            // Dynamically add a Dashboard link to the navigation menu
            const navMenu = authBtn.closest('.nav-menu');
            if (navMenu) {
                const dashboardLi = document.createElement('li');
                dashboardLi.className = 'nav-dashboard-item';
                dashboardLi.innerHTML = `<a href="dashboard.html" class="nav-link">Dashboard</a>`;
                navMenu.insertBefore(dashboardLi, authBtn.parentNode);
            }
            
            // Add click listener for Logout action
            authBtn.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('loggedInUser');
                alert('You have successfully logged out.');
                window.location.reload();
            });
        }
    }

    // Helper to cryptographically hash a password (SHA-256)
    async function hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Login Form logic
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('email').value.trim();
            const passwordInput = document.getElementById('password').value;
            const alertBox = document.getElementById('auth-alert');

            // Reset error
            alertBox.style.display = 'none';

            // Retrieve registered users
            const users = JSON.parse(localStorage.getItem('usersList')) || [];
            
            // Add a default user for testing (hashed password for "password123")
            const defaultUser = { 
                name: 'Suleban', 
                email: 'sule@example.com', 
                passwordHash: 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f' 
            };
            const allUsers = [defaultUser, ...users];

            // Match user credentials using SHA-256 hash comparison
            const enteredHash = await hashPassword(passwordInput);
            const matchedUser = allUsers.find(u => u.email === emailInput && (u.passwordHash === enteredHash || u.password === passwordInput));

            if (matchedUser) {
                // If user matched with a plain-text password from previous registrations, upgrade it
                if (!matchedUser.passwordHash && matchedUser.password) {
                    matchedUser.passwordHash = await hashPassword(matchedUser.password);
                    delete matchedUser.password;
                    // save updated list back
                    const filteredUsers = users.map(u => u.email === matchedUser.email ? { name: matchedUser.name, email: matchedUser.email, passwordHash: matchedUser.passwordHash } : u);
                    localStorage.setItem('usersList', JSON.stringify(filteredUsers));
                }

                localStorage.setItem('loggedInUser', JSON.stringify({ name: matchedUser.name, email: matchedUser.email }));
                alertBox.className = 'auth-alert success';
                alertBox.textContent = 'Login successful! Redirecting...';
                alertBox.style.display = 'block';
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                alertBox.className = 'auth-alert';
                alertBox.textContent = 'Invalid email or password.';
                alertBox.style.display = 'block';
            }
        });
    }

    // Register Form logic
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('name').value.trim();
            const emailInput = document.getElementById('email').value.trim();
            const passwordInput = document.getElementById('password').value;
            const confirmPasswordInput = document.getElementById('confirm-password').value;
            const alertBox = document.getElementById('auth-alert');

            // Reset alert
            alertBox.style.display = 'none';

            // Validate match
            if (passwordInput !== confirmPasswordInput) {
                alertBox.className = 'auth-alert';
                alertBox.textContent = 'Passwords do not match.';
                alertBox.style.display = 'block';
                return;
            }

            // Check if user already exists
            const users = JSON.parse(localStorage.getItem('usersList')) || [];
            const defaultUser = { email: 'sule@example.com' };
            
            if (emailInput === defaultUser.email || users.some(u => u.email === emailInput)) {
                alertBox.className = 'auth-alert';
                alertBox.textContent = 'An account with this email already exists.';
                alertBox.style.display = 'block';
                return;
            }

            // Hash password using browser-native SHA-256 algorithm before storing
            const hashedPassword = await hashPassword(passwordInput);
            const newUser = { name: nameInput, email: emailInput, passwordHash: hashedPassword };
            users.push(newUser);
            localStorage.setItem('usersList', JSON.stringify(users));

            // Log user in automatically
            localStorage.setItem('loggedInUser', JSON.stringify({ name: newUser.name, email: newUser.email }));

            alertBox.className = 'auth-alert success';
            alertBox.textContent = 'Registration successful! Redirecting to Home...';
            alertBox.style.display = 'block';

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        });
    }
}

/**
 * Interactive Chatbot for course recommendation and comparisons
 */
function initChatbot() {
    // 1. Inject Chatbot HTML Markup Dynamically
    const chatbotHtml = `
        <button class="chatbot-toggle-btn" id="chatbot-toggle" aria-label="Open Chatbot Assistant">
            <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
        </button>

        <div class="chatbot-window" id="chatbot-window">
            <div class="chatbot-header">
                <div class="chatbot-profile">
                    <div class="chatbot-avatar">S</div>
                    <div class="chatbot-info">
                        <h4>Sule Assistant</h4>
                        <span>Online</span>
                    </div>
                </div>
                <button class="chatbot-close" id="chatbot-close" aria-label="Close Chat Window">
                    <svg class="white" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>

            <div class="chatbot-messages" id="chatbot-messages">
                <div class="chatbot-msg msg-bot">
                    Hi! I'm your LearnWithSule Assistant. I can help recommend a course or compare HTML, CSS, JavaScript, and Python. What would you like to learn?
                </div>
            </div>

            <div class="chatbot-suggestions">
                <button class="chatbot-chip" data-query="Recommend a course">Recommend a Course</button>
                <button class="chatbot-chip" data-query="Compare JavaScript and Python">Compare JS vs Python</button>
                <button class="chatbot-chip" data-query="Is this 100% free?">Is this free?</button>
            </div>

            <form class="chatbot-input-form" id="chatbot-form">
                <input type="text" class="chatbot-text-input" id="chatbot-input" placeholder="Type a message..." required autocomplete="off">
                <button type="submit" class="chatbot-send-btn" aria-label="Send Message">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13"></line>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                </button>
            </form>
        </div>
    `;

    const chatbotWrapper = document.createElement('div');
    chatbotWrapper.innerHTML = chatbotHtml;
    document.body.appendChild(chatbotWrapper);

    // 2. Chatbot selectors
    const toggleBtn = document.getElementById('chatbot-toggle');
    const closeBtn = document.getElementById('chatbot-close');
    const chatWindow = document.getElementById('chatbot-window');
    const messagesContainer = document.getElementById('chatbot-messages');
    const chatForm = document.getElementById('chatbot-form');
    const chatInput = document.getElementById('chatbot-input');
    const chips = document.querySelectorAll('.chatbot-chip');

    if (!toggleBtn || !chatWindow) return;

    // Toggle Chat Window Open/Close
    toggleBtn.addEventListener('click', () => {
        chatWindow.classList.toggle('active');
        scrollChatToBottom();
    });

    closeBtn.addEventListener('click', () => {
        chatWindow.classList.remove('active');
    });

    // Handle suggestion chips clicks
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            const query = chip.getAttribute('data-query');
            if (query) {
                handleUserMessage(query);
            }
        });
    });

    // Handle Form Message submit
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = chatInput.value.trim();
        if (query) {
            handleUserMessage(query);
            chatInput.value = '';
        }
    });

    // HTML Sanitizer to prevent XSS in user messages
    function escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Appends message and processes bot mock reply
    function handleUserMessage(text) {
        appendMessage(escapeHtml(text), 'user');
        
        // Mock typing simulation
        setTimeout(() => {
            const botReply = generateBotResponse(text);
            appendMessage(botReply, 'bot');
        }, 600);
    }

    function appendMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `chatbot-msg msg-${sender}`;
        msgDiv.innerHTML = text; // allow markup for links
        messagesContainer.appendChild(msgDiv);
        scrollChatToBottom();
    }

    function scrollChatToBottom() {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Search Bot catalog database lookup
    function performSearchInBot(topic) {
        if (!topic) {
            return `What topic would you like to search for? Try typing: <em>"search HTML"</em> or <em>"find Python"</em>!`;
        }
        
        const catalog = [
            { name: 'HTML5 Basics for Beginners', url: 'coding.html', tags: ['html', 'html5', 'web', 'page', 'design'] },
            { name: 'CSS3 Styling & Layouts', url: 'coding.html', tags: ['css', 'css3', 'design', 'style', 'color', 'flexbox', 'grid'] },
            { name: 'Modern JavaScript (ES6+)', url: 'coding.html', tags: ['javascript', 'js', 'es6', 'dom', 'logic', 'interactive'] },
            { name: 'Python Programming Basics', url: 'coding.html', tags: ['python', 'py', 'coding', 'backend', 'data'] },
            { name: 'SQL Database Basics', url: 'coding.html', tags: ['sql', 'database', 'query', 'postgres', 'mysql', 'tables'] },
            { name: 'C Programming Foundations', url: 'coding.html', tags: ['c', 'pointers', 'memory', 'compiler', 'low-level'] },
            { name: 'C++ Object-Oriented Logic', url: 'coding.html', tags: ['c++', 'cpp', 'cplus', 'oop', 'classes', 'inheritance'] },
            { name: 'Full-Stack Web Development (React)', url: 'coding.html', tags: ['server', 'database', 'deploy', 'react', 'git'] },
            { name: 'Beginner Coding Projects (Git)', url: 'coding.html', tags: ['projects', 'git', 'calculator', 'github', 'build'] },
            { name: 'What is Artificial Intelligence?', url: 'ai.html', tags: ['ai', 'neural', 'machine learning', 'deep learning'] },
            { name: 'AI Tools & Prompt Formulas', url: 'ai.html', tags: ['chatgpt', 'gemini', 'claude', 'prompt', 'engineering'] },
            { name: 'AI Study Assistants & Guides', url: 'ai.html', tags: ['study', 'learn', 'student', 'helpers'] },
            { name: 'Computer Hardware & OS Basics', url: 'skills.html', tags: ['computer', 'hardware', 'os', 'windows', 'file'] },
            { name: 'Typing Speed & Hotkeys', url: 'skills.html', tags: ['typing', 'speed', 'keyboard', 'hotkeys', 'shortcuts'] },
            { name: 'Digital Safety & Threat Avoidance', url: 'skills.html', tags: ['safety', 'secure', 'passwords', 'phishing', 'scam'] },
            { name: 'PDF Cheatsheets Vault', url: 'resources.html', tags: ['pdf', 'cheatsheet', 'download', 'book'] },
            { name: 'Coding Exercises & Quizzes', url: 'resources.html', tags: ['exercises', 'quiz', 'practice', 'test'] },
            { name: 'Support & Contact', url: 'about.html#contact', tags: ['contact', 'support', 'message', 'help', 'suleban'] }
        ];

        const matches = catalog.filter(item => 
            item.name.toLowerCase().includes(topic) || 
            item.tags.some(t => t.includes(topic))
        );

        if (matches.length > 0) {
            let reply = `I found <strong>${matches.length} matching resources</strong> for "${topic}":<br><ul style="margin-top: 8px; padding-left: 16px; list-style-type: disc;">`;
            matches.forEach(item => {
                reply += `<li style="margin-bottom: 6px;"><a href="${item.url}" style="color: var(--primary-color); font-weight: 600; text-decoration: underline;">${item.name}</a></li>`;
            });
            reply += `</ul>`;
            return reply;
        }

        return `I couldn't find any direct matches for "${topic}".`;
    }

    // Bot Conversational AI Rules
    function generateBotResponse(userText) {
        const query = userText.toLowerCase();

        // 1. LearnWithSule Info & Objective (Created by Suleban)
        if (query.includes('sule') || query.includes('creator') || query.includes('who made') || query.includes('who created') || query.includes('objective') || query.includes('mission') || query.includes('purpose') || query.includes('about') || query.includes('learnwithsule')) {
            return `<strong>About LearnWithSule:</strong><br><br>
            LearnWithSule is a premium, open-access learning portal created by the developer <strong>Suleban</strong>.<br><br>
            <strong>Our Core Objective:</strong> To help people improve their computer-based capabilities, software coding, AI interaction, and digital safety. Suleban built this project so that anyone wishing to learn or improve their computer skills has access to high-quality tutorials and cheat sheets completely 100% free!`;
        }

        // 2. Chatbot Search Mode (Search Bot Engine)
        if (query.includes('search') || query.includes('find') || query.includes('lookup') || query.includes('look up') || query.includes('query')) {
            const cleanQuery = query.replace('search', '').replace('find', '').replace('lookup', '').replace('look up', '').replace('query', '').trim();
            return performSearchInBot(cleanQuery);
        }

        // 3. Course Comparisons
        if (query.includes('compare') || query.includes('vs') || query.includes('difference')) {
            if ((query.includes('js') || query.includes('javascript')) && query.includes('python')) {
                return `<strong>JavaScript vs Python:</strong><br><br>
                • <strong>JavaScript</strong> is the language of the browser. Essential for frontend web design, animation, and building interactive sites.<br>
                • <strong>Python</strong> is popular for backend servers, automation scripts, data science, and AI models.<br><br>
                <em>Recommendation:</em> Start with Python for basic scripting logic, or JavaScript if you want to build websites immediately.`;
            }
            if (query.includes('html') && query.includes('css')) {
                return `<strong>HTML vs CSS:</strong><br><br>
                • <strong>HTML5</strong> builds the structural layout and elements of a page (headings, text, boxes, links).<br>
                • <strong>CSS3</strong> styles that structure (colors, layouts, custom glassmorphism, responsive grids, hover scaling).<br><br>
                They are used together! You should study HTML5 first, then CSS3 immediately after.`;
            }
            return `I can compare languages for you! Try asking: <em>"Compare JS and Python"</em> or <em>"HTML vs CSS"</em>.`;
        }

        // 4. Recommendations
        if (query.includes('recommend') || query.includes('suggest') || query.includes('which course') || query.includes('where to start')) {
            return `<strong>Course Recommendation:</strong><br><br>
            • <strong>Absolute Beginners:</strong> Start with <a href="coding.html">HTML5 & CSS3</a>. This is the foundation of all tech skills.<br>
            • <strong>Logic/Scripting:</strong> If you want to learn programming syntax, pick <a href="coding.html">Python Programming</a>.<br>
            • <strong>AI Enthusiasts:</strong> Read our <a href="ai.html">Prompt Engineering Guide</a> to learn to talk to models.`;
        }

        // 5. HTML/CSS
        if (query.includes('html') || query.includes('css')) {
            return `HTML5 and CSS3 form the basic pillars of web design. Explore our structured lessons here: <a href="coding.html">HTML & CSS Courses</a>.`;
        }

        // 6. JS/Javascript
        if (query.includes('javascript') || query.includes('js')) {
            return `JavaScript is the powerhouse of modern web interfaces. It adds logic, events, and calls APIs. Check it out: <a href="coding.html">Modern JavaScript Course</a>.`;
        }

        // 7. Python
        if (query.includes('python')) {
            return `Python is the world's most popular coding language, crucial for data processing and AI scripts. Start here: <a href="coding.html">Python Basics Guide</a>.`;
        }

        // 7a. SQL Database
        if (query.includes('sql') || query.includes('database') || query.includes('postgres') || query.includes('mysql')) {
            return `SQL is the standard language for databases, essential for backend developers and data analysts. Explore: <a href="coding.html">SQL Database Basics</a>.`;
        }

        // 7b. C & C++ Systems Languages
        if (query.includes('c++') || query.includes('cpp') || query.includes('cplus') || query.includes(' c ') || query === 'c') {
            return `C and C++ are high-performance systems languages:<br>
            • <strong>C</strong> handles pointers, manual allocations, and hardware programming. (<a href="coding.html">C Foundations</a>)<br>
            • <strong>C++</strong> adds classes, object-oriented concepts, templates, and advanced tools. (<a href="coding.html">C++ OOP Logic</a>)`;
        }

        // 8. AI
        if (query.includes('ai') || query.includes('artificial intelligence') || query.includes('prompt')) {
            return `AI is transforming productivity. We offer guides on neural models, prompt formulas, and study helpers. Start learning: <a href="ai.html">AI & Technology Guides</a>.`;
        }

        // 9. Free Check
        if (query.includes('free') || query.includes('cost') || query.includes('price')) {
            return `Yes! <strong>Everything on LearnWithSule is 100% free.</strong> There are no paywalls, subscriptions, or login locks required to access any of our reading materials or cheatsheets!`;
        }

        // 10. Default Fallback - Try searching catalog database first
        const searchFallback = performSearchInBot(query);
        if (!searchFallback.includes("couldn't find")) {
            return `I searched our site and found matches for your message:<br><br>${searchFallback}`;
        }

        // Truly Default Fallback
        return `That's an interesting question! I can help you search for lessons, compare coding paths, or explain LearnWithSule's mission.<br><br>Try typing: <em>"search HTML"</em> or <em>"About LearnWithSule"</em>.`;
    }
}

// Global HTML Escaper to prevent XSS
function globalEscapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/**
 * Dynamic Content Loader
 * Reads custom courses & resources from localStorage and appends them to grids
 */
function loadCustomContentIntoGrids() {
    const cardGrid = document.querySelector('.card-grid');
    if (!cardGrid) return;

    const path = window.location.pathname;

    // Check if on coding page
    if (path.includes('coding.html')) {
        const customCourses = JSON.parse(localStorage.getItem('customCourses')) || [];
        customCourses.forEach(course => {
            let svgHtml = '';
            let bgStyle = '';
            
            if (course.category === 'HTML') {
                svgHtml = `<svg xmlns="http://www.w3.org/2000/svg" width="65" height="65" viewBox="0 0 24 24"><path fill="#e34f26" d="M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z"/></svg>`;
                bgStyle = 'background: linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(249, 115, 22, 0.08) 100%);';
            } else if (course.category === 'CSS') {
                svgHtml = `<svg xmlns="http://www.w3.org/2000/svg" width="65" height="65" viewBox="0 0 24 24"><path fill="#1572b6" d="M1.5 0h21l-1.91 21.63L12 24l-8.59-2.37L1.5 0Zm17.2 3.67H6.3L6.51 6.8h10.37l-.23 2.58H6.77l.25 2.76h9.76l-.42 4.46-4.78 1.33-4.78-1.33-.28-3.13h-2.5l.39 4.31 7.17 1.99 7.17-1.99.71-8.08H5.97l-.29-3.23h13.25l.29-3.23Z"/></svg>`;
                bgStyle = 'background: linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(147, 51, 234, 0.08) 100%);';
            } else if (course.category === 'JavaScript') {
                svgHtml = `<svg xmlns="http://www.w3.org/2000/svg" width="65" height="65" viewBox="0 0 24 24"><rect width="24" height="24" fill="#f7df1e" rx="3"/><path fill="#000" d="M12.6 15.6c0 1.5-.7 2.3-2 2.3-.9 0-1.6-.4-2-.8l1-1.1c.3.3.6.5.9.5.3 0 .5-.1.5-.5V11.2h1.6v4.4zm5.5.9c0 1.1-.8 1.8-2 1.8-1.2 0-1.9-.5-2.3-1l1-1.1c.3.3.6.6 1 .6.3 0 .5-.1.5-.4 0-.3-.3-.4-.7-.6l-.7-.3c-1-.4-1.6-.9-1.6-1.9 0-1.1.8-1.7 1.9-1.7.9 0 1.5.3 1.8.7l-.9 1.1c-.2-.2-.5-.4-.8-.4-.3 0-.4.1-.4.3 0 .2.2.3.5.4l.7.3c1.2.4 1.8 1 1.8 2.1z"/></svg>`;
                bgStyle = 'background: linear-gradient(135deg, rgba(234, 179, 8, 0.08) 0%, rgba(249, 115, 22, 0.08) 100%);';
            } else if (course.category === 'Python') {
                svgHtml = `<svg xmlns="http://www.w3.org/2000/svg" width="65" height="65" viewBox="0 0 24 24"><path fill="#3776ab" d="M12 2A6 6 0 0 0 6 8v2h6v1h-8A4 4 0 0 0 0 15v4a4 4 0 0 0 4 4h2v-3a3 3 0 0 1 3-3h6a3 3 0 0 0 3-3V9a5 5 0 0 0-5-5h-1a2 2 0 0 1-2-2z"/><path fill="#ffd343" d="M12 22A6 6 0 0 0 18 16v-2h-6v-1h8a4 4 0 0 0 4-4V5a4 4 0 0 0-4-4h-2v3a3 3 0 0 1-3 3h-6a3 3 0 0 0-3 3v5a5 5 0 0 0 5 5h1a2 2 0 0 1 2 2z"/><circle cx="9" cy="5.5" r="0.75" fill="#fff"/><circle cx="15" cy="18.5" r="0.75" fill="#fff"/></svg>`;
                bgStyle = 'background: linear-gradient(135deg, rgba(20, 184, 166, 0.08) 0%, rgba(59, 130, 246, 0.08) 100%);';
            } else if (course.category === 'SQL') {
                svgHtml = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path></svg>`;
                bgStyle = 'background: linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(16, 185, 129, 0.08) 100%);';
            } else if (course.category === 'C') {
                svgHtml = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#00599c"/><path fill="#ffffff" d="M12.02 5.09c-3.8 0-6.88 3.1-6.88 6.91s3.08 6.91 6.88 6.91c2.19 0 4.14-1.03 5.4-2.65l-2.73-1.58c-.64.84-1.61 1.37-2.67 1.37-1.99 0-3.6-1.61-3.6-3.6s1.61-3.6 3.6-3.6c1.07 0 2.03.53 2.67 1.37l2.73-1.58c-1.26-1.62-3.21-2.65-5.4-2.65z"/></svg>`;
                bgStyle = 'background: linear-gradient(135deg, rgba(0, 89, 156, 0.08) 0%, rgba(59, 130, 246, 0.08) 100%);';
            } else if (course.category === 'Cplus') {
                svgHtml = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#00599c"/><path fill="#ffffff" d="M9.8 6.2c-3.1 0-5.6 2.5-5.6 5.6s2.5 5.6 5.6 5.6c1.8 0 3.4-.8 4.4-2.1l-2.2-1.3c-.5.7-1.3 1.1-2.2 1.1-1.6 0-2.9-1.3-2.9-2.9s1.3-2.9 2.9-2.9c.9 0 1.7.4 2.2 1.1l2.2-1.3c-1-1.3-2.6-2.1-4.4-2.1z"/><path fill="#ffffff" d="M15.5 10.5v1h-1v1h1v1h1v-1h1v-1h-1v-1zm4 0v1h-1v1h1v1h1v-1h1v-1h-1v-1z"/></svg>`;
                bgStyle = 'background: linear-gradient(135deg, rgba(0, 89, 156, 0.08) 0%, rgba(99, 102, 241, 0.08) 100%);';
            } else if (course.category === 'WebDev') {
                svgHtml = `<svg viewBox="-11.5 -10.23174 23 20.46348" width="60" height="60"><circle cx="0" cy="0" r="2.05" fill="#61dafb"/><g stroke="#61dafb" stroke-width="1.2" fill="none"><ellipse rx="11" ry="4.2"/><ellipse rx="11" ry="4.2" transform="rotate(60)"/><ellipse rx="11" ry="4.2" transform="rotate(120)"/></g></svg>`;
                bgStyle = 'background: linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(236, 72, 153, 0.08) 100%);';
            } else { // Projects / Default
                svgHtml = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24"><path fill="#f05032" d="M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.342-.4-1.921l-2.736-2.736c-.215.064-1.425.064-2.074 0l-2.739 2.739c.277.579.139 1.38-.4 1.921-.72.719-1.881.719-2.6 0-.719-.72-.719-1.884 0-2.604.513-.513 1.255-.658 1.9-.435l2.658-2.66c-.22-.642-.078-1.385.438-1.9.516-.516 1.259-.656 1.904-.441l2.76-2.76L5.345 5.517C5.344 5.518 5.343 5.518 5.343 5.518c-3.13 3.13-3.13 8.204 0 11.334 3.13 3.13 8.204 3.13 11.334 0 3.13-3.13 3.13-8.204 0-11.334-.001 0-.001 0 0 0z"/></svg>`;
                bgStyle = 'background: linear-gradient(135deg, rgba(249, 115, 22, 0.08) 0%, rgba(234, 88, 12, 0.08) 100%);';
            }

            const card = document.createElement('article');
            card.className = 'card';
            card.setAttribute('data-category', course.category);
            card.innerHTML = `
                <div class="card-image" style="${bgStyle}">
                    ${svgHtml}
                </div>
                <div class="card-body">
                    <h2 class="card-title">${globalEscapeHtml(course.title)}</h2>
                    <p class="card-text">${globalEscapeHtml(course.desc)}</p>
                    <div class="card-footer">
                        <span class="card-meta">${globalEscapeHtml(course.lessons)}</span>
                        <a href="lesson-template.html?courseId=${course.id}" class="btn btn-primary btn-sm">Start Learning</a>
                    </div>
                </div>
            `;
            cardGrid.appendChild(card);
        });
    }

    // Check if on resources page
    if (path.includes('resources.html')) {
        const customResources = JSON.parse(localStorage.getItem('customResources')) || [];
        customResources.forEach(res => {
            let badgeText = 'PDF Cheatsheet';
            if (res.category === 'EXERCISE') badgeText = 'Coding Exercise';
            if (res.category === 'VIDEO') badgeText = 'Video Course';
            if (res.category === 'TOOL') badgeText = 'Free Tool';
            if (res.category === 'ARTICLE') badgeText = 'Tutorial Article';

            let filterCategory = 'PDF';
            if (res.category === 'EXERCISE') filterCategory = 'Exercise';
            if (res.category === 'VIDEO') filterCategory = 'Video';
            if (res.category === 'TOOL') filterCategory = 'Tool';
            if (res.category === 'ARTICLE') filterCategory = 'Article';

            const card = document.createElement('article');
            card.className = 'card';
            card.setAttribute('data-category', filterCategory);
            card.innerHTML = `
                <span class="card-category">${badgeText}</span>
                <div class="card-body">
                    <h2 class="card-title">${globalEscapeHtml(res.title)}</h2>
                    <p class="card-text">${globalEscapeHtml(res.desc)}</p>
                    <div class="card-footer">
                        <span class="card-meta">${globalEscapeHtml(res.meta)}</span>
                        <a href="#" class="btn btn-primary btn-sm">${globalEscapeHtml(res.btnLabel)}</a>
                    </div>
                </div>
            `;
            cardGrid.appendChild(card);
        });
    }

    // Check if on lesson template page to load custom courses
    if (path.includes('lesson-template.html')) {
        loadDynamicLessonContent();
    }
}

/**
 * Creator Dashboard panel handler
 */
function initDashboard() {
    const courseForm = document.getElementById('add-course-form');
    const resourceForm = document.getElementById('add-resource-form');
    const lessonForm = document.getElementById('add-lesson-form');
    const tabCourse = document.getElementById('tab-btn-course');
    const tabResource = document.getElementById('tab-btn-resource');
    const tabLesson = document.getElementById('tab-btn-lesson');
    const lessonCourseSelect = document.getElementById('lesson-course-select');
    const itemsList = document.getElementById('custom-items-list');

    if (!itemsList) return; // not on dashboard page

    // Tab Toggle logic
    tabCourse.addEventListener('click', () => {
        tabCourse.classList.add('active');
        tabResource.classList.remove('active');
        tabLesson.classList.remove('active');
        courseForm.style.display = 'block';
        resourceForm.style.display = 'none';
        lessonForm.style.display = 'none';
    });

    tabResource.addEventListener('click', () => {
        tabResource.classList.add('active');
        tabCourse.classList.remove('active');
        tabLesson.classList.remove('active');
        resourceForm.style.display = 'block';
        courseForm.style.display = 'none';
        lessonForm.style.display = 'none';
    });

    tabLesson.addEventListener('click', () => {
        tabLesson.classList.add('active');
        tabCourse.classList.remove('active');
        tabResource.classList.remove('active');
        lessonForm.style.display = 'block';
        courseForm.style.display = 'none';
        resourceForm.style.display = 'none';
        populateCourseDropdown();
    });

    // Populate course dropdown list
    function populateCourseDropdown() {
        const customCourses = JSON.parse(localStorage.getItem('customCourses')) || [];
        lessonCourseSelect.innerHTML = '<option value="">-- Select a Course --</option>';
        
        // Add built-in courses
        const staticCourses = [
            { id: 'html', title: 'HTML5 Basics for Beginners (Built-in)' },
            { id: 'css', title: 'CSS3 Styling & Layouts (Built-in)' },
            { id: 'javascript', title: 'Modern JavaScript (Built-in)' },
            { id: 'python', title: 'Python Programming Basics (Built-in)' },
            { id: 'sql', title: 'SQL Database Basics (Built-in)' },
            { id: 'c', title: 'C Programming Foundations (Built-in)' },
            { id: 'cplus', title: 'C++ Object-Oriented Logic (Built-in)' },
            { id: 'webdev', title: 'Full-Stack Web Development (Built-in)' },
            { id: 'projects', title: 'Beginner Coding Projects (Built-in)' }
        ];

        staticCourses.forEach(course => {
            const opt = document.createElement('option');
            opt.value = course.id;
            opt.textContent = course.title;
            lessonCourseSelect.appendChild(opt);
        });

        // Add custom courses
        customCourses.forEach(course => {
            const opt = document.createElement('option');
            opt.value = course.id;
            opt.textContent = course.title + ' (Custom)';
            lessonCourseSelect.appendChild(opt);
        });
    }

    // Render current listings
    renderCustomDashboardItems();

    // Course form submit
    courseForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('course-title').value.trim();
        const desc = document.getElementById('course-desc').value.trim();
        const category = document.getElementById('course-category').value;
        const lessons = document.getElementById('course-lessons').value.trim();

        const customCourses = JSON.parse(localStorage.getItem('customCourses')) || [];
        customCourses.push({ id: 'c_' + Date.now(), type: 'course', title, desc, category, lessons });
        localStorage.setItem('customCourses', JSON.stringify(customCourses));

        courseForm.reset();
        alert('Course added successfully! It will now appear live in the Coding index.');
        renderCustomDashboardItems();
    });

    // Resource form submit
    resourceForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('resource-title').value.trim();
        const desc = document.getElementById('resource-desc').value.trim();
        const category = document.getElementById('resource-category').value;
        const meta = document.getElementById('resource-meta').value.trim();
        const btnLabel = document.getElementById('resource-btn-label').value.trim();

        const customResources = JSON.parse(localStorage.getItem('customResources')) || [];
        customResources.push({ id: 'r_' + Date.now(), type: 'resource', title, desc, category, meta, btnLabel });
        localStorage.setItem('customResources', JSON.stringify(customResources));

        resourceForm.reset();
        alert('Resource added successfully! It will now appear live in the Resources vault.');
        renderCustomDashboardItems();
    });

    // Lesson form submit
    lessonForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const courseId = lessonCourseSelect.value;
        const title = document.getElementById('lesson-title').value.trim();
        const content = document.getElementById('lesson-content').value.trim();

        if (!courseId) {
            alert('Please select a course first.');
            return;
        }

        const customLessons = JSON.parse(localStorage.getItem('customLessons')) || [];
        customLessons.push({ id: 'l_' + Date.now(), type: 'lesson', courseId, title, content });
        localStorage.setItem('customLessons', JSON.stringify(customLessons));

        lessonForm.reset();
        alert('Lesson uploaded successfully! It will now be visible inside your course.');
        renderCustomDashboardItems();
    });

    function renderCustomDashboardItems() {
        const customCourses = JSON.parse(localStorage.getItem('customCourses')) || [];
        const customResources = JSON.parse(localStorage.getItem('customResources')) || [];
        const customLessons = JSON.parse(localStorage.getItem('customLessons')) || [];
        const allItems = [...customCourses, ...customResources, ...customLessons];

        if (allItems.length === 0) {
            itemsList.innerHTML = `<p style="text-align: center; color: var(--text-secondary); padding: 40px 0;">No custom items added yet.</p>`;
            return;
        }

        itemsList.innerHTML = '';
        allItems.forEach(item => {
            const row = document.createElement('div');
            row.className = 'custom-item-row';
            
            let label = 'Resource';
            if (item.type === 'course') label = 'Course (' + item.category + ')';
            if (item.type === 'lesson') {
                const associatedCourse = customCourses.find(c => c.id === item.courseId);
                const courseTitle = associatedCourse ? associatedCourse.title : 'Unknown Course';
                label = 'Lesson (Course: ' + courseTitle + ')';
            }

            row.innerHTML = `
                <div class="custom-item-info">
                    <h4>${globalEscapeHtml(item.title)}</h4>
                    <span>${label}</span>
                </div>
                <button class="btn-delete" data-id="${item.id}" data-type="${item.type}">Delete</button>
            `;
            itemsList.appendChild(row);
        });

        // Add delete event listeners
        const deleteBtns = itemsList.querySelectorAll('.btn-delete');
        deleteBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.getAttribute('data-id');
                const type = btn.getAttribute('data-type');
                
                // Confirm action before deleting to prevent accidental loss
                const confirmDelete = confirm(`Are you sure you want to delete this ${type}? This action cannot be undone.`);
                if (!confirmDelete) return;
                
                if (type === 'course') {
                    let customCourses = JSON.parse(localStorage.getItem('customCourses')) || [];
                    customCourses = customCourses.filter(c => c.id !== id);
                    localStorage.setItem('customCourses', JSON.stringify(customCourses));
                } else if (type === 'resource') {
                    let customResources = JSON.parse(localStorage.getItem('customResources')) || [];
                    customResources = customResources.filter(r => r.id !== id);
                    localStorage.setItem('customResources', JSON.stringify(customResources));
                } else {
                    let customLessons = JSON.parse(localStorage.getItem('customLessons')) || [];
                    customLessons = customLessons.filter(l => l.id !== id);
                    localStorage.setItem('customLessons', JSON.stringify(customLessons));
                }
                
                renderCustomDashboardItems();
            });
        });
    }
}

/**
 * Dynamic Lesson Content SPA controller for custom courses
 */
/**
 * Static built-in courses database to prevent HTML from opening everywhere
 */
const staticCoursesDatabase = {
    'html': {
        title: 'HTML5 Basics for Beginners',
        lessons: [
            {
                title: 'Introduction to HTML5',
                content: `Welcome to your very first step in web development! Every single website you visit—from simple blogs to massive search engines—is built on top of HTML markup. In this lesson, we will explore HTML foundations and structural elements.

<h2>What is HTML?</h2>
HTML stands for <em>HyperText Markup Language</em>. It is not a programming language like Python or JavaScript; instead, it is a markup language used to structure content on the web.

HTML tells the web browser how to lay out text, images, videos, links, inputs, and forms so that human users can read and interact with the pages. It does this by using a system of elements, which are represented by <strong>tags</strong>.

<h2>Basic Page Structure</h2>
Every valid HTML document starts with a Document Type Declaration followed by a nested structure of tags. Let's examine a minimal web page structure:
<pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;My First Web Page&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
    &lt;h1&gt;Hello World!&lt;/h1&gt;
    &lt;p&gt;This is structured content in HTML.&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>`
            },
            {
                title: 'Elements and Tags',
                content: `HTML uses tags to define elements. Tags are enclosed in angle brackets. Most elements have an opening tag and a closing tag.

<h2>Common HTML Tags</h2>
• <code>&lt;h1&gt;</code> to <code>&lt;h6&gt;</code>: Headings of different sizes.
• <code>&lt;p&gt;</code>: Paragraphs of text.
• <code>&lt;a&gt;</code>: Anchors (hyperlinks).
• <code>&lt;img&gt;</code>: Images.
• <code>&lt;ul&gt;</code> and <code>&lt;ol&gt;</code>: Unordered and ordered lists.
• <code>&lt;li&gt;</code>: List items.`
            }
        ]
    },
    'css': {
        title: 'CSS3 Styling & Layouts',
        lessons: [
            {
                title: 'Introduction to CSS3',
                content: `Now that you can structure a web page with HTML, it is time to make it look beautiful with CSS!

<h2>What is CSS?</h2>
CSS stands for <em>Cascading Style Sheets</em>. It is the language used to style the presentation of web pages, including colors, fonts, spacing, layouts, and animations.

By separating style from content, CSS makes it easy to maintain layouts across multiple pages simultaneously.`
            },
            {
                title: 'CSS Box Model',
                content: `The CSS Box Model is the foundation of web design. Every element on a page is treated as a rectangular box.

<h2>The Box Model Components</h2>
• <strong>Content:</strong> The actual text or image.
• <strong>Padding:</strong> Spacing inside the border.
• <strong>Border:</strong> The outline surrounding the padding.
• <strong>Margin:</strong> Spacing outside the border to separate elements.`
            }
        ]
    },
    'javascript': {
        title: 'Modern JavaScript (ES6+)',
        lessons: [
            {
                title: 'Introduction to JavaScript',
                content: `JavaScript is the programming language of the web. While HTML structures the page and CSS styles it, JavaScript adds interactive behavior.

<h2>Core Concepts</h2>
JavaScript allows you to handle user events (clicks, form submissions), fetch data from servers, modify page layouts dynamically, and run logic statements in the browser.`
            },
            {
                title: 'Variables & Data Types',
                content: `Learn how to store data in variables using <code>let</code>, <code>const</code>, and <code>var</code>.

Explore strings, numbers, booleans, arrays, and objects.`
            }
        ]
    },
    'python': {
        title: 'Python Programming Basics',
        lessons: [
            {
                title: 'Introduction to Python',
                content: `Python is a powerful, beginner-friendly programming language widely used in web development, data science, and AI.

<h2>Why Learn Python?</h2>
Python has a clean, readable syntax that resembles plain English, making it perfect for first-time programmers.`
            },
            {
                title: 'Variables & Logic',
                content: `Understand variables, math calculations, and logical conditions (if/else statements) in Python.`
            }
        ]
    },
    'sql': {
        title: 'SQL Database Basics',
        lessons: [
            {
                title: 'Introduction to SQL',
                content: `SQL (Structured Query Language) is the standard language used to communicate with relational databases.

<h2>Relational Tables</h2>
Data is organized in tables consisting of rows and columns. SQL allows you to fetch, insert, update, and delete this structured data.`
            },
            {
                title: 'Writing SELECT Queries',
                content: `Master the SELECT query, filtering data with <code>WHERE</code>, and sorting with <code>ORDER BY</code>.`
            }
        ]
    },
    'c': {
        title: 'C Programming Foundations',
        lessons: [
            {
                title: 'Introduction to C',
                content: `C is a powerful low-level programming language that provides high control over memory and hardware.

<h2>Pointers and Hardware</h2>
Understanding C helps you comprehend how computers execute programs at the CPU and RAM levels.`
            }
        ]
    },
    'cplus': {
        title: 'C++ Object-Oriented Logic',
        lessons: [
            {
                title: 'Introduction to C++',
                content: `C++ is an extension of C that introduces Object-Oriented Programming (OOP) concepts.

<h2>Classes and Objects</h2>
Learn how to bundle data and functions together into reusable objects.`
            }
        ]
    },
    'webdev': {
        title: 'Full-Stack Web Development',
        lessons: [
            {
                title: 'Introduction to Full-Stack',
                content: `Full-Stack developers work on both the frontend (user interface) and the backend (servers and database integrations) of web apps.`
            }
        ]
    },
    'projects': {
        title: 'Beginner Coding Projects',
        lessons: [
            {
                title: 'Building Your First Projects',
                content: `The best way to master coding is by building actual projects. Try creating calculators, list managers, and simple landing pages.`
            }
        ]
    }
};

/**
 * Dynamic Lesson Content SPA controller for both static and custom courses
 */
function loadDynamicLessonContent() {
    const params = new URLSearchParams(window.location.search);
    const courseId = params.get('courseId');
    if (!courseId) return; // if no courseId, run static defaults (HTML5 static page)

    let courseTitle = '';
    let courseLessons = [];
    let isCustom = false;

    // Check custom courses database first
    const customCourses = JSON.parse(localStorage.getItem('customCourses')) || [];
    const customCourse = customCourses.find(c => c.id === courseId);

    // Get any user-uploaded lessons for this courseId (matches custom IDs and static IDs like 'c', 'python', etc.)
    const customLessons = JSON.parse(localStorage.getItem('customLessons')) || [];
    let uploadedLessons = customLessons.filter(l => l.courseId === courseId);

    // Dynamic migration/adopt fallback for previously uploaded C, C++, or SQL lessons
    if (uploadedLessons.length === 0) {
        if (courseId === 'c') {
            uploadedLessons = customLessons.filter(l => {
                const assoc = customCourses.find(c => c.id === l.courseId);
                return assoc && (assoc.category === 'C' || assoc.title.toLowerCase().includes('c programming'));
            });
        } else if (courseId === 'cplus') {
            uploadedLessons = customLessons.filter(l => {
                const assoc = customCourses.find(c => c.id === l.courseId);
                return assoc && (assoc.category === 'Cplus' || assoc.title.toLowerCase().includes('c++') || assoc.title.toLowerCase().includes('c plus'));
            });
        } else if (courseId === 'sql') {
            uploadedLessons = customLessons.filter(l => {
                const assoc = customCourses.find(c => c.id === l.courseId);
                return assoc && (assoc.category === 'SQL' || assoc.title.toLowerCase().includes('sql'));
            });
        }
    }

    if (customCourse) {
        courseTitle = customCourse.title;
        courseLessons = uploadedLessons;
        isCustom = true;
    } else if (staticCoursesDatabase[courseId]) {
        courseTitle = staticCoursesDatabase[courseId].title;
        if (uploadedLessons.length > 0) {
            courseLessons = uploadedLessons;
            isCustom = true; // Use custom uploaded lessons instead of static defaults
        } else {
            courseLessons = staticCoursesDatabase[courseId].lessons;
            isCustom = false;
        }
    } else {
        return; // Course not found
    }

    // Update Page Header
    const heroBadge = document.querySelector('.hero-badge');
    const lessonTitleHeader = document.querySelector('.lesson-content h1');
    const lessonBody = document.querySelector('.lesson-body');
    const tocList = document.querySelector('.toc-list');
    const metaBar = document.querySelector('.lesson-meta-bar');

    if (heroBadge) heroBadge.textContent = courseTitle;
    if (metaBar) {
        metaBar.innerHTML = `
            <span><strong>Author:</strong> LearnWithSule</span>
            <span>•</span>
            <span><strong>Difficulty:</strong> Beginner Friendly</span>
            <span>•</span>
            <span><strong>Lessons:</strong> ${courseLessons.length} available</span>
        `;
    }

    if (courseLessons.length === 0) {
        if (lessonTitleHeader) lessonTitleHeader.textContent = "Welcome to " + courseTitle;
        if (lessonBody) {
            lessonBody.innerHTML = `
                <div style="text-align: center; padding: 60px 20px; background-color: var(--bg-secondary); border: 1px dashed var(--border-color); border-radius: var(--border-radius);">
                    <h3 style="font-size: 1.5rem; margin-bottom: 12px; font-weight: 700;">No Lessons Uploaded Yet</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 24px; font-size: 1rem;">As the creator, you can easily add custom lessons to this course directly from your dashboard.</p>
                    <a href="dashboard.html" class="btn btn-primary">Go to Creator Dashboard</a>
                </div>
            `;
        }
        if (tocList) {
            tocList.innerHTML = `<li class="toc-item"><a href="dashboard.html" class="toc-link active">Add Lessons +</a></li>`;
        }
        return;
    }

    // Render TOC list dynamically
    if (tocList) {
        tocList.innerHTML = '';
        courseLessons.forEach((lesson, index) => {
            const li = document.createElement('li');
            li.className = 'toc-item';
            li.innerHTML = `<a href="#" class="toc-link" data-lesson-id="${isCustom ? lesson.id : index}">Lesson ${index + 1}: ${globalEscapeHtml(lesson.title)}</a>`;
            tocList.appendChild(li);
        });

        // Add Click listeners to change lesson content dynamically (SPA style)
        const tocLinks = tocList.querySelectorAll('.toc-link');
        tocLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const lessonId = link.getAttribute('data-lesson-id');
                
                let selectedLesson = null;
                if (isCustom) {
                    selectedLesson = courseLessons.find(l => l.id === lessonId);
                } else {
                    selectedLesson = courseLessons[parseInt(lessonId, 10)];
                }

                if (selectedLesson) {
                    // Update Active Class
                    tocLinks.forEach(l => l.classList.remove('active'));
                    link.classList.add('active');

                    // Update breadcrumb dynamically
                    const breadcrumbSpan = document.querySelector('nav[aria-label="Breadcrumb"] span');
                    if (breadcrumbSpan) {
                        breadcrumbSpan.textContent = selectedLesson.title;
                    }

                    // Update main text
                    if (lessonTitleHeader) lessonTitleHeader.textContent = selectedLesson.title;
                    
                    if (lessonBody) {
                        if (isCustom) {
                            // Normalize newlines to prevent formatting collapse (handles Windows \r\n and \r)
                            const normalized = selectedLesson.content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
                            const paragraphs = normalized.split('\n\n');
                            let bodyHtml = '';
                            paragraphs.forEach(p => {
                                // Convert single newlines inside paragraph blocks to <br> to preserve exact spacing
                                const formattedParagraph = globalEscapeHtml(p).replace(/\n/g, '<br>');
                                bodyHtml += `<p style="margin-bottom: 20px; line-height: 1.8;">${formattedParagraph}</p>`;
                            });
                            lessonBody.innerHTML = bodyHtml;
                        } else {
                            // Render static HTML lessons directly to preserve markup layout
                            lessonBody.innerHTML = selectedLesson.content;
                        }
                    }
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            });
        });

        // Auto trigger click on first lesson
        if (tocLinks.length > 0) {
            tocLinks[0].click();
        }
    }
}


