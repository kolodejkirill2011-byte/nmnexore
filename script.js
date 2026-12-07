const menuButton=document.querySelector('.menu-toggle');const navigation=document.querySelector('.main-nav');if(menuButton&&navigation){menuButton.addEventListener('click',()=>{const opened=navigation.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(opened));menuButton.textContent=opened?'×':'☰'});navigation.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{navigation.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.textContent='☰'}));}

// Отправка заявок NEXORA через официальный AJAX-интерфейс FormSubmit
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const statusMessage = contactForm.querySelector('.form-status');

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    if (window.location.protocol === 'file:') {
      statusMessage.textContent = 'Сначала откройте опубликованный сайт по ссылке на хостинге. Отправка из локального HTML-файла не поддерживается.';
      statusMessage.dataset.state = 'error';
      statusMessage.hidden = false;
      return;
    }

    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'Отправляем...';
    statusMessage.hidden = true;
    statusMessage.textContent = '';

    try {
      const payload = Object.fromEntries(new FormData(contactForm).entries());
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      let result;
      try {
        result = await response.json();
      } catch (_) {
        throw new Error('Сервис отправки вернул неожиданный ответ. Попробуйте позже.');
      }

      // FormSubmit возвращает success как строку "true" или "false".
      if (!response.ok || result.success !== true && result.success !== 'true') {
        throw new Error(result.message || 'Сервис не принял заявку. Проверьте активацию почты FormSubmit.');
      }

      statusMessage.textContent = 'Спасибо! Заявка отправлена. Мы свяжемся с вами.';
      statusMessage.dataset.state = 'success';
      statusMessage.hidden = false;
      contactForm.reset();
    } catch (error) {
      statusMessage.textContent = error.message || 'Не удалось связаться с сервисом отправки. Проверьте, что сайт открыт по опубликованной ссылке, и попробуйте ещё раз.';
      statusMessage.dataset.state = 'error';
      statusMessage.hidden = false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  });
}


// Калькулятор стоимости: предварительная оценка по выбранному пакету и опциям.
const estimatePackage = document.querySelector('#site-package');
if (estimatePackage) {
  const extraPages = document.querySelector('#extra-pages');
  const totalNode = document.querySelector('#estimate-total');
  const descriptionNode = document.querySelector('#package-description');
  const submitEstimate = document.querySelector('#estimate-submit');
  const packageDescriptions = {
    landing: 'Одностраничный сайт, современный дизайн и адаптация под мобильные устройства.',
    business: 'До 5 страниц, SEO-оптимизация и уникальный дизайн.',
    premium: 'До 10 страниц, расширенный функционал и индивидуальный подход.'
  };
  const packageNames = { landing: 'Лендинг', business: 'Бизнес-сайт', premium: 'Премиум' };
  const money = value => '$' + value.toLocaleString('en-US');
  const updateEstimate = () => {
    const selected = estimatePackage.options[estimatePackage.selectedIndex];
    const packagePrice = Number(selected.dataset.price || 0);
    const pages = Math.max(0, Math.min(10, Number(extraPages.value) || 0));
    extraPages.value = pages;
    const selectedOptions = [...document.querySelectorAll('.estimate-option input:checked')];
    const optionsPrice = selectedOptions.reduce((sum, item) => sum + Number(item.value), 0);
    const total = packagePrice + pages * 15 + optionsPrice;
    totalNode.textContent = money(total);
    descriptionNode.textContent = packageDescriptions[estimatePackage.value];
    const extras = selectedOptions.map(item => item.dataset.name);
    const details = `Пакет: ${packageNames[estimatePackage.value]}. Дополнительные страницы: ${pages}. Дополнительные возможности: ${extras.length ? extras.join(', ') : 'не выбраны'}. Предварительная стоимость: ${money(total)}.`;
    submitEstimate.href = 'contact.html?estimate=' + encodeURIComponent(details) + '&package=' + encodeURIComponent(packageNames[estimatePackage.value]);
  };
  estimatePackage.addEventListener('change', updateEstimate);
  extraPages.addEventListener('input', updateEstimate);
  document.querySelectorAll('.estimate-option input').forEach(item => item.addEventListener('change', updateEstimate));
  document.querySelectorAll('.number-step').forEach(button => button.addEventListener('click', () => {
    extraPages.value = Math.max(0, Math.min(10, (Number(extraPages.value) || 0) + Number(button.dataset.step)));
    updateEstimate();
  }));
  updateEstimate();
}

// Перенос выбранной конфигурации калькулятора в существующую форму заявки.
if (window.location.pathname.endsWith('contact.html')) {
  const params = new URLSearchParams(window.location.search);
  const estimate = params.get('estimate');
  const packageName = params.get('package');
  const descriptionField = document.querySelector('.contact-form textarea[name="Описание"]');
  const packageField = document.querySelector('.contact-form select[name="Тип сайта"]');
  if (estimate && descriptionField) descriptionField.value = estimate;
  if (packageName && packageField) {
    const matchingOption = [...packageField.options].find(option => option.textContent.trim() === packageName);
    if (matchingOption) packageField.value = matchingOption.value;
  }
}
