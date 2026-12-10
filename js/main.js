gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

let scroll;

// Respecteer de systeeminstelling "minder beweging"
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const setAttr = (selector, name, value) => qsa(selector).forEach((el) => el.setAttribute(name, value));

init();

function init() {
    // Reset scroll on load
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    if (reduceMotion) {
        document.documentElement.classList.add('reduce-motion');
        initScriptReducedMotion();
        return;
    }

    initLenis();
    ScrollTrigger.refresh();
    initScript();
    initLangSwitch();

    // Na een taalwissel geen laadscherm: de View Transition doet de overgang, en je blijft op dezelfde plek
    const langSwitch = readLangSwitch();
    if (langSwitch) {
        gsap.set(qsa('.loading-screen'), {
            yPercent: -100
        });
        gsap.set(qsa('.header-image-img'), {
            scale: 1.05
        });
        scroll.scrollTo(langSwitch.y, {
            immediate: true,
            force: true
        });
        ScrollTrigger.refresh();
    } else {
        initLoader();
    }
}

/**
 * Taalwissel: onthoud de scrollpositie zodat de andere taal op dezelfde plek opent
 */
function initLangSwitch() {
    qsa('.nav-lang-link:not([aria-current])').forEach((link) => link.addEventListener('click', () => {
        try {
            sessionStorage.setItem('langSwitch', JSON.stringify({
                y: window.scrollY,
                at: Date.now()
            }));
        } catch (e) { }
    }));
}

function readLangSwitch() {
    try {
        const data = JSON.parse(sessionStorage.getItem('langSwitch'));
        sessionStorage.removeItem('langSwitch');
        // Alleen geldig direct na de klik (niet bij een latere herlaadbeurt)
        return data && Date.now() - data.at < 5000 ? data : null;
    } catch (e) {
        return null;
    }
}

/**
 * Zonder animaties: native scroll, geen loader, geen scroll-animaties
 */
function initScriptReducedMotion() {
    gsap.set(qsa('.loading-screen'), {
        yPercent: -100
    });
    initCheckWindowHeight();
    initStickySlides();
    initBasicFunctions();
    initScrollToAnchor();
    initCheckTheme();
    initQuoteSlider();
    initDynamicCurrentYear();
}

// Animation - Page Loader
function initLoader() {

    var tl = gsap.timeline();

    tl.set(qsa('.loading-screen'), {
        yPercent: 0,
        rotate: 0.001,
    });

    tl.set(qsa('.header-image-img'), {
        scale: 1.5,
        rotate: 0.001,
    });

    tl.to(qsa('.loading-screen'), {
        yPercent: -100,
        rotate: 0.001,
        ease: "Expo.easeInOut",
        duration: 1.75
    });

    tl.to(qsa('.header-image-img'), {
        scale: 1.05,
        rotate: 0.001,
        ease: "Expo.easeInOut",
        duration: 1.75
    }, "<");

    tl.call(function () {
        scroll.stop();
        pageTransitionOut();
    }, null, 0);

    tl.call(function () {
        initCheckWindowHeight();
    }, null, 0.1);

}

// Animation - Page Enter
function pageTransitionOut() {
    var tl = gsap.timeline();

    tl.set(qsa('.section-header .single-char'), {
        yPercent: 110,
        rotate: 0.001,
    });

    tl.to(qsa('.section-header .single-char'), {
        yPercent: 0,
        rotate: 0.001,
        ease: "Expo.easeOut",
        duration: 1.5,
        stagger: 0.05,
        clearProps: "all",
        delay: 0.75
    });

    // Builder & Investor staat er direct (geen infade), tegelijk met de rest van de hero

    tl.call(function () {
        scroll.start();
    }, null, 0);

}

function initLenis() {

    // Lenis: https://github.com/studio-freight/lenis
    scroll = new Lenis({
        duration: 1
    });

    scroll.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        scroll.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
}

/**
 * Fire all scripts on page load
 */
function initScript() {
    initCheckWindowHeight();
    initStickySlides();
    initBasicFunctions();
    initSplitText();
    initLenisCheckScrollUpDown();
    initScrollToAnchor();
    initCheckTheme();
    initMarqueeScrollV2();
    initQuoteSlider();
    initDynamicCurrentYear();
    initScrolltriggerAnimations();
}

/**
 * Window Inner Height Check
 */
