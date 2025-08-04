const board = document.getElementById('game-board');
const restartBtn = document.getElementById('restart-btn');
let deckId = '';
let cards = [];
let flippedCards = [];
let lockBoard = false;
let matches = 0;

async function getDeck() {
    const res = await fetch('https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1');
    const data = await res.json();
    return data.deck_id;
}

async function getCards(deckId, count) {
    const res = await fetch(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=${count}`);
    const data = await res.json();
    return data.cards;
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function createCard(cardData, idx) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.code = cardData.code;
    card.dataset.index = idx;

    card.innerHTML = `
        <div class="card-inner">
            <div class="card-front"></div>
            <div class="card-back">
                <img src="${cardData.image}" alt="${cardData.code}" width="90" height="130">
            </div>
        </div>
    `;

    card.addEventListener('click', () => flipCard(card));
    return card;
}

function resetBoard() {
    board.innerHTML = '';
    flippedCards = [];
    lockBoard = false;
    matches = 0;
}

async function setupGame() {
    resetBoard();
    deckId = await getDeck();
    // Tomamos 6 cartas diferentes y duplicamos para hacer pares
    let drawn = await getCards(deckId, 6);
    let pairCards = [...drawn, ...drawn.map(card => ({ ...card }))];
    pairCards = shuffle(pairCards);

    cards = pairCards.map((cardData, idx) => createCard(cardData, idx));
    cards.forEach(card => board.appendChild(card));
}

function flipCard(card) {
    if (lockBoard || card.classList.contains('flipped') || flippedCards.length === 2) return;

    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        checkMatch();
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;
    if (card1.dataset.code === card2.dataset.code) {
        matches++;
        flippedCards = [];
        if (matches === 6) {
            setTimeout(() => alert('¡Felicidades! Has encontrado todas las parejas.'), 500);
        }
    } else {
        lockBoard = true;
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            flippedCards = [];
            lockBoard = false;
        }, 1000);
    }
}

restartBtn.addEventListener('click', setupGame);

setupGame();