// Основные переменные
let currentToken = '';
let updateInterval = null;
let isFontLoaded = false;

// DOM элементы
const tokenInput = document.getElementById('tokenInput');
const generateBtn = document.getElementById('generateBtn');
const copyBtn = document.getElementById('copyBtn');
const newCodeBtn = document.getElementById('newCodeBtn');
const copyUrlBtn = document.getElementById('copyUrlBtn');
const codeDisplay = document.getElementById('codeDisplay');
const emptyState = document.getElementById('emptyState');
const codeContent = document.getElementById('codeContent');
const codeValue = document.getElementById('codeValue');
const timeCounter = document.getElementById('timeCounter');
const progressBar = document.getElementById('progressBar');
const shareUrl = document.getElementById('shareUrl');
const tokenPreview = document.getElementById('tokenPreview');
const notification = document.getElementById('notification');
const notificationText = document.getElementById('notificationText');
const exampleUrl = document.getElementById('exampleUrl');
const privacyLink = document.getElementById('privacyLink');
const githubLink = document.getElementById('githubLink');
const fontLink = document.getElementById('fontLink');

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Показываем пример URL
    const currentUrl = window.location.origin + window.location.pathname;
    exampleUrl.textContent = `${currentUrl}?2fa=JBSWY3DPEHPK3PXP`;
    
    // Проверяем шрифт
    checkAtkinsonFont();
    
    // Проверяем токен в URL
    checkUrlForToken();
    
    // Настройка обработчиков событий
    setupEventListeners();
    
    // Показываем приветственное сообщение
    setTimeout(showWelcomeMessage, 800);
});

// Проверка загрузки шрифта Atkinson Hyperlegible
function checkAtkinsonFont() {
    const testElement = document.createElement('span');
    testElement.style.fontFamily = 'Atkinson Hyperlegible Mono, monospace';
    testElement.style.fontSize = '40px';
    testElement.style.position = 'absolute';
    testElement.style.opacity = '0';
    testElement.style.pointerEvents = 'none';
    testElement.textContent = 'Il10O';
    document.body.appendChild(testElement);
    
    // Даем шрифту время на загрузку
    setTimeout(() => {
        const originalWidth = testElement.offsetWidth;
        
        // Меняем на fallback шрифт
        testElement.style.fontFamily = 'monospace';
        const fallbackWidth = testElement.offsetWidth;
        
        if (Math.abs(originalWidth - fallbackWidth) > 2) {
            isFontLoaded = true;
            console.log('✅ Atkinson Hyperlegible Mono успешно загружен');
            showNotification('Шрифт Atkinson Hyperlegible Mono активен - максимальная читаемость!', 'success');
            
            // Добавляем визуальный индикатор
            document.body.classList.add('atkinson-loaded');
        } else {
            console.log('⚠️  Atkinson Hyperlegible Mono не загружен, используется fallback');
            showNotification('Используется стандартный шрифт', 'warning');
        }
        
        document.body.removeChild(testElement);
        optimizeForAtkinson();
    }, 1000);
}

// Оптимизация для Atkinson Hyperlegible
function optimizeForAtkinson() {
    // Добавляем классы оптимизации
    const monoElements = [
        codeValue, timeCounter, tokenInput, exampleUrl, 
        tokenPreview, shareUrl
    ];
    
    monoElements.forEach(el => {
        if (el) el.classList.add('atkinson-optimized-mono', 'high-contrast');
    });
    
    // Добавляем оптимизацию для текста
    document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, .btn, .notification, .tagline').forEach(el => {
        el.classList.add('atkinson-optimized', 'high-contrast');
    });
    
    // Показываем особенности шрифта если загружен
    if (isFontLoaded) {
        const features = document.querySelector('.features');
        if (features) {
            features.style.display = 'block';
        }
    }
}

