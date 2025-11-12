const activitiesGrid = document.querySelector('.activities-grid');
const timeToggles = document.querySelectorAll('.time-toggle');
const API_URL = 'data.json'; // Шлях до вашого JSON файлу

/**
 * Асинхронна функція для завантаження даних
 * @returns {Promise<Array>} Масив об'єктів активностей
 */
async function fetchData() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Помилка завантаження даних:", error);
        return []; // Повернути порожній масив у разі помилки
    }
}

/**
 * Генерує HTML-розмітку для однієї картки активності.
 * @param {Object} item - Об'єкт активності з даними.
 * @param {string} timeframe - Обраний часовий інтервал ('daily', 'weekly', 'monthly').
 * @returns {string} HTML-рядок.
 */
function createCardHTML(item, timeframe) {
    const title = item.title;
    const { current, previous } = item.timeframes[timeframe];
    
    // Визначення префікса для "Previous" тексту
    let previousText = '';
    if (timeframe === 'daily') {
        previousText = 'Вчора';
    } else if (timeframe === 'weekly') {
        previousText = 'Минулого тижня';
    } else if (timeframe === 'monthly') {
        previousText = 'Минулого місяця';
    }

    return `
        <div class="card activity-card" data-title="${title}">
            <div class="activity-card__content">
                <div class="activity-card__header">
                    <h2 class="activity-card__title">${title}</h2>
                    <span class="activity-card__menu-btn">...</span>
                </div>
                <div class="activity-card__time">
                    <div class="current-time">${current}год</div>
                    <div class="previous-time">${previousText} - ${previous}год</div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Відображає картки активностей на основі даних та обраного часового інтервалу.
 * @param {Array} data - Масив даних активностей.
 * @param {string} timeframe - Обраний часовий інтервал.
 */
function renderCards(data, timeframe) {
    activitiesGrid.innerHTML = ''; // Очищаємо сітку
    
    data.forEach(item => {
        const cardHTML = createCardHTML(item, timeframe);
        // Додаємо картку в DOM
        // Оскільки ми використовуємо Grid Area для позиціонування, 
        // нам не потрібно додавати картки в activitiesGrid, а безпосередньо в .dashboard
        // Проте, для чистоти коду ми будемо додавати в activitiesGrid, 
        // а стилі CSS на рівні .dashboard забезпечать правильне розташування через grid-template-areas.
        activitiesGrid.insertAdjacentHTML('beforeend', cardHTML);
    });

    // Після рендерингу, переносимо картки на рівень .dashboard для коректної роботи grid-template-areas
    const dashboard = document.querySelector('.dashboard');
    const renderedCards = activitiesGrid.querySelectorAll('.activity-card');
    
    renderedCards.forEach(card => {
        dashboard.appendChild(card);
    });
    // Очищаємо activitiesGrid, оскільки він більше не потрібен
    activitiesGrid.remove(); 
}

/**
 * Основна функція ініціалізації.
 */
async function initDashboard() {
    const data = await fetchData();
    if (data.length === 0) return;

    // Встановлюємо початковий часовий інтервал (наприклад, weekly)
    let currentActiveTimeframe = 'weekly';
    renderCards(data, currentActiveTimeframe);

    // Додаємо обробники подій для перемикачів
    timeToggles.forEach(toggle => {
        toggle.addEventListener('click', (event) => {
            event.preventDefault();
            
            // Отримуємо новий часовий інтервал
            const newTimeframe = event.target.dataset.timeframe;

            // Якщо інтервал не змінився, нічого не робимо
            if (newTimeframe === currentActiveTimeframe) return;

            // Оновлюємо активний клас для посилань
            timeToggles.forEach(t => t.classList.remove('active'));
            event.target.classList.add('active');

            // Оновлюємо дані на панелі
            currentActiveTimeframe = newTimeframe;
            renderCards(data, currentActiveTimeframe);
        });
    });
}

// Запускаємо дашборд
initDashboard();

// Виправляємо проблему: оскільки activities-grid видаляється, 
// ми не можемо використовувати його для рендерингу. 
// Замість цього, створимо один контейнер 'dashboard' і будемо додавати картки туди.
// Переписуємо функцію renderCards, щоб вона додавала елементи безпосередньо в .dashboard.
// Примітка: Цей виклик є критичним для забезпечення правильної роботи grid-template-areas.

async function initDashboardWithCorrectGrid() {
    const data = await fetchData();
    if (data.length === 0) return;

    const dashboard = document.querySelector('.dashboard');
    let currentActiveTimeframe = 'weekly';

    function updateCardDisplay(data, timeframe) {
        // Видаляємо всі попередні картки активностей, залишаючи profile-card
        document.querySelectorAll('.activity-card').forEach(card => card.remove());

        data.forEach(item => {
            const cardHTML = createCardHTML(item, timeframe);
            // Додаємо картку безпосередньо в .dashboard
            dashboard.insertAdjacentHTML('beforeend', cardHTML);
        });
    }

    updateCardDisplay(data, currentActiveTimeframe);

    timeToggles.forEach(toggle => {
        toggle.addEventListener('click', (event) => {
            event.preventDefault();
            
            const newTimeframe = event.target.dataset.timeframe;
            if (newTimeframe === currentActiveTimeframe) return;

            timeToggles.forEach(t => t.classList.remove('active'));
            event.target.classList.add('active');

            currentActiveTimeframe = newTimeframe;
            updateCardDisplay(data, currentActiveTimeframe);
        });
    });
}

// Запускаємо виправлену ініціалізацію
initDashboardWithCorrectGrid();