function initCheckWindowHeight() {
    // https://css-tricks.com/the-trick-to-viewport-units-on-mobile/
    let vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh-in-px', `${vh}px`);
}

/**
 * Sticky track-record-slides die hoger zijn dan het scherm (vooral mobiel)
 * eerst helemaal laten doorscrollen, zodat de onderkant niet onder de volgende slide verdwijnt
 */
function initStickySlides() {
    const slides = qsa('.section-trackrecord-slide');
    const update = () => slides.forEach((slide) => {
        slide.style.top = Math.min(0, window.innerHeight - slide.offsetHeight) + 'px';
    });
    update();
    window.addEventListener('resize', update);
}

/**
 * Basic Functions
 */
function initBasicFunctions() {

    const navStatus = () => qs('[data-navigation-status]').getAttribute('data-navigation-status');
    const setNavStatus = (status) => {
        setAttr('[data-navigation-status]', 'data-navigation-status', status);
        setAttr('[data-navigation-toggle="toggle"]', 'aria-expanded', status == 'active' ? 'true' : 'false');
    };

    // Toggle Navigation
    qsa('[data-navigation-toggle="toggle"]').forEach((el) => el.addEventListener('click', function () {
        setNavStatus(navStatus() == 'not-active' ? 'active' : 'not-active');
    }));

    // Close Navigation
    qsa('[data-navigation-toggle="close"]').forEach((el) => el.addEventListener('click', function () {
        setNavStatus('not-active');
    }));

    // Key ESC - Close Navigation
    document.addEventListener('keydown', function (e) {
        if (e.key == 'Escape' && navStatus() == 'active') {
            setNavStatus('not-active');
        }
    });
}

/**
 * GSAP Split Text
 */
function initSplitText() {

    qsa('[data-text-change]').forEach((el) => {
        el.textContent = el.getAttribute('data-text-change');
    });

    new SplitText('[data-split-text="chars"]', {
        type: "words, chars",
        aria: "none",
        wordsClass: "single-word",
        charsClass: "single-char"
    });

    new SplitText('[data-split-text="words"]', {
        type: "words",
        wordsClass: "single-word",
        tag: "span"
    });

    qsa('[data-split-text="words"] .single-word').forEach((word) => {
        const inner = document.createElement('div');
        inner.className = 'single-word-inner';
        while (word.firstChild) inner.appendChild(word.firstChild);
        word.appendChild(inner);
    });

}

/**
 * Lenis - Check Scroll up or Down
 */
function initLenisCheckScrollUpDown() {

    var lastScrollTop = 0
    var threshold = 50;
    var thresholdTop = 50;

    scroll.on('scroll', (e) => {
        var nowScrollTop = e.targetScroll;

        if (Math.abs(lastScrollTop - nowScrollTop) >= threshold) {

            // Check Scroll Direction
            setAttr('[data-scrolling-direction]', 'data-scrolling-direction', nowScrollTop > lastScrollTop ? 'down' : 'up');
            lastScrollTop = nowScrollTop;

            // Check if Scroll Started
            setAttr('[data-scrolling-started]', 'data-scrolling-started', nowScrollTop > thresholdTop ? 'true' : 'false');
        }
    });
}

/**
 * ScrollTo Anchor Links (Lenis, of native zonder animaties)
 */
function initScrollToAnchor() {

    qsa('[data-anchor-target]').forEach((el) => el.addEventListener('click', function (e) {
        const target = qs(el.getAttribute('data-anchor-target'));
        if (!target) return;
        e.preventDefault();

        if (reduceMotion) {
            target.scrollIntoView();
        } else {
            // Ankers midden in een sectie (data-anchor-offset) landen onder de navigatiebalk
            const nav = qs('.main-nav-bar');
            const offset = target.hasAttribute('data-anchor-offset') && nav ? -(nav.offsetHeight + nav.getBoundingClientRect().top * 2) : 0;
            scroll.scrollTo(target, {
                offset,
                duration: 1,
                easing: (x) => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2),
            });
        }

        // Focus naar de sectie, zodat toetsenbordgebruikers daar verder gaan
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({
            preventScroll: true
        });
    }));
}

/**
 * Check Theme of Sections
 */
