'use strict';

class Order {
    constructor(data) {
        this.name = data.name;
        this.phone = data.phone;
        this.email = data.email;
        this.deliveryDate = data.deliveryDate;
        this.quantity = data.quantity;
        this.budget = data.budget;
        this.bouquet = data.bouquet;
        this.delivery = data.delivery;
        this.comment = data.comment;
        this.consent = data.consent;
        this.createdAt = new Date();
    }

    formatDate(dateString) {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('ru-RU');
    }
}

async function loadBouquets() {
    const tbody = document.getElementById('bouquetTableBody');
    const apiStatus = document.getElementById('apiStatus');

    if (!tbody) {
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/bouquets');
        if (!response.ok) {
            throw new Error('Ошибка сети');
        }
        
        const result = await response.json();
        const bouquets = result.data;

        tbody.innerHTML = '';
        
        bouquets.forEach(b => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${b.title}</td><td>${b.price} ₽</td>`;
            tbody.appendChild(tr);
        });

        if (apiStatus) {
            apiStatus.textContent = 'Данные обновлены: ' + new Date().toLocaleTimeString();
            apiStatus.className = 'form__status form__status--success';
        }

    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="2">Не удалось загрузить данные</td></tr>';
        if (apiStatus) {
            apiStatus.textContent = 'Ошибка сервера. Повторите попытку позже.';
            apiStatus.className = 'form__status form__status--error';
        }
    }
}

loadBouquets();
setInterval(loadBouquets, 300000);

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('orderForm');

    if (!form) {
        return;
    }

    const status = form.querySelector('.form__status');

    const setError = (name, message) => {
        const error = form.querySelector(`[data-error-for="${name}"]`);
        const field = form.elements[name];

        if (error) {
            error.textContent = message;
        }

        if (field && field.classList) {
            if (field.tagName === 'SELECT') {
                field.classList.add('form__select--error');
            } else if (field.tagName === 'TEXTAREA') {
                field.classList.add('form__textarea--error');
            } else if (field.type !== 'radio' && field.type !== 'checkbox') {
                field.classList.add('form__input--error');
            }
        }
    };

    const clearFieldError = (name) => {
        const error = form.querySelector(`[data-error-for="${name}"]`);
        const field = form.elements[name];

        if (error) {
            error.textContent = '';
        }

        if (field && field.classList) {
            field.classList.remove(
                'form__input--error',
                'form__select--error',
                'form__textarea--error'
            );
        }
    };

    const normalizePhone = (value) => value.replace(/\D/g, '');

    const validateField = (name, value) => {
        let errorMsg = '';

        if (name === 'name') {
            const val = value.trim();
            if (val.length < 2 || val.length > 40 || !/^[А-Яа-яЁёA-Za-z\s-]+$/.test(val)) {
                errorMsg = 'Введите имя: 2–40 букв, пробел или дефис.';
            }
        } else if (name === 'phone') {
            const val = value.trim();
            const digits = normalizePhone(val);
            if (!/^[+\d\s()\-]+$/.test(val) || !/^[78]\d{10}$/.test(digits)) {
                errorMsg = 'Телефон в формате +7 (999) 000-00-00 или 8 999 000-00-00.';
            }
        } else if (name === 'email') {
            const val = value.trim();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
                errorMsg = 'Введите корректный email.';
            }
        } else if (name === 'deliveryDate') {
            const val = value.trim();
            if (!val) {
                errorMsg = 'Укажите дату доставки.';
            } else {
                const selected = new Date(val + 'T00:00:00');
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (Number.isNaN(selected.getTime())) {
                    errorMsg = 'Дата указана неверно.';
                } else if (selected < today) {
                    errorMsg = 'Дата не может быть в прошлом.';
                } else {
                    const maxDate = new Date(today);
                    maxDate.setDate(maxDate.getDate() + 365);
                    if (selected > maxDate) {
                        errorMsg = 'Дата не может быть позже чем через год.';
                    }
                }
            }
        } else if (name === 'quantity') {
            const val = value.trim();
            const num = Number(val);
            if (!val || !Number.isFinite(num) || !Number.isInteger(num) || num < 1 || num > 99) {
                errorMsg = 'Количество — целое число от 1 до 99.';
            }
        } else if (name === 'budget') {
            const val = value.trim();
            const num = Number(val);
            if (!val || !Number.isFinite(num) || num <= 0 || num > 100000) {
                errorMsg = 'Бюджет — число больше 0 и не более 100 000 ₽.';
            }
        } else if (name === 'bouquet') {
            if (!['Розы', 'Пионы', 'Хризантемы', 'Микс'].includes(value)) {
                errorMsg = 'Выберите букет из списка.';
            }
        } else if (name === 'comment') {
            if (value.length > 300) {
                errorMsg = 'Комментарий не длиннее 300 символов.';
            }
        } else if (name === 'consent') {
            if (!value) {
                errorMsg = 'Нужно согласие на обработку данных.';
            }
        }

        return errorMsg;
    };

    form.addEventListener('input', (event) => {
        const name = event.target.name;
        if (!name) return;

        if (event.target.type === 'radio') {
            clearFieldError(name);
            return;
        }

        let value = event.target.value;
        if (event.target.type === 'checkbox') {
            value = event.target.checked;
        }

        const errorMsg = validateField(name, value);

        if (errorMsg) {
            setError(name, errorMsg);
        } else {
            clearFieldError(name);
        }
    });

    form.addEventListener('change', (event) => {
        const name = event.target.name;
        if (!name) return;

        if (event.target.type === 'radio') {
            clearFieldError(name);
            return;
        }

        let value = event.target.value;
        if (event.target.type === 'checkbox') {
            value = event.target.checked;
        }

        const errorMsg = validateField(name, value);

        if (errorMsg) {
            setError(name, errorMsg);
        } else {
            clearFieldError(name);
        }
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        form.querySelectorAll('.form__error').forEach(el => el.textContent = '');
        form.querySelectorAll('.form__input--error, .form__select--error, .form__textarea--error').forEach(el => {
            el.classList.remove('form__input--error', 'form__select--error', 'form__textarea--error');
        });
        
        status.textContent = '';
        status.className = 'form__status';

        const formData = new FormData(form);

        const data = {
            name: String(formData.get('name') || ''),
            phone: String(formData.get('phone') || ''),
            email: String(formData.get('email') || ''),
            deliveryDate: String(formData.get('deliveryDate') || ''),
            quantity: String(formData.get('quantity') || ''),
            budget: String(formData.get('budget') || ''),
            bouquet: String(formData.get('bouquet') || ''),
            delivery: String(formData.get('delivery') || ''),
            comment: String(formData.get('comment') || ''),
            consent: form.elements.consent.checked
        };

        let hasErrors = false;
        let firstErrorField = null;

        for (const key in data) {
            const errorMsg = validateField(key, data[key]);
            if (errorMsg) {
                setError(key, errorMsg);
                hasErrors = true;
                if (!firstErrorField && form.elements[key]) {
                    firstErrorField = form.elements[key];
                }
            }
        }

        if (hasErrors) {
            status.textContent = 'Проверьте поля формы на ошибки.';
            status.classList.add('form__status--error');
            if (firstErrorField && typeof firstErrorField.focus === 'function') {
                firstErrorField.focus();
            }
            return;
        }

        const order = new Order({
            ...data,
            quantity: Number(data.quantity),
            budget: Number(data.budget)
        });

        try {
            status.textContent = 'Отправка данных...';
            status.className = 'form__status';

            const response = await fetch('http://localhost:3000/order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(order)
            });

            const result = await response.json();

            if (response.ok) {
                status.textContent = result.message || 'Заказ успешно принят!';
                status.classList.add('form__status--success');
                form.reset();
            } else {
                throw new Error('Ошибка сервера');
            }
        } catch (error) {
            status.textContent = 'Ошибка отправки заказа. Проверьте соединение.';
            status.className = 'form__status form__status--error';
        }
    });
});