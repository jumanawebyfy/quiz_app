# 📝 JSON-Powered Quiz App

An interactive, timer-based quiz application that loads questions from a JSON file. Features shuffled questions and options, a 15-minute timer, and real-time feedback on answers.

![Quiz App Screenshot](https://via.placeholder.com/800x400?text=Quiz+App+Screenshot)

## ✨ Features

- **📋 JSON-Powered** - All questions loaded from `questions.json` - no hardcoded data
- **🔀 Shuffled Questions** - Questions appear in random order every game
- **🔄 Shuffled Options** - Answer options shuffle positions each time you play
- **⏱️ 15-Minute Timer** - Complete the quiz within the time limit
- **🎨 Visual Feedback** - Green for correct, Red for incorrect answers
- **📖 Explanations** - Learn why each answer is correct or incorrect
- **🏁 Smart Navigation** - "Next Question" for first 9 questions, "Finish Quiz" for the last one
- **⌨️ Keyboard Support** - Press 1-4 to select answers, Enter to continue
- **📊 Results Dashboard** - Score, percentage, time taken, time remaining
- **📱 Responsive Design** - Works on desktop, tablet, and mobile

## 🛠️ Technologies Used

| Technology | Purpose |
|------------|---------|
| **HTML5** | Page structure |
| **CSS3** | Styling, animations, responsive design |
| **Vanilla JavaScript** | All application logic |
| **JSON** | Question data storage |
| **Fetch API** | Loading questions from JSON file |
| **localStorage** | Not used in this version (pure JSON) |

## 📋 Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection (for initial load)
- **Local server required** - JSON files won't load from `file://` protocol

## 🚀 Installation

### Option 1: Download ZIP
1. Download or clone this repository
2. Extract the files to a folder
3. Open the folder in VS Code (or any code editor)

### Option 2: Clone with Git
```bash
git clone https://github.com/yourusername/quiz-app.git
cd quiz-app
