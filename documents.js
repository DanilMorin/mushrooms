const qualityMenuButton = document.querySelector('.quality-header__burger');
const qualityHeaderMenu = document.querySelector('.quality-header__nav');

qualityMenuButton.addEventListener('click', () => {
    const expanded = qualityMenuButton.getAttribute('aria-expanded') === 'true';
    qualityMenuButton.setAttribute('aria-expanded', String(!expanded));
});

qualityHeaderMenu.querySelector('a[href="#certificates"]').addEventListener('click', () => {
    qualityMenuButton.setAttribute('aria-expanded', 'false');
});

for (const button of document.querySelectorAll('[data-quality-dialog]')) {
    button.addEventListener('click', () => {
        document.getElementById(button.dataset.qualityDialog).showModal();
    });
}

document.addEventListener('click', (event) => {
    if (!qualityHeaderMenu.contains(event.target) && !qualityMenuButton.contains(event.target)) {
        qualityMenuButton.setAttribute('aria-expanded', 'false');
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && qualityMenuButton.getAttribute('aria-expanded') === 'true') {
        qualityMenuButton.setAttribute('aria-expanded', 'false');
        qualityMenuButton.focus();
    }
});

const qualitySlider = document.querySelector('#quality-slider');
const qualitySlides = [...qualitySlider.querySelectorAll('.quality-slider__slide')];

if (!matchMedia('(pointer: coarse)').matches && typeof window.Swiper === 'function') {
    qualitySlider.classList.add('quality-slider--ready');
    const swiper = new window.Swiper(qualitySlider, {
        wrapperClass: 'quality-slider__track',
        slideClass: 'quality-slider__slide',
        containerModifierClass: 'quality-slider--',
        slideActiveClass: 'quality-slider__slide--active',
        slideNextClass: 'quality-slider__slide--next',
        slidePrevClass: 'quality-slider__slide--prev',
        slidesPerView: 'auto',
        speed: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
        a11y: { enabled: false },
    });

    qualitySlider.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            if (event.key === 'ArrowLeft') swiper.slidePrev();
            else swiper.slideNext();
            if (event.target !== qualitySlider) {
                qualitySlides[swiper.activeIndex]?.focus({ preventScroll: true });
            }
        }
    });

    qualitySlider.addEventListener('focusin', (event) => {
        const index = qualitySlides.indexOf(event.target);
        if (index < 0) return;
        const track = qualitySlider.getBoundingClientRect();
        const slide = event.target.getBoundingClientRect();
        qualitySlider.scrollLeft = 0;
        if (slide.left < track.left || slide.right > track.right + 1) swiper.slideTo(index, 0);
    });
}

const qualityPreview = document.querySelector('#quality-preview');
const qualityList = document.querySelector('#quality-list');
const qualityListOpen = document.querySelector('#quality-list-open');

if (typeof qualityPreview.showModal === 'function') {
    const previewTitle = qualityPreview.querySelector('h2');
    const previewImage = qualityPreview.querySelector('img');
    const previewImageLink = qualityPreview.querySelector('.quality-dialog__image-link');
    const previewLinks = qualityPreview.querySelector('.quality-dialog__links');
    const documentList = qualityList.querySelector('ol');
    const productNames = {
        'cordyceps-ekstrakt': 'Экстракт кордицепса',
        'ezhovik-grebenchatyj-kapsuly': 'Ежовик в капсулах',
        'ezhovik-grebenchatyj-molotyj': 'Ежовик молотый',
        'indijskij-kapsuly-3-13': 'Индийский корень в капсулах',
        'indijskij-molotyj-3-13': 'Индийский корень молотый',
        'lisichka-zheltaya-kapsuly': 'Лисичка жёлтая в капсулах',
        'lisichka-zheltaya': 'Лисичка жёлтая',
        'maslo-maczisa-indoneziya': 'Масло мациса Индонезия',
        'maslo-maczisa-karibskoe': 'Масло мациса Карибское',
        'mucuna-jguchaya': 'Экстракт мукуны',
        'rejshi-ekstrakt': 'Экстракт рейши',
        'so2-ekstrakt-ezhovika-na-mst-masle-6-27': 'Экстракт ежовика 7,6%',
        'zhen-shen': 'Экстракт женьшеня',
    };

    const makePreviewLink = (url, label) => {
        const link = document.createElement('a');
        link.href = url;
        link.textContent = label;
        link.target = '_blank';
        link.rel = 'noopener';
        return link;
    };

    const openDocument = (event, slide) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
        event.preventDefault();
        previewTitle.textContent = slide.querySelector('img').alt;
        previewImage.alt = previewTitle.textContent;
        previewImage.src = slide.href;
        previewImageLink.href = slide.href;
        const products = slide.dataset.qualitySources?.trim().split(/\s+/).filter(Boolean) ?? [];
        const links = products.map((url, index) => {
            const slug = new URL(url).pathname.split('/').filter(Boolean).pop();
            const label = products.length === 1 ? 'Перейти к товару' : (productNames[slug] ?? 'Карточка товара ' + (index + 1));
            return makePreviewLink(url, label);
        });
        previewLinks.replaceChildren(...links);
        qualityPreview.showModal();
    };

    for (const slide of qualitySlides) {
        slide.addEventListener('click', (event) => openDocument(event, slide));
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = slide.href;
        link.textContent = slide.querySelector('img').alt;
        link.addEventListener('click', (event) => openDocument(event, slide));
        item.append(link);
        documentList.append(item);
    }

    qualityListOpen.addEventListener('click', (event) => {
        event.preventDefault();
        qualityList.showModal();
    });

    for (const dialog of [qualityPreview, qualityList]) {
        dialog.addEventListener('click', (event) => {
            if (event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
        });
    }
}

const qualityQuestion = document.querySelector('#quality-question');
qualityQuestion.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(qualityQuestion);
    const lines = [
        'Имя: ' + fields.get('name'),
        'E-mail: ' + fields.get('email'),
        'Номер заказа: ' + (fields.get('order') || '—'),
        '',
        fields.get('question'),
    ];
    const status = qualityQuestion.querySelector('[role="status"]');
    status.textContent = 'Отправьте подготовленное письмо в своём почтовом приложении.';
    status.hidden = false;
    window.location.href = qualityQuestion.getAttribute('action') +
        '?subject=' + encodeURIComponent('Вопрос о товаре или заказе') +
        '&body=' + encodeURIComponent(lines.join('\r\n'));
});