function initCheckTheme() {

    const navRight = qs('.main-nav-bar .nav-bar-links.right');

    function checkThemeSection() {
        var themeObserverOffset = navRight.offsetHeight / 2;

        qsa('[data-theme-section]').forEach((themeSection) => {
            var rect = themeSection.getBoundingClientRect();

            if (rect.top <= themeObserverOffset && rect.bottom >= themeObserverOffset) {

                // Check [data-theme-section]
                var themeSectionActive = themeSection.getAttribute('data-theme-section');
                setAttr('[data-theme-nav]', 'data-theme-nav', themeSectionActive);

                // Check [data-bg-section]
                var bgSectionActive = themeSection.getAttribute('data-bg-section');
                setAttr('[data-bg-nav]', 'data-bg-nav', bgSectionActive);

                // Check id
                var idSectionActive = themeSection.getAttribute('data-id-section');
                var idNav = qs('[data-id-nav]');
                if (!idNav || idNav.getAttribute('data-id-nav') != idSectionActive) {
                    setAttr('[data-id-nav]', 'data-id-nav', idSectionActive);
                    setAttr('.nav-bar-link', 'data-nav-item-status', 'not-active');
                    setAttr('.nav-bar-link[data-nav-item-id="' + idSectionActive + '"]', 'data-nav-item-status', 'active');
                }
            }
        });
    }

    // Page load init
    checkThemeSection();

    // Check when scrolling
    document.addEventListener("scroll", checkThemeSection);

}

/**
 * Marquee on Scroll Direction
 */
function initMarqueeScrollV2() {

    qsa('[data-marquee-target]').forEach((marquee) => {

        let marqueeItemsWidth = qs('.marquee-content', marquee).offsetWidth;
        let marqueeSpeed = marquee.getAttribute('data-marquee-speed') * (marqueeItemsWidth / window.innerWidth);

        // Duplicate .marquee-content
        if (marquee.getAttribute('data-marquee-duplicate')) {
            var marqueeDuplicateAmount = marquee.getAttribute('data-marquee-duplicate');
            for (var i = 0; i < marqueeDuplicateAmount; i++) {
                var clonedMarqueeContent = qs('.marquee-content', marquee).cloneNode(true);
                clonedMarqueeContent.setAttribute('aria-hidden', 'true');
                qs('.marquee-scroll', marquee).appendChild(clonedMarqueeContent);
            }
        }

        // Speed up Marquee on Tablet & Mobile
        if (window.innerWidth <= 540) {
            marqueeSpeed = marqueeSpeed * 0.25;
        } else if (window.innerWidth <= 1024) {
            marqueeSpeed = marqueeSpeed * 0.5;
        }

        let marqueeDirection = marquee.getAttribute('data-marquee-direction') == 'right' ? -1 : 1;
        let marqueeContents = qsa('.marquee-content', marquee);

        let marqueeContent = gsap.to(marqueeContents, {
            xPercent: -100,
            repeat: -1,
            duration: marqueeSpeed,
            ease: "linear",
            paused: true
        }).totalProgress(0.5);

        gsap.set(marqueeContents, {
            xPercent: 50
        });

        ScrollTrigger.create({
            trigger: marquee,
            start: "top bottom",
            end: "bottom top",
            onUpdate(self) {
                if (self.direction !== marqueeDirection) {
                    marqueeDirection *= -1;
                    if (marquee.getAttribute('data-marquee-direction') == 'right') {
                        gsap.to([marqueeContent], {
                            timeScale: (marqueeDirection * -1),
                            overwrite: true
                        });
                    } else {
                        gsap.to([marqueeContent], {
                            timeScale: marqueeDirection,
                            overwrite: true
                        });
                    }
                }
                marquee.setAttribute('data-marquee-status', self.direction === -1 ? 'normal' : 'inverted');
            },
            onEnter: () => marqueeContent.play(),
            onEnterBack: () => marqueeContent.play(),
            onLeave: () => marqueeContent.pause(),
            onLeaveBack: () => marqueeContent.pause()
        });

        // Extra speed on scroll
        let targetElement = qs('.marquee-scroll', marquee);
        let marqueeScrollSpeed = marquee.getAttribute('data-marquee-scroll-speed');

        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: marquee,
                start: "0% 100%",
                end: "100% 0%",
                scrub: 0
            }
        });

        if (marquee.getAttribute('data-marquee-direction') == 'left') {
            tl.fromTo(targetElement, {
                x: marqueeScrollSpeed + "vw",
            }, {
                x: marqueeScrollSpeed * -1 + "vw",
                ease: "none"
            });
        }

        if (marquee.getAttribute('data-marquee-direction') == 'right') {
            tl.fromTo(targetElement, {
                x: marqueeScrollSpeed * -1 + "vw",
            }, {
                x: marqueeScrollSpeed + "vw",
                ease: "none"
            });
        }
    });
}

