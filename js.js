class FlagQuizGame {
    constructor() {
        this.countries = [];
        this.currentCountry = null;
        this.score = 0;
        this.streak = 0;
        this.total = 0;
        this.gameMode = 'choice'; // 'choice' or 'type'
        this.soundEnabled = true;
        this.theme = 'light'; // 'light' or 'dark'
        this.isGameReady = false; // เพิ่มตัวแปรนี้
        
        this.initializeElements();
        this.loadTheme();
        this.loadCountries();
        this.setupEventListeners();
        this.updateStats();
        this.initializeGameMode();
    }

    initializeElements() {
        // Game elements
        this.flagImage = document.getElementById('flagImage');
        this.answerInput = document.getElementById('answerInput');
        this.submitBtn = document.getElementById('submitBtn');
        this.optionsContainer = document.getElementById('optionsContainer');
        this.feedback = document.getElementById('feedback');
        this.feedbackText = document.getElementById('feedbackText');
        this.nextBtn = document.getElementById('nextBtn');
        this.loading = document.getElementById('loading');
        
        // Stats elements
        this.scoreElement = document.getElementById('score');
        this.streakElement = document.getElementById('streak');
        this.totalElement = document.getElementById('total');
        
        // Control elements
        this.resetBtn = document.getElementById('resetBtn');
        this.themeToggle = document.getElementById('themeToggle');
        this.modeBtns = document.querySelectorAll('.mode-btn');
        
        // Audio elements
        this.correctSound = document.getElementById('correctSound');
        this.wrongSound = document.getElementById('wrongSound');
    }

    loadTheme() {
        // โหลด theme จาก localStorage
        const savedTheme = localStorage.getItem('flagGameTheme') || 'light';
        this.setTheme(savedTheme);
    }

    setTheme(theme) {
        this.theme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        
        // อัพเดทไอคอนปุ่ม
        this.themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
        
        // บันทึกใน localStorage
        localStorage.setItem('flagGameTheme', theme);
    }

    toggleTheme() {
        const newTheme = this.theme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    initializeGameMode() {
        // ตั้งค่าโหมดเริ่มต้นให้ถูกต้อง
        this.switchMode(this.gameMode);
    }

    async loadCountries() {
        try {
            this.loading.style.display = 'block';
            console.log('Loading countries...');
            
            const response = await fetch('https://restcountries.com/v3.1/all?fields=name,flags');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (!Array.isArray(data)) {
                throw new Error('Invalid data format received');
            }
            
            this.countries = data
                .filter(country => country.flags && country.flags.png && country.name && country.name.common)
                .map(country => ({
                    name: country.name.common,
                    flag: country.flags.png
                }));
            
            console.log(`Loaded ${this.countries.length} countries from API`);
            
        } catch (error) {
            console.error('Error loading countries:', error);
            // Fallback data with more countries
            this.countries = [
                { name: 'Thailand', flag: 'https://flagcdn.com/w320/th.png' },
                { name: 'United States', flag: 'https://flagcdn.com/w320/us.png' },
                { name: 'Japan', flag: 'https://flagcdn.com/w320/jp.png' },
                { name: 'Germany', flag: 'https://flagcdn.com/w320/de.png' },
                { name: 'France', flag: 'https://flagcdn.com/w320/fr.png' },
                { name: 'United Kingdom', flag: 'https://flagcdn.com/w320/gb.png' },
                { name: 'China', flag: 'https://flagcdn.com/w320/cn.png' },
                { name: 'India', flag: 'https://flagcdn.com/w320/in.png' },
                { name: 'Brazil', flag: 'https://flagcdn.com/w320/br.png' },
                { name: 'Canada', flag: 'https://flagcdn.com/w320/ca.png' },
                { name: 'Australia', flag: 'https://flagcdn.com/w320/au.png' },
                { name: 'South Korea', flag: 'https://flagcdn.com/w320/kr.png' },
                { name: 'Italy', flag: 'https://flagcdn.com/w320/it.png' },
                { name: 'Spain', flag: 'https://flagcdn.com/w320/es.png' },
                { name: 'Russia', flag: 'https://flagcdn.com/w320/ru.png' },
                { name: 'Mexico', flag: 'https://flagcdn.com/w320/mx.png' },
                { name: 'Argentina', flag: 'https://flagcdn.com/w320/ar.png' },
                { name: 'Egypt', flag: 'https://flagcdn.com/w320/eg.png' },
                { name: 'South Africa', flag: 'https://flagcdn.com/w320/za.png' },
                { name: 'Nigeria', flag: 'https://flagcdn.com/w320/ng.png' },
                { name: 'Turkey', flag: 'https://flagcdn.com/w320/tr.png' },
                { name: 'Saudi Arabia', flag: 'https://flagcdn.com/w320/sa.png' },
                { name: 'Indonesia', flag: 'https://flagcdn.com/w320/id.png' },
                { name: 'Malaysia', flag: 'https://flagcdn.com/w320/my.png' },
                { name: 'Singapore', flag: 'https://flagcdn.com/w320/sg.png' },
                { name: 'Philippines', flag: 'https://flagcdn.com/w320/ph.png' },
                { name: 'Vietnam', flag: 'https://flagcdn.com/w320/vn.png' },
                { name: 'Netherlands', flag: 'https://flagcdn.com/w320/nl.png' },
                { name: 'Belgium', flag: 'https://flagcdn.com/w320/be.png' },
                { name: 'Switzerland', flag: 'https://flagcdn.com/w320/ch.png' }
            ];
            console.log(`Using fallback data with ${this.countries.length} countries`);
        } finally {
            this.loading.style.display = 'none';
            this.isGameReady = true;
            this.startNewQuestion();
        }
    }

    setupEventListeners() {
        // Submit answer
        this.submitBtn.addEventListener('click', () => this.submitAnswer());
        this.answerInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.submitAnswer();
        });

        // Next question
        this.nextBtn.addEventListener('click', () => this.startNewQuestion());

        // Reset game
        this.resetBtn.addEventListener('click', () => this.resetGame());

        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Mode toggle
        this.modeBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchMode(btn.dataset.mode));
        });
    }

    switchMode(mode) {
        this.gameMode = mode;
        
        // Update button states
        this.modeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        // Show/hide appropriate input methods
        if (mode === 'choice') {
            this.answerInput.style.display = 'none';
            this.submitBtn.style.display = 'none';
            this.optionsContainer.style.display = 'grid';
            
            // ถ้ามีประเทศปัจจุบันอยู่แล้ว ให้สร้างตัวเลือกใหม่
            if (this.currentCountry && this.isGameReady) {
                this.generateOptions();
            }
        } else {
            this.answerInput.style.display = 'block';
            this.submitBtn.style.display = 'block';
            this.optionsContainer.style.display = 'none';
            this.optionsContainer.innerHTML = ''; // ล้างตัวเลือก
            
            // ถ้ามีประเทศปัจจุบันอยู่แล้ว ให้โฟกัสที่ input
            if (this.currentCountry && this.isGameReady) {
                this.answerInput.focus();
            }
        }

        // เริ่มคำถามใหม่เฉพาะเมื่อยังไม่มีประเทศปัจจุบัน
        if (this.isGameReady && this.countries.length > 0 && !this.currentCountry) {
            this.startNewQuestion();
        }
    }

    startNewQuestion() {
        if (!this.isGameReady || this.countries.length === 0) {
            console.log('Game not ready or no countries loaded');
            return;
        }

        console.log('Starting new question...');

        // Reset UI
        this.feedback.style.display = 'none';
        this.nextBtn.style.display = 'none';
        this.answerInput.value = '';
        this.answerInput.disabled = false;
        this.submitBtn.disabled = false;

        // Clear previous options
        this.optionsContainer.innerHTML = '';

        // Select random country
        const randomIndex = Math.floor(Math.random() * this.countries.length);
        this.currentCountry = this.countries[randomIndex];
        
        console.log(`Selected country: ${this.currentCountry.name}`);
        
        // Set flag image with error handling
        this.flagImage.onload = () => {
            console.log('Flag loaded successfully');
        };
        
        this.flagImage.onerror = () => {
            console.error('Failed to load flag image');
            // Try alternative flag source
            this.flagImage.src = `https://flagcdn.com/w320/${this.getCountryCode(this.currentCountry.name)}.png`;
        };
        
        this.flagImage.src = this.currentCountry.flag;
        this.flagImage.alt = `Flag of ${this.currentCountry.name}`;

        // Generate content based on current mode
        if (this.gameMode === 'choice') {
            this.generateOptions();
            this.answerInput.style.display = 'none';
            this.submitBtn.style.display = 'none';
            this.optionsContainer.style.display = 'grid';
        } else {
            this.optionsContainer.style.display = 'none';
            this.answerInput.style.display = 'block';
            this.submitBtn.style.display = 'block';
            this.answerInput.focus();
        }
    }

    getCountryCode(countryName) {
        // Simple mapping for common countries
        const countryMap = {
            'Thailand': 'th',
            'United States': 'us',
            'Japan': 'jp',
            'Germany': 'de',
            'France': 'fr',
            'United Kingdom': 'gb',
            'China': 'cn',
            'India': 'in',
            'Brazil': 'br',
            'Canada': 'ca'
        };
        return countryMap[countryName] || 'th'; // fallback to Thailand
    }

    generateOptions() {
        if (!this.currentCountry) return;
        
        const options = [this.currentCountry];
        
        // Add 3 random wrong options
        while (options.length < 4) {
            const randomCountry = this.countries[Math.floor(Math.random() * this.countries.length)];
            if (!options.find(opt => opt.name === randomCountry.name)) {
                options.push(randomCountry);
            }
        }

        // Shuffle options
        for (let i = options.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [options[i], options[j]] = [options[j], options[i]];
        }

        // Create option buttons
        this.optionsContainer.innerHTML = '';
        options.forEach(option => {
            const button = document.createElement('button');
            button.className = 'option-btn';
            button.textContent = option.name;
            button.addEventListener('click', () => this.selectOption(button, option.name));
            this.optionsContainer.appendChild(button);
        });
    }

    selectOption(button, selectedName) {
        // Disable all options
        const allOptions = this.optionsContainer.querySelectorAll('.option-btn');
        allOptions.forEach(btn => btn.disabled = true);

        // Check answer
        const isCorrect = selectedName.toLowerCase() === this.currentCountry.name.toLowerCase();
        
        if (isCorrect) {
            button.classList.add('correct');
            this.handleCorrectAnswer();
        } else {
            button.classList.add('wrong');
            // Highlight correct answer
            allOptions.forEach(btn => {
                if (btn.textContent.toLowerCase() === this.currentCountry.name.toLowerCase()) {
                    btn.classList.add('correct');
                }
            });
            this.handleWrongAnswer();
        }
    }

    submitAnswer() {
        const userAnswer = this.answerInput.value.trim();
        if (!userAnswer) return;

        this.answerInput.disabled = true;
        this.submitBtn.disabled = true;

        const isCorrect = userAnswer.toLowerCase() === this.currentCountry.name.toLowerCase();
        
        if (isCorrect) {
            this.handleCorrectAnswer();
        } else {
            this.handleWrongAnswer();
        }
    }

    handleCorrectAnswer() {
        this.score++;
        this.streak++;
        this.total++;
        
        this.showFeedback('Correct! ✅', 'correct');
        this.playSound('correct');
        this.updateStats();
        this.showNextButton();
    }

    handleWrongAnswer() {
        this.streak = 0;
        this.total++;
        
        this.showFeedback(`Wrong! ❌ The correct answer is ${this.currentCountry.name}`, 'wrong');
        this.playSound('wrong');
        this.updateStats();
        this.showNextButton();
    }

    showFeedback(message, type) {
        this.feedbackText.textContent = message;
        this.feedback.className = `feedback ${type}`;
        this.feedback.style.display = 'block';
    }

    showNextButton() {
        this.nextBtn.style.display = 'block';
        console.log('Next button displayed');
    }

    playSound(type) {
        if (!this.soundEnabled) return;
        
        try {
            if (type === 'correct') {
                this.correctSound.currentTime = 0;
                this.correctSound.play();
            } else {
                this.wrongSound.currentTime = 0;
                this.wrongSound.play();
            }
        } catch (error) {
            console.log('Sound play failed:', error);
        }
    }

    updateStats() {
        this.scoreElement.textContent = this.score;
        this.streakElement.textContent = this.streak;
        this.totalElement.textContent = this.total;
    }

    resetGame() {
        this.score = 0;
        this.streak = 0;
        this.total = 0;
        this.currentCountry = null;
        this.updateStats();
        this.startNewQuestion();
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new FlagQuizGame();
});