// Настройка обработчиков событий
function setupEventListeners() {
    generateBtn.addEventListener('click', generateCode);
    copyBtn.addEventListener('click', copyCodeToClipboard);
    newCodeBtn.addEventListener('click', resetForNewToken);
    copyUrlBtn.addEventListener('click', copyUrlToClipboard);
    
    // Обработчики для ссылок в футере
    if (privacyLink) {
        privacyLink.addEventListener('click', showPrivacyInfo);
    }
    
    if (githubLink) {
        githubLink.addEventListener('click', showGitHubInfo);
    }
    
    if (fontLink) {
        fontLink.addEventListener('click', function(e) {
            e.preventDefault();
            showNotification('Открываю информацию о шрифте Atkinson Hyperlegible...', 'info');
            setTimeout(() => {
                window.open('https://brailleinstitute.org/freefont', '_blank');
            }, 500);
        });
    }
    
    // Генерация по нажатию Enter
    tokenInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            generateCode();
        }
    });
    
    // Улучшение UX для поля ввода
    tokenInput.addEventListener('input', function() {
        // Автоматически переводим в верхний регистр
        if (this.value) {
            this.value = this.value.toUpperCase().replace(/[^A-Z2-7=]/g, '');
        }
    });
    
    // Автофокус на поле ввода
    tokenInput.focus();
}

// Проверка токена в URL
function checkUrlForToken() {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get('2fa');
    
    if (tokenFromUrl) {
        tokenInput.value = tokenFromUrl.toUpperCase().replace(/[^A-Z2-7=]/g, '');
        setTimeout(() => {
            generateCode();
            showNotification('Токен загружен из URL', 'success');
        }, 300);
    }
}

// Генерация 2FA кода
function generateCode() {
    const token = tokenInput.value.trim() || currentToken;
    
    if (!token) {
        showNotification('Пожалуйста, введите 2FA токен', 'error');
        tokenInput.focus();
        return;
    }
    
    // Проверка формата Base32
    const base32Regex = /^[A-Z2-7]+=*$/i;
    if (!base32Regex.test(token)) {
        showNotification('Токен должен быть в формате Base32 (только A-Z, 2-7)', 'error');
        return;
    }
    
    // Сохраняем токен
    currentToken = token.toUpperCase().replace(/\s/g, '');
    tokenInput.value = currentToken;
    
    // Показываем код
    showCodeDisplay();
    
    // Обновляем URL
    updateUrlWithToken();
    
    // Обновляем ссылку для общего доступа
    updateShareUrl();
    
    // Запускаем таймер обновления
    startUpdateInterval();
    
    showNotification('2FA код успешно сгенерирован!', 'success');
}

// Показать блок с кодом
function showCodeDisplay() {
    emptyState.style.display = 'none';
    codeContent.style.display = 'block';
    
    // Показываем превью токена
    const preview = currentToken.length > 20 
        ? currentToken.substring(0, 20) + '...' 
        : currentToken;
    tokenPreview.textContent = preview;
    
    // Анимация
    codeDisplay.classList.add('generated');
    setTimeout(() => {
        codeDisplay.classList.remove('generated');
    }, 800);
    
    // Обновляем код
    updateCodeDisplay();
    
    // Обновляем оптимизацию для шрифта
    optimizeForAtkinson();
}

// Обновить отображение кода
function updateCodeDisplay() {
    if (!currentToken) return;
    
    const code = generateTOTPCode(currentToken);
    const timeLeft = 30 - (Math.floor(Date.now() / 1000) % 30);
    
    // Обновляем код и таймер
    codeValue.textContent = code;
    timeCounter.textContent = timeLeft;
    
    // Обновляем прогресс-бар
    const progressPercent = (timeLeft / 30) * 100;
    progressBar.style.width = `${progressPercent}%`;
    
    // Меняем цвет прогресс-бара в зависимости от времени
    updateProgressBarColor(timeLeft);
    
    // Анимация обновления кода
    if (timeLeft === 30) {
        codeValue.style.animation = 'none';
        setTimeout(() => {
            codeValue.style.animation = 'gradientText 4s ease infinite';
        }, 10);
    }
}

