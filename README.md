# Tic-Tac-Toe Web Application

A modern, interactive Tic-Tac-Toe game built with vanilla HTML, CSS, and JavaScript. Features both Player vs Player and Player vs AI modes with a beautiful, responsive design.

## ✨ Features

- **Dual Game Modes**: Play against another player or challenge the AI
- **Smart AI Opponent**: Choose between Easy (random moves) and Hard (minimax algorithm) difficulty
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Dark/Light Theme**: Toggle between themes with persistent preference storage
- **Score Tracking**: Automatic scoreboard that tracks wins, losses, and draws
- **Smooth Animations**: Beautiful CSS animations and transitions
- **Winner Highlighting**: Visual highlighting of winning combinations
- **Sound Effects**: Optional audio feedback using Web Audio API
- **Local Storage**: Saves theme preference and game scores

## 🎮 How to Play

1. **Choose Game Mode**: Select "Player vs Player" or "Player vs AI"
2. **Set Difficulty** (AI mode only): Choose Easy or Hard difficulty
3. **Make Moves**: Click on empty cells to place your mark (X or O)
4. **Win Conditions**: Get three marks in a row (horizontally, vertically, or diagonally)
5. **Restart**: Use the "Restart Game" button to play again
6. **Reset Scores**: Clear the scoreboard with "Reset Score" button

## 🚀 Getting Started

1. Clone or download the project files
2. Open `index.html` in any modern web browser
3. Start playing immediately - no installation required!

## 📁 Project Structure

```
tic-tac-toe-game/
├── index.html          # Main HTML structure
├── styles.css          # CSS styling and animations
├── script.js           # Game logic and interactions
└── README.md           # Project documentation
```

## 🎯 Game Logic Features

- **Turn Management**: Automatic player switching
- **Input Validation**: Prevents overwriting filled cells
- **Win Detection**: Checks all possible winning combinations
- **Draw Detection**: Identifies when the board is full with no winner
- **AI Algorithm**: Implements minimax algorithm for unbeatable AI
- **Game State Management**: Tracks current game status and history

## 🎨 Design Features

- **Modern UI**: Clean, minimalist design with smooth transitions
- **CSS Grid**: Responsive game board layout
- **Custom Animations**: Cell fill animations and winner celebrations
- **Theme System**: CSS custom properties for easy theme switching
- **Mobile-First**: Responsive design that works on all screen sizes

## 🔧 Technical Details

- **Vanilla JavaScript**: No external dependencies
- **ES6+ Features**: Modern JavaScript syntax and features
- **Local Storage API**: Persistent data storage
- **Web Audio API**: Sound effects generation
- **CSS Custom Properties**: Dynamic theming system
- **Flexbox & Grid**: Modern CSS layout techniques

## 🌟 Advanced Features

- **Minimax Algorithm**: Implements the classic game theory algorithm for AI
- **Performance Optimized**: Efficient game state checking and updates
- **Accessibility**: Semantic HTML and keyboard navigation support
- **Progressive Enhancement**: Works without JavaScript for basic functionality

## 🎵 Sound Effects

The game includes optional sound effects:
- Move placement sounds
- Victory celebration sounds
- Draw game sounds

Sound effects use the Web Audio API and will work in modern browsers that support it.

## 🔮 Future Enhancements

Potential features for future versions:
- Online multiplayer support
- Tournament mode
- Custom themes and colors
- Game statistics and analytics
- Difficulty level customization
- Animated game pieces

## 🐛 Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 📄 License

This project is open source and available under the MIT License.

---

Enjoy playing Tic-Tac-Toe! 🎮
