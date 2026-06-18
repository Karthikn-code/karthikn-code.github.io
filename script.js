document.addEventListener('DOMContentLoaded', () => {

    /* =========================================
       1. Smooth Scroll
       ========================================= */
    document.querySelectorAll('.nav-links a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    /* =========================================
       2. Scroll Reveal Animations
       ========================================= */
    const revealElements = document.querySelectorAll('.reveal-up');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: Un-observe once revealed for performance
                // observer.unobserve(entry.target); 
            }
        });
    }, {
        root: null,
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // Force run once on load for elements already in viewport
    setTimeout(() => {
        revealElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                el.classList.add('active');
            }
        });
    }, 100);

    /* =========================================
       3. Spotlight Mouse Hover Effect on Cards
       ========================================= */
    const cards = document.querySelectorAll('.shiny-edge');

    cards.forEach(card => {
        const glow = card.querySelector('.card-glow');
        if (!glow) return;

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Move the glow to follow the mouse
            glow.style.top = `${y}px`;
            glow.style.left = `${x}px`;
        });

        // Mobile fallback
        card.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                const rect = card.getBoundingClientRect();
                const x = e.touches[0].clientX - rect.left;
                const y = e.touches[0].clientY - rect.top;

                glow.style.top = `${y}px`;
                glow.style.left = `${x}px`;
                glow.style.opacity = '1';
            }
        });

        card.addEventListener('touchend', () => {
            glow.style.opacity = '0';
        });
    });

    /* =========================================
       4. Navbar scroll effects & Mobile Menu
       ========================================= */
    const navbar = document.querySelector('.navbar');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.replace('fa-bars', 'fa-times');
            } else {
                icon.classList.replace('fa-times', 'fa-bars');
            }
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileMenuBtn.querySelector('i').classList.replace('fa-times', 'fa-bars');
            });
        });
    }

    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            navbar.style.background = 'rgba(255, 255, 255, 0.85)';
            navbar.style.borderBottom = '1px solid rgba(0, 0, 0, 0.08)';
            navbar.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.03)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.5)';
            navbar.style.borderBottom = '1px solid transparent';
            navbar.style.boxShadow = 'none';
        }
    });

    /* =========================================
       5. Number Counter Animation for Stats
       ========================================= */
    const speed = 200; // The lower the slower

    // Intersection Observer to trigger animation
    const startCounters = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;

                const updateCount = () => {
                    const target = +counter.getAttribute('data-target');
                    const count = +(counter.innerText.replace(/,/g, ''));

                    const inc = target / speed;

                    if (count < target) {
                        counter.innerText = Math.ceil(count + inc).toLocaleString();
                        setTimeout(updateCount, 15);
                    } else {
                        counter.innerText = target.toLocaleString();
                    }
                };

                updateCount();
                observer.unobserve(counter); // Only run once
            }
        });
    };

    const counterObserver = new IntersectionObserver(startCounters, {
        threshold: 0.5,
        rootMargin: "0px"
    });

    /* =========================================
       6. Live GitHub Stats Fetching
       ========================================= */
    async function fetchGitHubStats() {
        const counters = document.querySelectorAll('.counter');
        const username = 'Karthikn-code';
        const dynamicBars = document.getElementById('dynamic-skill-bars');
        const indexLangs = document.getElementById('dynamic-languages-index');
        const aboutLangs = document.getElementById('dynamic-languages-about');
        const indexTopics = document.getElementById('dynamic-topics-index');
        const aboutTopics = document.getElementById('dynamic-topics-about');
        
        const elLines = document.getElementById('stat-lines');
        const elCommits = document.getElementById('stat-commits');
        const elProjects = document.getElementById('stat-projects');

        const CACHE_KEY = 'github_portfolio_stats_cache';
        const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in ms

        // Define fallback bars globally in this function's scope
        const renderFallbackBars = () => {
            if (!dynamicBars) return;
            const fallbackSkills = [
                { name: "TypeScript", percentage: 55 },
                { name: "HTML", percentage: 20 },
                { name: "CSS", percentage: 17 },
                { name: "JavaScript", percentage: 8 }
            ];

            dynamicBars.innerHTML = '';

            fallbackSkills.forEach((skill, index) => {
                const colorClass = index < 6 ? `bar-color-${index}` : 'bar-color-default';
                const barContainer = document.createElement('div');
                barContainer.className = 'skill-bar-container';
                barContainer.innerHTML = `
                    <div class="skill-info">
                        <span class="skill-name">${skill.name}</span>
                        <span class="skill-pct">${skill.percentage}%</span>
                    </div>
                    <div class="skill-track">
                        <div class="skill-fill ${colorClass}" style="width: 0%" data-target-width="${skill.percentage}%"></div>
                    </div>
                `;
                dynamicBars.appendChild(barContainer);
            });

            setTimeout(() => {
                const fills = dynamicBars.querySelectorAll('.skill-fill');
                fills.forEach(fill => {
                    fill.style.width = fill.getAttribute('data-target-width');
                });
            }, 100);
        };

        const renderSkillBars = (skillPercentages) => {
            if (!dynamicBars) return;
            dynamicBars.innerHTML = '';
            skillPercentages.forEach((skill, index) => {
                const barContainer = document.createElement('div');
                barContainer.className = 'skill-bar-container';
                const colorClass = index < 6 ? `bar-color-${index}` : 'bar-color-default';

                barContainer.innerHTML = `
                    <div class="skill-info">
                        <span class="skill-name">${skill.name}</span>
                        <span class="skill-pct">${skill.percentage}%</span>
                    </div>
                    <div class="skill-track">
                        <div class="skill-fill ${colorClass}" style="width: 0%" data-target-width="${skill.percentage}%"></div>
                    </div>
                `;
                dynamicBars.appendChild(barContainer);
            });

            setTimeout(() => {
                const fills = dynamicBars.querySelectorAll('.skill-fill');
                fills.forEach(fill => {
                    fill.style.width = fill.getAttribute('data-target-width');
                });
            }, 100);
        };

        const updateLanguagesUI = (languages) => {
            if (indexLangs) {
                indexLangs.innerHTML = '';
                languages.forEach(lang => {
                    const li = document.createElement('li');
                    li.textContent = lang;
                    indexLangs.appendChild(li);
                });
            }
            if (aboutLangs) {
                aboutLangs.innerHTML = '';
                languages.forEach(lang => {
                    const span = document.createElement('span');
                    span.className = 'skill-pill';
                    span.textContent = lang;
                    aboutLangs.appendChild(span);
                });
            }
        };

        const updateTopicsUI = (topics) => {
            if (indexTopics) {
                indexTopics.innerHTML = '';
                topics.forEach(topic => {
                    const li = document.createElement('li');
                    li.textContent = topic.charAt(0).toUpperCase() + topic.slice(1);
                    indexTopics.appendChild(li);
                });
            }
            if (aboutTopics) {
                aboutTopics.innerHTML = '';
                topics.forEach(topic => {
                    const span = document.createElement('span');
                    span.className = 'skill-pill';
                    span.textContent = topic.charAt(0).toUpperCase() + topic.slice(1);
                    aboutTopics.appendChild(span);
                });
            }
        };

        const updateCounter = (el, targetValue) => {
            if (!el) return;
            el.setAttribute('data-target', targetValue);
            
            const currentVal = parseInt(el.innerText.replace(/,/g, ''), 10) || 0;
            if (currentVal > 0 && currentVal !== targetValue) {
                let count = currentVal;
                const speed = 100;
                const inc = (targetValue - currentVal) / speed;
                
                const step = () => {
                    count += inc;
                    if ((inc > 0 && count < targetValue) || (inc < 0 && count > targetValue)) {
                        el.innerText = Math.round(count).toLocaleString();
                        requestAnimationFrame(step);
                    } else {
                        el.innerText = targetValue.toLocaleString();
                    }
                };
                requestAnimationFrame(step);
            } else if (currentVal === 0) {
                el.innerText = "0";
            }
        };

        const applyStats = (stats) => {
            updateCounter(elLines, stats.linesOfCode);
            updateCounter(elCommits, stats.totalCommits);
            updateCounter(elProjects, stats.projectsCount);
            
            if (stats.languages && stats.languages.length > 0) {
                updateLanguagesUI(stats.languages);
            }
            if (stats.topics && stats.topics.length > 0) {
                updateTopicsUI(stats.topics);
            }
            if (stats.skillPercentages && stats.skillPercentages.length > 0) {
                renderSkillBars(stats.skillPercentages);
            } else {
                renderFallbackBars();
            }

            // Start animation observer for any elements that haven't run
            counters.forEach(counter => {
                counterObserver.observe(counter);
            });
        };

        // Try using cached data
        let cached = null;
        try {
            const cachedRaw = localStorage.getItem(CACHE_KEY);
            if (cachedRaw) {
                cached = JSON.parse(cachedRaw);
            }
        } catch (e) {
            console.warn("Failed to read stats cache", e);
        }

        const isCacheValid = cached && (Date.now() - cached.timestamp < CACHE_DURATION);

        if (isCacheValid) {
            console.log("Using cached GitHub portfolio stats.");
            applyStats(cached);
            return;
        }

        // Cache is expired or missing, fetch fresh stats
        try {
            console.log("Fetching fresh GitHub portfolio stats...");
            
            // 1. Fetch User Data (Projects count)
            const userRes = await fetch(`https://api.github.com/users/${username}`);
            if (!userRes.ok) throw new Error(`User API response: ${userRes.status}`);
            const userData = await userRes.json();
            const projectsCount = userData.public_repos || 13;

            // 2. Fetch Repos
            const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
            if (!reposRes.ok) throw new Error(`Repos API response: ${reposRes.status}`);
            const reposData = await reposRes.json();

            if (!Array.isArray(reposData)) throw new Error("Invalid repos data");

            const originalRepos = reposData.filter(repo => !repo.fork);
            const uniqueLanguages = new Set();
            const uniqueTopics = new Set();

            originalRepos.forEach(repo => {
                if (repo.language) {
                    uniqueLanguages.add(repo.language);
                }
                if (repo.topics && Array.isArray(repo.topics)) {
                    repo.topics.forEach(topic => uniqueTopics.add(topic));
                }
            });

            // 3. Fetch languages for all repos to calculate exact lines of code and skill bars
            const langPromises = originalRepos.map(repo => {
                return fetch(repo.languages_url)
                    .then(res => res.ok ? res.json() : {})
                    .catch(() => ({}));
            });

            const langResults = await Promise.all(langPromises);
            const languageBytes = {};
            let totalBytes = 0;

            langResults.forEach(langs => {
                for (const [lang, bytes] of Object.entries(langs)) {
                    if (typeof bytes === 'number' && typeof lang === 'string') {
                        if (lang.toLowerCase() !== "message") {
                            languageBytes[lang] = (languageBytes[lang] || 0) + bytes;
                            totalBytes += bytes;
                        }
                    }
                }
            });

            // Estimate lines of code based on code bytes:
            // average line size across TypeScript, JavaScript, HTML, CSS is ~40 bytes
            const linesOfCode = totalBytes > 0 ? Math.round(totalBytes / 40) : 11000;

            const skillPercentages = Object.entries(languageBytes)
                .map(([lang, bytes]) => ({
                    name: lang,
                    percentage: Math.round((bytes / totalBytes) * 100)
                }))
                .filter(skill => skill.percentage > 0)
                .sort((a, b) => b.percentage - a.percentage)
                .slice(0, 6);

            // 4. Fetch Total Commits
            let totalCommits = 26;
            try {
                const commitsRes = await fetch(`https://api.github.com/search/commits?q=author:${username}`, {
                    headers: { 'Accept': 'application/vnd.github.cloak-preview' }
                });
                if (commitsRes.ok) {
                    const commitsData = await commitsRes.json();
                    if (commitsData && commitsData.total_count) {
                        totalCommits = commitsData.total_count;
                    }
                }
            } catch (err) {
                console.warn('Commits fetch failed or rate limited.', err);
            }

            const freshStats = {
                linesOfCode,
                totalCommits,
                projectsCount,
                languages: Array.from(uniqueLanguages),
                topics: Array.from(uniqueTopics),
                skillPercentages,
                timestamp: Date.now()
            };

            // Save to cache
            try {
                localStorage.setItem(CACHE_KEY, JSON.stringify(freshStats));
            } catch (e) {
                console.warn("Failed to write to localStorage cache", e);
            }

            applyStats(freshStats);

        } catch (error) {
            console.error('GitHub API error while fetching fresh stats:', error);
            
            // If we have an expired cache, use it as fallback instead of layout defaults
            if (cached) {
                console.log("Falling back to expired cached stats.");
                applyStats(cached);
            } else {
                // Otherwise fall back to defaults hardcoded in HTML
                const fallbackStats = {
                    linesOfCode: 11000,
                    totalCommits: 26,
                    projectsCount: 13,
                    languages: ["JavaScript", "HTML", "CSS", "Python"],
                    topics: ["Node.js", "Express.js", "React.js"],
                    skillPercentages: []
                };
                applyStats(fallbackStats);
            }
        }
    }

    // Call the feature
    fetchGitHubStats();
});