// Обновить цвет прогресс-бара
function updateProgressBarColor(timeLeft) {
    if (timeLeft < 10) {
        // Красный градиент для последних 10 секунд
        progressBar.style.background = 'linear-gradient(90deg, #ff4444, #ff8888, #ff4444)';
        progressBar.style.backgroundSize = '200% 100%';
        progressBar.style.animation = 'shimmerProgress 1s infinite';
    } else if (timeLeft < 20) {
        // Оранжевый градиент для 10-20 секунд
        progressBar.style.background = 'linear-gradient(90deg, #ffa726, #ffca6d, #ffa726)';
        progressBar.style.backgroundSize = '200% 100%';
        progressBar.style.animation = 'shimmerProgress 2s infinite';
    } else {
        // Основной градиент для 20-30 секунд
        progressBar.style.background = 'linear-gradient(90deg, #6c63ff, #ff6584, #6c63ff)';
        progressBar.style.backgroundSize = '200% 100%';
        progressBar.style.animation = 'shimmerProgress 3s infinite';
    }
}

// TOTP генератор кода (использует библиотеку CryptoJS)
function generateTOTPCode(secret) {
    try {
        // Декодируем Base32 ключ
        const key = base32ToHex(secret);
        
        if (!key) {
            throw new Error('Неверный формат ключа');
        }
        
        // Получаем текущее время в интервалах по 30 секунд
        const time = Math.floor(Date.now() / 1000 / 30);
        const timeHex = ('0000000000000000' + time.toString(16)).slice(-16);
        
        // Конвертируем ключ из hex в слова CryptoJS
        const keyWords = CryptoJS.enc.Hex.parse(key);
        
        // Вычисляем HMAC-SHA1
        const hmac = CryptoJS.HmacSHA1(CryptoJS.enc.Hex.parse(timeHex), keyWords);
        const hmacHex = hmac.toString(CryptoJS.enc.Hex);
        
        // Получаем смещение
        const offset = parseInt(hmacHex.slice(-1), 16) * 2;
        
        // Получаем 4 байта по смещению
        const otpHex = hmacHex.substr(offset, 8);
        
        // Преобразуем в число
        let otp = parseInt(otpHex, 16) & 0x7fffffff;
        
        // Берем последние 6 цифр
        otp = otp % 1000000;
        
        // Форматируем код с ведущими нулями
        const formattedCode = otp.toString().padStart(6, '0');
        
        // Разделяем код на группы для лучшей читаемости
        return formattedCode.substring(0, 3) + ' ' + formattedCode.substring(3);
        
    } catch (error) {
        console.error('Ошибка генерации кода:', error);
        showNotification('Ошибка генерации кода. Проверьте токен.', 'error');
        return 'ERR OR';
    }
}

// Конвертация Base32 в Hex (полная реализация)
function base32ToHex(base32) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    
    // Очистка входной строки
    base32 = base32.toUpperCase().replace(/=+$/, '').replace(/\s/g, '');
    
    if (base32.length === 0) {
        return '';
    }
    
    // Проверка на валидные символы
    for (let i = 0; i < base32.length; i++) {
        if (alphabet.indexOf(base32.charAt(i)) === -1) {
            throw new Error(`Неверный символ Base32: ${base32.charAt(i)}`);
        }
    }
    
    // Конвертация Base32 в бинарную строку
    let bits = '';
    for (let i = 0; i < base32.length; i++) {
        const val = alphabet.indexOf(base32.charAt(i));
        bits += val.toString(2).padStart(5, '0');
    }
    
    // Конвертация бинарной строки в hex
    let hex = '';
    for (let i = 0; i + 8 <= bits.length; i += 8) {
        const byte = bits.substr(i, 8);
        hex += parseInt(byte, 2).toString(16).padStart(2, '0');
    }
    
    return hex;
}

// Копирование кода в буфер обмена
function copyCodeToClipboard() {
    if (!currentToken) {
        showNotification('Сначала сгенерируйте код', 'error');
        return;
    }
    
    // Убираем пробелы из кода для копирования
    const code = codeValue.textContent.replace(/\s/g, '');
    
    navigator.clipboard.writeText(code).then(() => {
        showNotification('Код скопирован в буфер обмена!', 'success');
        
        // Визуальная обратная связь
        copyBtn.innerHTML = '<i class="fas fa-check"></i>';
        copyBtn.style.background = '#4caf50';
        
        setTimeout(() => {
            copyBtn.innerHTML = '<i class="far fa-copy"></i>';
            copyBtn.style.background = '';
        }, 2000);
        
    }).catch(err => {
        // Fallback для старых браузеров
        copyToClipboardFallback(code);
    });
}

