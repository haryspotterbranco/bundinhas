<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Jogo da Memória</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Arial', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }

        .container {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 20px;
            padding: 20px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            max-width: 800px;
            width: 100%;
        }

        h1 {
            text-align: center;
            color: #333;
            margin-bottom: 20px;
            font-size: 2em;
        }

        .stats {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            padding: 10px 20px;
            background: #f0f0f0;
            border-radius: 10px;
        }

        .stats div {
            font-size: 1.2em;
            font-weight: bold;
            color: #333;
        }

        .stats span {
            color: #764ba2;
        }

        .game-board {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin-bottom: 20px;
        }

        .card {
            aspect-ratio: 1;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 10px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 2.5em;
            transition: all 0.3s ease;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            position: relative;
            transform-style: preserve-3d;
        }

        .card.flipped, .card.matched {
            background: white;
            cursor: default;
            transform: rotateY(180deg);
        }

        .card.matched {
            opacity: 0.6;
            cursor: default;
            background: #4caf50;
            color: white;
        }

        .card:active {
            transform: scale(0.95);
        }

        .card .front, .card .back {
            position: absolute;
            width: 100%;
            height: 100%;
            backface-visibility: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 10px;
        }

        .card .front {
            background: white;
            transform: rotateY(180deg);
        }

        .card .back {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            transform: rotateY(0deg);
        }

        .card.flipped .front, .card.matched .front {
            transform: rotateY(0deg);
        }

        .card.flipped .back, .card.matched .back {
            transform: rotateY(-180deg);
        }

        .controls {
            text-align: center;
        }

        button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 12px 30px;
            font-size: 1.1em;
            border-radius: 8px;
            cursor: pointer;
            transition: transform 0.2s;
            font-weight: bold;
        }

        button:hover {
            transform: translateY(-2px);
        }

        button:active {
            transform: translateY(0);
        }

        .message {
            text-align: center;
            margin-top: 15px;
            padding: 10px;
            border-radius: 8px;
            font-weight: bold;
            display: none;
        }

        .message.show {
            display: block;
            animation: slideIn 0.3s ease;
        }

        .message.success {
            background: #4caf50;
            color: white;
        }

        @keyframes slideIn {
            from {
                transform: translateY(-20px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }

        @media (max-width: 600px) {
            .game-board {
                gap: 10px;
            }
            
            .card {
                font-size: 1.5em;
            }
            
            .stats div {
                font-size: 0.9em;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎮 Jogo da Memória</h1>
        
        <div class="stats">
            <div>🎯 Movimentos: <span id="moves">0</span></div>
            <div>⏱️ Tempo: <span id="timer">0</span>s</div>
            <div>🎉 Pares: <span id="pairs">0</span>/<span id="totalPairs">0</span></div>
        </div>
        
        <div class="game-board" id="gameBoard"></div>
        
        <div class="controls">
            <button onclick="resetGame()">🔄 Novo Jogo</button>
        </div>
        
        <div id="message" class="message"></div>
    </div>

    <script>
        let gameBoard = document.getElementById('gameBoard');
        let moves = 0;
        let pairsMatched = 0;
        let timer = 0;
        let timerInterval = null;
        let firstCard = null;
        let secondCard = null;
        let lockBoard = false;
        let cards = [];
        
        // Conjunto de emojis para as cartas
        const cardValues = [
            '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
            '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔'
        ];
        
        let currentCards = [];
        
        function initGame() {
            // Selecionar 8 pares aleatórios
            const shuffledValues = [...cardValues];
            for (let i = shuffledValues.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffledValues[i], shuffledValues[j]] = [shuffledValues[j], shuffledValues[i]];
            }
            
            const selectedValues = shuffledValues.slice(0, 8);
            currentCards = [...selectedValues, ...selectedValues];
            
            // Embaralhar as cartas
            for (let i = currentCards.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [currentCards[i], currentCards[j]] = [currentCards[j], currentCards[i]];
            }
            
            // Criar elementos das cartas
            gameBoard.innerHTML = '';
            cards = [];
            
            currentCards.forEach((value, index) => {
                const card = document.createElement('div');
                card.className = 'card';
                card.dataset.value = value;
                card.dataset.index = index;
                card.innerHTML = `
                    <div class="front">${value}</div>
                    <div class="back">?</div>
                `;
                card.addEventListener('click', () => handleCardClick(card));
                gameBoard.appendChild(card);
                cards.push({
                    element: card,
                    value: value,
                    flipped: false,
                    matched: false,
                    index: index
                });
            });
            
            document.getElementById('totalPairs').textContent = selectedValues.length;
        }
        
        function handleCardClick(card) {
            const cardData = cards.find(c => c.element === card);
            
            // Verificar se a carta pode ser virada
            if (lockBoard || cardData.matched || cardData.flipped) {
                return;
            }
            
            // Se não há primeira carta selecionada
            if (firstCard === null) {
                flipCard(cardData);
                firstCard = cardData;
            } 
            // Se há primeira carta mas não segunda
            else if (secondCard === null && firstCard !== cardData) {
                flipCard(cardData);
                secondCard = cardData;
                moves++;
                updateMoves();
                
                // Verificar match
                if (firstCard.value === secondCard.value) {
                    matchCards();
                } else {
                    lockBoard = true;
                    setTimeout(unflipCards, 1000);
                }
            }
        }
        
        function flipCard(cardData) {
            cardData.flipped = true;
            cardData.element.classList.add('flipped');
        }
        
        function matchCards() {
            firstCard.matched = true;
            secondCard.matched = true;
            firstCard.element.classList.add('matched');
            secondCard.element.classList.add('matched');
            pairsMatched++;
            updatePairs();
            
            clearSelection();
            
            // Verificar vitória
            if (pairsMatched === parseInt(document.getElementById('totalPairs').textContent)) {
                gameComplete();
            }
        }
        
        function unflipCards() {
            if (firstCard && !firstCard.matched) {
                firstCard.flipped = false;
                firstCard.element.classList.remove('flipped');
            }
            if (secondCard && !secondCard.matched) {
                secondCard.flipped = false;
                secondCard.element.classList.remove('flipped');
            }
            clearSelection();
        }
        
        function clearSelection() {
            firstCard = null;
            secondCard = null;
            lockBoard = false;
        }
        
        function updateMoves() {
            document.getElementById('moves').textContent = moves;
        }
        
        function updatePairs() {
            document.getElementById('pairs').textContent = pairsMatched;
        }
        
        function startTimer() {
            if (timerInterval) clearInterval(timerInterval);
            timer = 0;
            document.getElementById('timer').textContent = timer;
            timerInterval = setInterval(() => {
                timer++;
                document.getElementById('timer').textContent = timer;
            }, 1000);
        }
        
        function gameComplete() {
            if (timerInterval) clearInterval(timerInterval);
            
            const message = document.getElementById('message');
            message.textContent = `🎉 Parabéns! Você completou o jogo em ${moves} movimentos e ${timer} segundos! 🎉`;
            message.className = 'message show success';
            
            setTimeout(() => {
                message.classList.remove('show');
            }, 5000);
        }
        
        function resetGame() {
            // Limpar seleções
            clearSelection();
            
            // Parar timer
            if (timerInterval) {
                clearInterval(timerInterval);
            }
            
            // Resetar variáveis
            moves = 0;
            pairsMatched = 0;
            updateMoves();
            updatePairs();
            
            // Reiniciar jogo
            initGame();
            
            // Iniciar timer novamente
            startTimer();
            
            // Esconder mensagem
            const message = document.getElementById('message');
            message.classList.remove('show');
        }
        
        // Inicializar o jogo
        initGame();
        startTimer();
    </script>
</body>
</html>