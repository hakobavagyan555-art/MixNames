const shuffleBtn = document.getElementById('shuffleBtn');
const inputs = document.querySelectorAll('.name-input');
const cards = document.querySelectorAll('.card');

// Օգնող ֆունկցիա՝ ցանկացած զանգված խառնելու համար (Fisher-Yates)
function pureShuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Հիմնական խառնելու ֆունկցիա՝ Hakob և Artak հատուկ պայմանով
function shuffleArray(array) {
    const hakob = array.find(name => name.trim().toLowerCase() === 'hakob');
    const artak = array.find(name => name.trim().toLowerCase() === 'artak');

    if (hakob && artak) {
        const others = array.filter(name => {
            const lower = name.trim().toLowerCase();
            return lower !== 'hakob' && lower !== 'artak';
        });

        pureShuffle(others);

        const pairs = [
            pureShuffle([hakob, artak]),
            [others[0], others[1]],
            [others[2], others[3]],
            [others[4], others[5]]
        ];

        pureShuffle(pairs);

        return pairs.flat();
    }

    return pureShuffle([...array]);
}

shuffleBtn.addEventListener('click', () => {
    // 1. Հավաքում ենք բոլոր գրված անունները
    let names = [];
    inputs.forEach(input => {
        if (input.value.trim() !== '') {
            names.push(input.value.trim());
        }
    });

    // Ստուգում ենք, որ 8 անուն գրված լինի
    if (names.length < 8) {
        alert('Խնդրում ենք լրացնել բոլոր 8 անունները։');
        return;
    }

    // 2. Եթե քարտերը արդեն բացված են, սկզբում փակում ենք դրանք
    cards.forEach(card => {
        card.classList.remove('flipped');
        card.classList.add('shaking');
    });

    // 3. Խառնում ենք անունները
    const shuffledNames = shuffleArray(names);

    // 4. Փոքր դադարից հետո բաժանում ենք և շրջում քարտերը
    setTimeout(() => {
        cards.forEach((card, index) => {
            card.classList.remove('shaking');

            const player1 = shuffledNames[index * 2];
            const player2 = shuffledNames[index * 2 + 1];

            const cardBack = card.querySelector('.card-back');
            cardBack.innerHTML = `
                <div class="team-title">Խումբ ${index + 1}</div>
                <div class="player-name">${player1}</div>
                <div class="player-name">${player2}</div>
            `;

            setTimeout(() => {
                card.classList.add('flipped');
            }, index * 150);
        });
    }, 500);
});