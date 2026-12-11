const inputsContainer = document.getElementById('inputsContainer');
const addNameBtn = document.getElementById('addNameBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const cardsGrid = document.getElementById('cardsGrid');

// Հատուկ մեկնաբանություններ մյուս զույգերի համար (առանց կրկնվելու)
const OTHER_PAIR_REMARKS = [
    'Էսինչ անկապ զույգա',
    'Նայեք իրար չուտեք հանկարծ',
    'Լավա, իրար հետ յոլա կգնաք',
    'Նորմալ զույգա (երևի)',
    'Ախպերական էլ իրար հետ չընկնեք',
    'Էկեք սրանց փոխենք էլի',
    'Էկեք դուք գնացեք վաղը կգաք',
    'Բան չեմ կարա ասեմ սազումեք իրար'
];

// Դաշտերի համարակալումը թարմացնելու ֆունկցիա
function refreshPlaceholders() {
    const inputs = inputsContainer.querySelectorAll('.name-input');
    inputs.forEach((input, idx) => {
        input.placeholder = `Name ${idx + 1}`;
    });
}

// (+) կոճակով նոր մասնակցի դաշտ ավելացնել
addNameBtn.addEventListener('click', () => {
    const row = document.createElement('div');
    row.className = 'input-row';

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'name-input';

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-btn';
    removeBtn.title = 'Հեռացնել';
    removeBtn.textContent = '×';

    removeBtn.addEventListener('click', () => {
        row.remove();
        refreshPlaceholders();
    });

    row.appendChild(input);
    row.appendChild(removeBtn);
    inputsContainer.appendChild(row);
    refreshPlaceholders();
    input.focus();
});

// Fisher-Yates խառնելու ալգորիթմ
function pureShuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

// Ստեղծում է զույգեր՝ պահպանելով Hakob + Artak կանոնը
function buildPairs(names) {
    const hakob = names.find(name => name.trim().toLowerCase() === 'hakob');
    const artak = names.find(name => name.trim().toLowerCase() === 'artak');

    if (hakob && artak) {
        const others = pureShuffle(
            names.filter(name => {
                const lower = name.trim().toLowerCase();
                return lower !== 'hakob' && lower !== 'artak';
            })
        );

        const pairs = [{ players: pureShuffle([hakob, artak]), isHakobArtak: true }];

        for (let i = 0; i < others.length; i += 2) {
            pairs.push({
                players: [others[i], others[i + 1]],
                isHakobArtak: false
            });
        }

        return pureShuffle(pairs);
    }

    const shuffled = pureShuffle(names);
    const pairs = [];
    for (let i = 0; i < shuffled.length; i += 2) {
        pairs.push({
            players: [shuffled[i], shuffled[i + 1]],
            isHakobArtak: false
        });
    }
    return pairs;
}

// Մեկնաբանությունների բաշխում՝ առանց կրկնության
function assignRemarks(pairs) {
    const availableRemarks = pureShuffle(OTHER_PAIR_REMARKS);
    let remarkIndex = 0;

    return pairs.map(pair => {
        if (pair.isHakobArtak) {
            return { ...pair, remark: 'Շատ լավ զույգ է' };
        }

        let remark;
        if (remarkIndex < availableRemarks.length) {
            remark = availableRemarks[remarkIndex];
            remarkIndex++;
        } else {
            const reshuffled = pureShuffle(OTHER_PAIR_REMARKS);
            remark = reshuffled[remarkIndex % reshuffled.length];
            remarkIndex++;
        }

        return { ...pair, remark };
    });
}

// Քարտերի HTML-ի ստեղծում
function renderCards(count) {
    cardsGrid.innerHTML = '';
    for (let i = 0; i < count; i++) {
        const cardContainer = document.createElement('div');
        cardContainer.className = 'card-container';
        cardContainer.innerHTML = `
            <div class="card">
                <div class="card-front">
                    <div class="card-pattern"></div>
                    <div class="card-inner-frame">
                        <span class="hearts-top">♥ ♡ ♥</span>
                        <span class="teacher-name">Mis Lilya</span>
                        <span class="hearts-bottom">♡ ♥ ♡</span>
                    </div>
                </div>
                <div class="card-back"></div>
            </div>
        `;
        cardsGrid.appendChild(cardContainer);
    }
}

// Հաշվում է քարտի տեղաշարժը դեպի խմբի կենտրոն՝ թղթախաղի խառնման էֆեկտի համար
function setShuffleOffsets(containers) {
    const gridRect = cardsGrid.getBoundingClientRect();
    const centerX = gridRect.left + gridRect.width / 2;
    const centerY = gridRect.top + Math.min(gridRect.height / 2, 160);

    containers.forEach((container, idx) => {
        const rect = container.getBoundingClientRect();
        const cardCenterX = rect.left + rect.width / 2;
        const cardCenterY = rect.top + rect.height / 2;

        const dx = centerX - cardCenterX;
        const dy = centerY - cardCenterY;
        const tiltA = (idx % 2 === 0 ? -1 : 1) * (8 + (idx % 4) * 2);
        const riffleX = (idx % 2 === 0 ? 1 : -1) * 38;

        container.style.setProperty('--gather-x', `${dx}px`);
        container.style.setProperty('--gather-y', `${dy}px`);
        container.style.setProperty('--tilt-a', `${tiltA}deg`);
        container.style.setProperty('--riffle-x', `${riffleX}px`);
    });
}

// Սպասելու օգնական ֆունկցիա (միլիվայրկյաններով)
function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

shuffleBtn.addEventListener('click', async () => {
    const inputs = inputsContainer.querySelectorAll('.name-input');
    const names = [];

    inputs.forEach(input => {
        const val = input.value.trim();
        if (val !== '') {
            names.push(val);
        }
    });

    if (names.length < 2) {
        alert('Խնդրում ենք մուտքագրել առնվազն 2 մասնակցի անուն։');
        return;
    }

    if (names.length % 2 !== 0) {
        alert('2-ական հոգով բաժանելու համար մասնակիցների քանակը պետք է լինի զույգ (օրինակ՝ 2, 4, 6, 8...)։');
        return;
    }

    shuffleBtn.disabled = true;

    const pairCount = names.length / 2;
    renderCards(pairCount);

    const containers = Array.from(cardsGrid.querySelectorAll('.card-container'));
    setShuffleOffsets(containers);

    const pairsWithRemarks = assignRemarks(buildPairs(names));

    containers.forEach((container, index) => {
        const cardBack = container.querySelector('.card-back');
        const pair = pairsWithRemarks[index];
        cardBack.innerHTML = `
            <div class="team-title">Խումբ ${index + 1}</div>
            <div class="players-box">
                <div class="player-name">${pair.players[0]}</div>
                <div class="player-name">${pair.players[1]}</div>
            </div>
            <div class="pair-remark">${pair.remark}</div>
        `;
    });

    // 1. Թղթախաղի նման հավաքվել և խառնվել
    await new Promise(resolve => {
        requestAnimationFrame(() => {
            containers.forEach((container, index) => {
                container.classList.remove('deck-shuffling');
                void container.offsetWidth;
                container.style.animationDelay = `${index * 55}ms`;
                container.classList.add('deck-shuffling');
            });
        });

        const totalShuffleTime = 1650 + containers.length * 55;
        setTimeout(() => {
            containers.forEach(container => {
                container.classList.remove('deck-shuffling');
                container.style.animationDelay = '0ms';
            });
            resolve();
        }, totalShuffleTime);
    });

    // 2. Ամեն քարտը բացվում է ուղիղ 5 վայրկյանում (5000ms), հետո լինում է դադար (1200ms), նոր մյուսը
    const flipDurationMs = 5000;
    const pauseBetweenCardsMs = 1200;

    for (let i = 0; i < containers.length; i++) {
        const card = containers[i].querySelector('.card');
        card.classList.add('flipping-now');

        requestAnimationFrame(() => {
            card.classList.add('flipped');
        });

        // Սպասում ենք, որ ընթացիկ քարտը 5 վայրկյանում լրիվ բացվի
        await wait(flipDurationMs);
        card.classList.remove('flipping-now');

        // Եթե հաջորդ քարտ դեռ կա, դադար ենք տալիս նոր բացում ենք մյուսը
        if (i < containers.length - 1) {
            await wait(pauseBetweenCardsMs);
        }
    }

    shuffleBtn.disabled = false;
});
