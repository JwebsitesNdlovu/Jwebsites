// JWebsites — interactions
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
    const nav = document.getElementById('menu');
    const menu = document.querySelector('.nav-links');
    const bar = document.querySelector('.bar');
    const links = document.querySelectorAll('.nav-links a');
    const progress = document.querySelector('.scroll-progress');

    // ----- Mobile menu -----
    bar.addEventListener('click', function () {
        const open = menu.classList.toggle('show');
        bar.classList.toggle('open', open);
        bar.setAttribute('aria-expanded', open);
    });
    links.forEach(function (link) {
        link.addEventListener('click', function () {
            menu.classList.remove('show');
            bar.classList.remove('open');
            bar.setAttribute('aria-expanded', 'false');
        });
    });

    // ----- Sticky nav + scroll progress -----
    function onScroll() {
        const y = window.scrollY;
        nav.classList.toggle('scrolled', y > 40);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ----- Active link highlighting -----
    const sections = ['header', 'about', 'services', 'portfolio', 'contact', 'footer']
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);
    if ('IntersectionObserver' in window) {
        const spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    links.forEach(function (l) {
                        l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id && !l.classList.contains('btn'));
                    });
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(function (s) { spy.observe(s); });

        // ----- Reveal on scroll (with stagger inside grids) -----
        const reveals = document.querySelectorAll('.reveal');
        reveals.forEach(function (el) {
            const parent = el.parentElement;
            const siblings = Array.prototype.filter.call(parent.children, function (c) { return c.classList.contains('reveal'); });
            const i = siblings.indexOf(el);
            if (i > 0) el.style.setProperty('--d', Math.min(i * 0.08, 0.5) + 's');
        });
        const io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(function (el) { io.observe(el); });
    } else {
        document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
    }

    // ----- Typed text -----
    if (window.Typed) {
        new Typed('#TypedMessage', {
            strings: ['Software Developer', 'Web Developer', 'Web Designer', 'Problem Solver'],
            typeSpeed: 70,
            backSpeed: 40,
            backDelay: 1400,
            startDelay: 400,
            loop: true
        });
    } else {
        document.getElementById('TypedMessage').textContent = 'Software Developer';
    }

    // ----- Portfolio tabs (Websites / Software) -----
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            tabs.forEach(function (t) {
                const on = t === tab;
                t.classList.toggle('active', on);
                t.setAttribute('aria-selected', on);
                const panel = document.getElementById(t.getAttribute('aria-controls'));
                panel.classList.toggle('active', on);
                if (on) panel.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
            });
        });
    });

    // ----- Footer year -----
    document.getElementById('year').textContent = new Date().getFullYear();

    // ----- Contact form (Web3Forms, no page reload) -----
    const form = document.getElementById('contactForm');
    const status = form.querySelector('.form-status');
    form.addEventListener('submit', function (e) {
        if (!window.fetch) return; // fall back to normal submit
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        const original = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = 'Sending... <i class="fa-solid fa-spinner fa-spin"></i>';
        status.className = 'form-status';
        status.textContent = '';

        fetch(form.action, {
            method: 'POST',
            headers: { 'Accept': 'application/json' },
            body: new FormData(form)
        })
            .then(function (r) { return r.json(); })
            .then(function (data) {
                if (data.success) {
                    status.classList.add('ok');
                    status.textContent = 'Thank you! Your message has been sent. I\'ll be in touch soon.';
                    form.reset();
                } else {
                    throw new Error(data.message || 'Something went wrong');
                }
            })
            .catch(function () {
                status.classList.add('err');
                status.textContent = 'Sorry, your message could not be sent. Please email jwebsitesndlovu@gmail.com directly.';
            })
            .finally(function () {
                btn.disabled = false;
                btn.innerHTML = original;
            });
    });
});