/**
 * Quote Slider (CSS scroll-snap + drag met de muis)
 */
function initQuoteSlider() {

    qsa('[data-quote-slider] .quote-track').forEach((track) => {

        let startX = 0;
        let startScroll = 0;
        let dragging = false;
        let moved = false;

        track.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            dragging = true;
            moved = false;
            startX = e.clientX;
            startScroll = track.scrollLeft;
        });

        window.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            const dx = e.clientX - startX;
            if (!moved && Math.abs(dx) < 10) return;
            if (!moved) {
                moved = true;
                track.classList.add('is-dragging');
            }
            track.scrollLeft = startScroll - dx;
        });

        window.addEventListener('pointerup', () => {
            if (!dragging) return;
            dragging = false;
            if (!moved) return;

            // Snap naar de dichtstbijzijnde slide, daarna scroll-snap weer aan
            const from = track.scrollLeft;
            const padding = parseFloat(getComputedStyle(track).paddingLeft);
            const max = track.scrollWidth - track.clientWidth;
            const trackLeft = track.getBoundingClientRect().left;
            const targets = qsa('.quote-slide', track).map((slide) => Math.min(slide.getBoundingClientRect().left - trackLeft + from - padding, max));
            const to = targets.reduce((a, b) => Math.abs(b - from) < Math.abs(a - from) ? b : a, targets[0]);
            gsap.to(track, {
                scrollLeft: to,
                duration: reduceMotion ? 0 : 0.6,
                ease: "Expo.easeOut",
                onComplete: () => track.classList.remove('is-dragging')
            });
        });

        // Geen klik doorgeven na slepen
        track.addEventListener('click', (e) => {
            if (moved) {
                e.preventDefault();
                e.stopPropagation();
                moved = false;
            }
        }, true);
    });

}


function initDynamicCurrentYear() {
    const currentYear = new Date().getFullYear();
    qsa('[data-current-year]').forEach((el) => {
        el.textContent = currentYear;
    });
}

/**
 * Scrolltrigger Animations Desktop + Mobile
 */