// Fallback для копирования в буфер обмена
function copyToClipboardFallback(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    textArea.style.fontFamily = 'Atkinson Hyperlegible Mono, monospace';
    textArea.style.fontSize = '16px';
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showNotification('Код скопирован в буфер обмена!', 'success');
        } else {
            showNotification('Не удалось скопировать код', 'error');
        }
    } catch (err) {
        showNotification('Ошибка копирования', 'error');
        console.error('Fallback copy error:', err);
    }
    
    document.body.removeChild(textArea);
}

// Копирование URL в буфер обмена
function copyUrlToClipboard() {
    if (!shareUrl.value) {
        showNotification('Сначала сгенерируйте код', 'error');
        return;
    }
    
    navigator.clipboard.writeText(shareUrl.value).then(() => {
        showNotification('Ссылка скопирована!', 'success');
        
        // Визуальная обратная связь
        copyUrlBtn.innerHTML = '<i class="fas fa-check"></i> Скопировано';
        copyUrlBtn.style.background = '#4caf50';
        copyUrlBtn.style.color = 'white';
        
        setTimeout(() => {
            copyUrlBtn.innerHTML = '<i class="far fa-copy"></i> Копировать';
            copyUrlBtn.style.background = '';
            copyUrlBtn.style.color = '';
        }, 2000);
        
    }).catch(err => {
        copyToClipboardFallback(shareUrl.value);
    });
}

// Сброс для нового токена
function resetForNewToken() {
    // Останавливаем интервал обновления
    if (updateInterval) {
        clearInterval(updateInterval);
        updateInterval = null;
    }
    
    // Сбрасываем токен
    currentToken = '';
    tokenInput.value = '';
    
    // Скрываем код
    emptyState.style.display = 'flex';
    codeContent.style.display = 'none';
    
    // Очищаем URL
    const newUrl = new URL(window.location);
    newUrl.searchParams.delete('2fa');
    window.history.replaceState({}, '', newUrl);
    
    // Очищаем share URL
    shareUrl.value = '';
    
    // Фокус на поле ввода
    tokenInput.focus();
    
    // Анимация сброса
    tokenInput.style.animation = 'none';
    setTimeout(() => {
        tokenInput.style.animation = 'pulse 1s';
    }, 10);
    
    showNotification('Готово для ввода нового токена', 'info');
}

// Обновить URL с токеном
function updateUrlWithToken() {
    const newUrl = new URL(window.location);
    newUrl.searchParams.set('2fa', currentToken);
    window.history.replaceState({}, '', newUrl);
}

// Обновить share URL
function updateShareUrl() {
    const currentUrl = new URL(window.location);
    shareUrl.value = currentUrl.toString();
    
    // Добавляем подсказку о безопасности
    if (currentToken.length > 0) {
        showNotification('Ссылка содержит ваш токен. Делитесь осторожно!', 'warning');
    }
}

// Запустить интервал обновления
function startUpdateInterval() {
    // Очищаем старый интервал
    if (updateInterval) {
        clearInterval(updateInterval);
    }
    
    // Запускаем новый
    updateInterval = setInterval(updateCodeDisplay, 1000);
}

// Показать уведомление
function showNotification(message, type = 'info') {
    // Обновляем иконку в зависимости от типа
    const icon = notification.querySelector('i');
    
    switch (type) {
        case 'success':
            icon.className = 'fas fa-check-circle';
            icon.style.color = '#4caf50';
            notification.style.borderLeftColor = '#4caf50';
            break;
        case 'error':
            icon.className = 'fas fa-exclamation-circle';
            icon.style.color = '#ff4444';
            notification.style.borderLeftColor = '#ff4444';
            break;
        case 'warning':
            icon.className = 'fas fa-exclamation-triangle';
            icon.style.color = '#ffa726';
            notification.style.borderLeftColor = '#ffa726';
            break;
        default:
            icon.className = 'fas fa-info-circle';
            icon.style.color = '#6c63ff';
            notification.style.borderLeftColor = '#6c63ff';
    }
    
    notificationText.textContent = message;
    notification.classList.add('show');
    
    // Автоматическое скрытие
    setTimeout(() => {
        notification.classList.remove('show');
    }, 4000);
}

