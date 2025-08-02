// Learning Platform JavaScript
class LearningPlatform {
    constructor() {
        this.currentSlide = 0;
        this.currentQuestion = 0;
        this.userAnswers = [];
        this.slideAnswers = [];
        this.startTime = null;
        this.endTime = null;
        this.currentUser = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadUserData();
        this.showSection('loginSection');
    }

    bindEvents() {
        // Navigation events
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.login();
        });

        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.register();
        });

        // Set today's date in registration form
        document.getElementById('regDate').valueAsDate = new Date();
    }

    showSection(sectionId) {
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(sectionId).classList.add('active');

        if (sectionId !== 'loginSection' && sectionId !== 'welcomeSection') {
            document.getElementById('navigation').style.display = 'block';
        } else {
            document.getElementById('navigation').style.display = 'none';
        }
    }

    showLoginTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.login-form').forEach(form => form.classList.remove('active'));
        
        event.target.classList.add('active');
        document.getElementById(tab + 'Form').classList.add('active');
    }

    register() {
        const formData = {
            fullName: document.getElementById('regFullName').value,
            designation: document.getElementById('regDesignation').value,
            team: document.getElementById('regTeam').value,
            city: document.getElementById('regCity').value,
            date: document.getElementById('regDate').value,
            username: document.getElementById('regUsername').value,
            email: document.getElementById('regEmail').value,
            phone: document.getElementById('regPhone').value,
            password: document.getElementById('regPassword').value
        };

        // Validate required fields
        if (!this.validateRegistration(formData)) {
            return;
        }

        // Save user data to localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Check if username already exists
        if (users.find(user => user.username === formData.username)) {
            this.showNotification('Username already exists! Please choose a different username.', 'error');
            return;
        }

        users.push(formData);
        localStorage.setItem('users', JSON.stringify(users));

        this.showNotification('Registration Successfully Completed!', 'success');
        
        // Auto-switch to login tab after 2 seconds
        setTimeout(() => {
            this.showLoginTab('login');
        }, 2000);
    }

    validateRegistration(formData) {
        for (let key in formData) {
            if (!formData[key]) {
                this.showNotification(`Please fill in the ${key.replace(/([A-Z])/g, ' $1').toLowerCase()} field.`, 'error');
                return false;
            }
        }

        if (!this.isValidEmail(formData.email)) {
            this.showNotification('Please enter a valid email address.', 'error');
            return false;
        }

        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    login() {
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;

        if (!username || !password) {
            this.showNotification('Please enter both username and password.', 'error');
            return;
        }

        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            this.currentUser = user;
            this.saveUserData();
            this.showWelcome();
            this.startTimer();
        } else {
            this.showNotification('Invalid username or password.', 'error');
        }
    }

    showWelcome() {
        document.getElementById('welcomeUserName').textContent = this.currentUser.fullName;
        document.getElementById('navUserName').textContent = this.currentUser.fullName;
        this.showSection('welcomeSection');
    }

    startLearning() {
        this.startTime = new Date();
        this.currentSlide = 0;
        this.currentQuestion = 0;
        this.userAnswers = [];
        this.slideAnswers = [];
        this.loadSlide();
        this.showSection('slidesSection');
        this.updateNavigation('slides');
    }

    loadSlide() {
        const slide = randomizedBookData.slides[this.currentSlide];
        const progress = ((this.currentSlide + 1) / randomizedBookData.slides.length) * 100;

        document.getElementById('slideTitle').textContent = `${slide.title} - ${this.currentUser.fullName}`;
        document.getElementById('slideUserName').textContent = this.currentUser.fullName;
        document.getElementById('slideText').textContent = slide.content;
        document.getElementById('progressFill').style.width = `${progress}%`;
        document.getElementById('progressText').textContent = `${Math.round(progress)}%`;

        // Reset slide answers for current slide
        this.slideAnswers = [];

        // Update slide navigation
        document.getElementById('prevSlideBtn').style.display = this.currentSlide > 0 ? 'inline-flex' : 'none';
        document.getElementById('nextSlideBtn').textContent = `Start Quiz (${this.currentSlide + 1}/15)`;
        document.getElementById('nextSlideBtn').onclick = () => this.startQuiz();

        // Hide quiz section
        document.getElementById('quizSection').style.display = 'none';
        document.getElementById('slideContent').style.display = 'block';
    }

    startQuiz() {
        this.currentQuestion = 0;
        this.slideAnswers = [];
        this.loadQuestion();
        document.getElementById('quizSection').style.display = 'block';
        document.getElementById('slideContent').style.display = 'none';
        document.getElementById('prevSlideBtn').style.display = 'none';
        document.getElementById('nextSlideBtn').style.display = 'none';
    }

    loadQuestion() {
        const slide = randomizedBookData.slides[this.currentSlide];
        const question = slide.questions[this.currentQuestion];

        document.getElementById('questionTitle').textContent = `Slide ${this.currentSlide + 1} - Question ${this.currentQuestion + 1} of ${slide.questions.length}`;
        document.getElementById('questionText').textContent = question.question;

        const optionsContainer = document.getElementById('optionsContainer');
        optionsContainer.innerHTML = '';

        question.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'option';
            button.textContent = `${String.fromCharCode(65 + index)}. ${option}`;
            button.onclick = () => this.selectOption(index, button);
            optionsContainer.appendChild(button);
        });

        // Hide navigation buttons since we're auto-advancing
        document.getElementById('prevQuestionBtn').style.display = 'none';
        document.getElementById('nextQuestionBtn').style.display = 'none';
    }

    selectOption(optionIndex, buttonElement) {
        // Remove previous selection
        document.querySelectorAll('.option').forEach(btn => btn.classList.remove('selected'));
        
        // Add selection to clicked option
        buttonElement.classList.add('selected');
        
        // Store the answer
        this.slideAnswers[this.currentQuestion] = optionIndex;
        
        // Auto-advance to next question after 1 second
        setTimeout(() => {
            this.nextQuestion();
        }, 1000);
    }

    nextQuestion() {
        const slide = randomizedBookData.slides[this.currentSlide];
        
        if (this.currentQuestion < slide.questions.length - 1) {
            this.currentQuestion++;
            this.loadQuestion();
        } else {
            this.completeQuiz();
        }
    }

    previousQuestion() {
        if (this.currentQuestion > 0) {
            this.currentQuestion--;
            this.loadQuestion();
            
            // Restore previous selection
            if (this.slideAnswers[this.currentQuestion] !== undefined) {
                const selectedIndex = this.slideAnswers[this.currentQuestion];
                document.querySelectorAll('.option')[selectedIndex].classList.add('selected');
            }
        }
    }

    completeQuiz() {
        // Store answers for this slide
        this.userAnswers[this.currentSlide] = [...this.slideAnswers];
        
        // Check if this is the last slide
        if (this.currentSlide < randomizedBookData.slides.length - 1) {
            // Auto-advance to next slide after showing completion message
            this.showNotification('Quiz completed! Moving to next slide...', 'success');
            setTimeout(() => {
                this.nextSlide();
            }, 2000);
        } else {
            // Show completion message and then go to score card
            this.showNotification('Congratulations! You have completed all 15 slides!', 'success');
            setTimeout(() => {
                this.completeCourse();
            }, 3000);
        }
    }

    nextSlide() {
        if (this.currentSlide < randomizedBookData.slides.length - 1) {
            this.currentSlide++;
            this.loadSlide();
            // Show slide content and hide quiz section
            document.getElementById('slideContent').style.display = 'block';
            document.getElementById('quizSection').style.display = 'none';
            document.getElementById('prevSlideBtn').style.display = this.currentSlide > 0 ? 'inline-flex' : 'none';
            document.getElementById('nextSlideBtn').style.display = 'inline-flex';
        }
    }

    previousSlide() {
        if (this.currentSlide > 0) {
            this.currentSlide--;
            this.loadSlide();
        }
    }

    completeCourse() {
        this.endTime = new Date();
        this.calculateScore();
        this.showScorecard();
        this.sendToGoogleSheets();
    }

    calculateScore() {
        let totalQuestions = 0;
        let correctAnswers = 0;

        randomizedBookData.slides.forEach((slide, slideIndex) => {
            slide.questions.forEach((question, questionIndex) => {
                totalQuestions++;
                if (this.userAnswers[slideIndex] && this.userAnswers[slideIndex][questionIndex] === question.correct) {
                    correctAnswers++;
                }
            });
        });

        this.score = {
            correct: correctAnswers,
            total: totalQuestions,
            percentage: Math.round((correctAnswers / totalQuestions) * 100),
            grade: this.calculateGrade((correctAnswers / totalQuestions) * 100),
            timeSpent: this.formatTime(this.endTime - this.startTime)
        };
    }

    calculateGrade(percentage) {
        if (percentage >= 90) return 'A+';
        if (percentage >= 80) return 'A';
        if (percentage >= 70) return 'B+';
        if (percentage >= 60) return 'B';
        if (percentage >= 50) return 'C';
        return 'F';
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    showScorecard() {
        document.getElementById('scoreName').textContent = this.currentUser.fullName;
        document.getElementById('scoreMarks').textContent = `${this.score.correct}/${this.score.total} (${this.score.percentage}%)`;
        document.getElementById('scoreGrade').textContent = this.score.grade;
        document.getElementById('scoreTime').textContent = this.score.timeSpent;
        document.getElementById('scoreBook').textContent = randomizedBookData.title;
        document.getElementById('encouragementText').textContent = this.getEncouragementMessage();
        
        this.showSection('scorecardSection');
        this.updateNavigation('scorecard');
        
        // Hide timer when course is complete
        document.getElementById('timerDisplay').style.display = 'none';
    }

    getEncouragementMessage() {
        const percentage = this.score.percentage;
        
        if (percentage >= 90) {
            return "Outstanding! You have truly mastered the principles of Think and Grow Rich. Your dedication to learning is remarkable!";
        } else if (percentage >= 80) {
            return "Excellent work! You have a strong understanding of Napoleon Hill's principles. Keep applying these concepts!";
        } else if (percentage >= 70) {
            return "Great job! You're on the right track. Review the concepts and continue your journey to success!";
        } else if (percentage >= 60) {
            return "Good effort! Consider reviewing the material again to strengthen your understanding of these powerful principles.";
        } else if (percentage >= 50) {
            return "You're making progress! Don't give up - persistence is key to mastering these success principles.";
        } else {
            return "Every expert was once a beginner. Review the material and try again - your success journey starts now!";
        }
    }

    showAnswers() {
        const answersContent = document.getElementById('answersContent');
        answersContent.innerHTML = '';

        randomizedBookData.slides.forEach((slide, slideIndex) => {
            slide.questions.forEach((question, questionIndex) => {
                const answerItem = document.createElement('div');
                answerItem.className = 'answer-item';

                const userAnswer = this.userAnswers[slideIndex] ? this.userAnswers[slideIndex][questionIndex] : null;
                const isCorrect = userAnswer === question.correct;

                answerItem.innerHTML = `
                    <div class="answer-question">
                        <strong>Slide ${slideIndex + 1} - Question ${questionIndex + 1}:</strong> ${question.question}
                    </div>
                    <div class="answer-comparison">
                        <div class="answer-selected ${isCorrect ? 'correct' : ''}">
                            <strong>Your Answer:</strong><br>
                            ${userAnswer !== null ? `${String.fromCharCode(65 + userAnswer)}. ${question.options[userAnswer]}` : 'Not answered'}
                        </div>
                        <div class="answer-correct">
                            <strong>Correct Answer:</strong><br>
                            ${String.fromCharCode(65 + question.correct)}. ${question.options[question.correct]}
                        </div>
                    </div>
                `;

                answersContent.appendChild(answerItem);
            });
        });

        this.showSection('answersSection');
        this.updateNavigation('answers');
    }

    downloadScorecard() {
        if (typeof window.jsPDF === 'undefined') {
            this.showNotification('PDF library not loaded. Please try again.', 'error');
            return;
        }

        const { jsPDF } = window.jsPDF;
        const doc = new jsPDF();

        // Title
        doc.setFontSize(20);
        doc.setTextColor(102, 126, 234);
        doc.text('Think and Grow Rich - Score Card', 20, 30);

        // User Info
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text(`Name: ${this.currentUser.fullName}`, 20, 50);
        doc.text(`Designation: ${this.currentUser.designation}`, 20, 65);
        doc.text(`Team: ${this.currentUser.team}`, 20, 80);
        doc.text(`City: ${this.currentUser.city}`, 20, 95);

        // Score Info
        doc.text(`Book: ${randomizedBookData.title}`, 20, 115);
        doc.text(`Score: ${this.score.correct}/${this.score.total} (${this.score.percentage}%)`, 20, 130);
        doc.text(`Grade: ${this.score.grade}`, 20, 145);
        doc.text(`Time Spent: ${this.score.timeSpent}`, 20, 160);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 175);

        // Encouragement
        doc.setFontSize(12);
        doc.setTextColor(102, 126, 234);
        const encouragement = this.getEncouragementMessage();
        const splitText = doc.splitTextToSize(encouragement, 170);
        doc.text(splitText, 20, 195);

        // Save the PDF
        doc.save(`${this.currentUser.fullName}_ScoreCard.pdf`);
        this.showNotification('Score card downloaded successfully!', 'success');
    }

    sendToGoogleSheets() {
        const data = {
            timestamp: new Date().toISOString(),
            fullName: this.currentUser.fullName,
            designation: this.currentUser.designation,
            team: this.currentUser.team,
            city: this.currentUser.city,
            username: this.currentUser.username,
            email: this.currentUser.email,
            phone: this.currentUser.phone,
            bookName: randomizedBookData.title,
            score: `${this.score.correct}/${this.score.total}`,
            percentage: this.score.percentage,
            grade: this.score.grade,
            timeSpent: this.score.timeSpent,
            sessionDate: new Date().toLocaleDateString(),
            sessionTime: new Date().toLocaleTimeString()
        };

        // Note: This would require setting up a Google Apps Script web app
        // For demonstration, we'll just log the data
        console.log('Data to send to Google Sheets:', data);
        
        // Uncomment and configure the following lines when Google Sheets is set up:
        /*
        fetch(GOOGLE_SHEETS_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(result => {
            console.log('Data sent to Google Sheets:', result);
        })
        .catch(error => {
            console.error('Error sending to Google Sheets:', error);
        });
        */
    }

    updateNavigation(activeTab) {
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[onclick="showSection('${activeTab === 'slides' ? 'slides' : activeTab === 'answers' ? 'answers' : 'scorecard'}Section')"]`).classList.add('active');
    }

    startTimer() {
        const timerDisplay = document.getElementById('timerDisplay');
        const timerText = document.getElementById('timerText');
        timerDisplay.style.display = 'flex';

        const updateTimer = () => {
            if (this.startTime && !this.endTime) {
                const elapsed = new Date() - this.startTime;
                timerText.textContent = this.formatTime(elapsed);
            }
        };

        setInterval(updateTimer, 1000);
    }

    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notificationText');
        const icon = notification.querySelector('i');

        notificationText.textContent = message;
        
        // Update icon based on type
        icon.className = type === 'success' ? 'fas fa-check-circle' : 
                        type === 'error' ? 'fas fa-exclamation-circle' : 
                        'fas fa-info-circle';

        notification.classList.add('show');

        setTimeout(() => {
            notification.classList.remove('show');
        }, 4000);
    }

    logout() {
        this.currentUser = null;
        this.currentSlide = 0;
        this.currentQuestion = 0;
        this.userAnswers = [];
        this.slideAnswers = [];
        this.startTime = null;
        this.endTime = null;
        localStorage.removeItem('currentUser');
        this.showSection('loginSection');
        document.getElementById('timerDisplay').style.display = 'none';
    }

    saveUserData() {
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    }

    loadUserData() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showWelcome();
        }
    }
}

// Global functions for HTML onclick events
function showLoginTab(tab) {
    platform.showLoginTab(tab);
}

function login() {
    platform.login();
}

function register() {
    platform.register();
}

function startLearning() {
    platform.startLearning();
}

function nextSlide() {
    platform.nextSlide();
}

function previousSlide() {
    platform.previousSlide();
}

function nextQuestion() {
    platform.nextQuestion();
}

function previousQuestion() {
    platform.previousQuestion();
}

function showSection(section) {
    if (section === 'slides') {
        platform.showSection('slidesSection');
        platform.updateNavigation('slides');
    } else if (section === 'answers') {
        platform.showAnswers();
    } else if (section === 'scorecard') {
        platform.showSection('scorecardSection');
        platform.updateNavigation('scorecard');
    }
}

function downloadScorecard() {
    platform.downloadScorecard();
}

function logout() {
    platform.logout();
}

// Initialize the platform
let platform;
document.addEventListener('DOMContentLoaded', () => {
    platform = new LearningPlatform();
});