function initScrolltriggerAnimations() {

    qsa('.section-header').forEach((triggerElement) => {
        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: triggerElement,
                start: "0% 0%",
                end: "100% 0%",
                scrub: 0
            }
        });

        tl.to(qsa('.header-image'), {
            yPercent: 15,
            rotate: 0.001,
            ease: "none",
        });

    });

    qsa('[data-scroll-animation="words"]').forEach((triggerElement) => {
        let targetElement = qsa('.single-word-inner', triggerElement);

        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: triggerElement,
                start: "0% 80%",
                end: "100% 0%",
                toggleActions: "play none none none",
            }
        });

        gsap.set(targetElement, {
            yPercent: 110,
            rotate: 0.001,
        });

        tl.to(targetElement, {
            yPercent: 0,
            rotate: 0.001,
            ease: "Expo.easeOut",
            duration: 1.5,
            stagger: 0.05,
            clearProps: "all"
        });

    });

    qsa('[data-scroll-animation="fade-in"]').forEach((triggerElement) => {
        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: triggerElement,
                start: "0% 80%",
                end: "100% 0%",
                toggleActions: "play none none none",
            }
        });

        gsap.set(triggerElement, {
            y: "2em",
            rotate: 0.001,
            opacity: 0,
        });

        tl.to(triggerElement, {
            y: "0em",
            rotate: 0.001,
            opacity: 1,
            ease: "Expo.easeOut",
            duration: 2,
            clearProps: "all"
        });

    });

    qsa('[data-scroll-animation="group-fade-in"]').forEach((triggerElement) => {
        let targetElement = qsa('[data-scroll-animation-target]', triggerElement);

        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: triggerElement,
                start: "0% 80%",
                end: "100% 0%",
                toggleActions: "play none none none",
            }
        });

        gsap.set(targetElement, {
            y: "2em",
            rotate: 0.001,
            opacity: 0,
        });

        tl.to(targetElement, {
            y: "0em",
            rotate: 0.001,
            opacity: 1,
            ease: "Expo.easeOut",
            duration: 2,
            stagger: 0.2,
            clearProps: "all"
        });

    });

    // West/East: de route tekent zich één keer zodra hij in beeld komt (origineel van Dennis)
    qsa('.row-westoost-arrows').forEach((triggerElement) => {
        let targetElementOriginal = qsa('.svg-vector-line-curl-left.original path', triggerElement);
        let targetElementDuplicate = qsa('.svg-vector-line-curl-left.duplicate path', triggerElement);
        let targetElementTip = qsa('.svg-arrow-tip.westoost-left path', triggerElement);
        let targetElementTag = qsa('.single-tag', triggerElement);

        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: triggerElement,
                start: "0% 90%",
                end: "100% 0%",
                toggleActions: "play none none none",
            }
        });

        tl.set([targetElementDuplicate, targetElementOriginal, targetElementTip], {
            drawSVG: "0%"
        });

        tl.fromTo(targetElementDuplicate, {
            drawSVG: "0%"
        }, {
            duration: 0.75,
            drawSVG: "100%",
            ease: "none"
        });
        tl.fromTo(targetElementOriginal, {
            drawSVG: "0%"
        }, {
            duration: 2.25,
            drawSVG: "-101%",
            ease: "Expo.easeOut"
        });
        tl.fromTo(targetElementTip, {
            drawSVG: "0%"
        }, {
            duration: 0.15,
            drawSVG: "100%",
            ease: "none"
        }, "< 1.5");

        tl.fromTo(targetElementTag, {
            y: "1em",
            rotate: 0.001,
            opacity: 0,
        }, {
            y: "0em",
            rotate: 0.001,
            opacity: 1,
            ease: "Expo.easeOut",
            duration: 0.6,
            stagger: 0.6,
            clearProps: "all",
        }, "0.3");
    });

    qsa('[data-scroll-animation="trackrecord-line"]').forEach((triggerElement) => {
        let targetElementLine = qsa('.arrow-line-inner', triggerElement);
        let targetElementTip = qsa('.svg-arrow-tip path', triggerElement);
        let targetElementText = qsa('.p-captials', triggerElement);

        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: triggerElement,
                start: "0% 95%",
                end: "100% 0%",
                toggleActions: "play none none none",
            }
        });

        gsap.set(targetElementLine, {
            scaleX: 0,
            rotate: 0.001,
        });

        gsap.set(targetElementText, {
            y: "1em",
            rotate: 0.001,
            opacity: 0,
        });

        tl.set(targetElementTip, {
            drawSVG: "0%"
        });

        tl.to(targetElementLine, {
            scaleX: 1,
            rotate: 0.001,
            ease: "Expo.easeOut",
            duration: 1,
            stagger: 0.05,
            clearProps: "all"
        });

        tl.fromTo(targetElementTip, {
            drawSVG: "0%"
        }, {
            duration: 0.15,
            drawSVG: "100%",
            ease: "none"
        }, "< 0.85");

        tl.to(targetElementText, {
            y: "0em",
            rotate: 0.001,
            opacity: 1,
            ease: "Expo.easeOut",
            duration: 0.6,
            stagger: 0.8,
            clearProps: "all"
        }, 0);

    });

    qsa('.col-footer-arrow').forEach((triggerElement) => {
        let targetElementLine = qsa('.svg-arrow-line-footer path', triggerElement);
        let targetElementTip = qsa('.svg-arrow-tip path', triggerElement);

        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: triggerElement,
                start: "0% 90%",
                end: "100% 0%",
                toggleActions: "play none none none",
            }
        });

        tl.set(targetElementLine, {
            drawSVG: "0%"
        });
        tl.set(targetElementTip, {
            drawSVG: "0%"
        });

        tl.fromTo(targetElementLine, {
            drawSVG: "0%"
        }, {
            duration: 1.5,
            drawSVG: "100%",
            ease: Expo.easeOut
        });

        tl.fromTo(targetElementTip, {
            drawSVG: "0%"
        }, {
            duration: 0.15,
            drawSVG: "100%",
            ease: "none"
        }, "< 1.35");

    });

}