// Приветственное сообщение
function showWelcomeMessage() {
    if (!currentToken) {
        const messages = [
            'Введите 2FA токен для генерации кода',
            'Используйте Atkinson Hyperlegible Mono для лучшей читаемости',
            'Токены хранятся только локально в вашем браузере',
            'Пример токена: JBSWY3DPEHPK3PXP'
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        showNotification(randomMessage, 'info');
    }
}

// Информация о конфиденциальности
function showPrivacyInfo(e) {
    e.preventDefault();
    showNotification('🔒 Все данные обрабатываются локально. Никакая информация не отправляется на сервер.', 'info');
}

// Ссылка на GitHub
function showGitHubInfo(e) {
    e.preventDefault();
    showNotification('📁 Исходный код этого приложения доступен на GitHub', 'info');
    // В реальном проекте раскомментируйте следующую строку:
    // window.open('https://github.com/yourusername/2fa-generator', '_blank');
}

// Демонстрация особенностей шрифта
function demonstrateFontFeatures() {
    if (!isFontLoaded) return;
    
    const demoText = `
        Atkinson Hyperlegible Mono особенности:
        
        Легко различимы:
        • I (заглавная i) | l (строчная L) | 1 (единица)
        • 0 (ноль) | O (заглавная o)
        • 8 (восемь) | B (заглавная b)
        
        Отличная читаемость для 2FA кодов!
    `;
    
    console.log(demoText);
    showNotification('Проверьте консоль для демонстрации особенностей шрифта', 'info');
}

// Экспорт функций для глобального доступа (для отладки)
window.TwoFAGenerator = {
    generateCode,
    copyCodeToClipboard,
    resetForNewToken,
    updateCodeDisplay,
    base32ToHex,
    generateTOTPCode,
    demonstrateFontFeatures,
    isFontLoaded: () => isFontLoaded
};

// Автоматическая демонстрация при первом запуске (только в development)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    setTimeout(demonstrateFontFeatures, 2000);
}

// Обработка visibility change (при переключении вкладок)
document.addEventListener('visibilitychange', function() {
    if (!document.hidden && currentToken) {
        // Обновляем код при возвращении на вкладку
        updateCodeDisplay();
    }
});

// Сохранение токена в localStorage (опционально)
function saveTokenToStorage() {
    if (currentToken) {
        try {
            localStorage.setItem('2fa_last_token', currentToken);
            localStorage.setItem('2fa_last_used', new Date().toISOString());
        } catch (e) {
            console.log('LocalStorage недоступен');
        }
    }
}

// Загрузка токена из localStorage (опционально)
function loadTokenFromStorage() {
    try {
        const savedToken = localStorage.getItem('2fa_last_token');
        const lastUsed = localStorage.getItem('2fa_last_used');
        
        if (savedToken && lastUsed) {
            const daysSinceLastUse = (new Date() - new Date(lastUsed)) / (1000 * 60 * 60 * 24);
            if (daysSinceLastUse < 7) { // Храним до 7 дней
                return savedToken;
            }
        }
    } catch (e) {
        console.log('LocalStorage недоступен');
    }
    return null;
}

// Добавляем сохранение при генерации кода
const originalGenerateCode = generateCode;
generateCode = function() {
    const result = originalGenerateCode.apply(this, arguments);
    if (currentToken) {
        saveTokenToStorage();
    }
    return result;
};

// Пытаемся загрузить сохраненный токен при загрузке
window.addEventListener('load', function() {
    const savedToken = loadTokenFromStorage();
    if (savedToken && !currentToken && tokenInput.value === '') {
        tokenInput.value = savedToken;
        showNotification('Загружен последний использованный токен', 'info');
    }
});