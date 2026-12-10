/* ==========================================================
   Toritex cookie consent

   Google Analytics is NOT loaded, and sets no cookies, until the
   visitor clicks Accept in the banner. The choice is remembered in
   localStorage (key: toritex_cookie_consent).

   Any link with the attribute data-cookie-settings reopens the banner,
   so the visitor can change the decision at any time.

   Which Google Analytics stream is used is set on the script tag:
     <script src="/consent.js" data-ga-id="G-XXXXXXXXXX" defer></script>
   Without data-ga-id the default below is used (Pre-Plot Check page).
   With data-ga-id="off" the banner works as usual, but Google Analytics
   is never loaded (for pages that have no analytics stream yet).

   This file also holds the small mobile burger menu (see the second
   block at the bottom), because it is already loaded on every page.
==========================================================*/

(function () {
    "use strict";

    var DEFAULT_GA_ID = "G-79DZS4WT3D";
    var KEY = "toritex_cookie_consent";
    var POLICY_URL = "/privacy.html";
    var banner = null;

    function findGaId() {
        var script = document.currentScript ||
            document.querySelector('script[src$="/consent.js"], script[src="consent.js"]');
        var id = script && script.getAttribute ? script.getAttribute("data-ga-id") : null;
        if (id === "off") { return null; }
        return id && /^G-[A-Z0-9]+$/.test(id) ? id : DEFAULT_GA_ID;
    }

    var GA_ID = findGaId();

    function readChoice() {
        try {
            var raw = window.localStorage.getItem(KEY);
            if (!raw) { return null; }
            var data = JSON.parse(raw);
            if (data && (data.analytics === "granted" || data.analytics === "denied")) {
                return data.analytics;
            }
        } catch (e) { /* storage unavailable: treated as no choice yet */ }
        return null;
    }

    function saveChoice(value) {
        try {
            window.localStorage.setItem(KEY, JSON.stringify({
                analytics: value,
                date: new Date().toISOString()
            }));
        } catch (e) { /* storage unavailable: the banner will show again next time */ }
    }

    function loadAnalytics() {
        if (!GA_ID || window.__toritexGaLoaded) { return; }
        window.__toritexGaLoaded = true;

        window["ga-disable-" + GA_ID] = false;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag("js", new Date());
        window.gtag("config", GA_ID, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false
        });

        var script = document.createElement("script");
        script.async = true;
        script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
        document.head.appendChild(script);
    }

    function deleteAnalyticsCookies() {
        if (GA_ID) { window["ga-disable-" + GA_ID] = true; }

        var host = window.location.hostname;
        var parts = host.split(".");
        var domains = ["", host, "." + host];
        if (parts.length > 2) {
            domains.push("." + parts.slice(-2).join("."));
        }

        document.cookie.split(";").forEach(function (cookie) {
            var name = cookie.split("=")[0].trim();
            var isAnalytics = name === "_ga" || name === "_gid" ||
                name.indexOf("_ga_") === 0 || name.indexOf("_gat") === 0;
            if (!isAnalytics) { return; }

            domains.forEach(function (domain) {
                document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" +
                    (domain ? "; domain=" + domain : "");
            });
        });
    }

    function buildBanner() {
        var element = document.createElement("div");
        element.className = "cc-banner";
        element.setAttribute("role", "dialog");
        element.setAttribute("aria-label", "Cookie settings");
        element.innerHTML =
            '<p>We use Google Analytics cookies to understand how this site is used. ' +
            'They are set only if you accept. See our ' +
            '<a href="' + POLICY_URL + '">Privacy Policy</a>.</p>' +
            '<div class="cc-actions">' +
            '<button type="button" class="cc-btn" data-cc="denied">Decline</button>' +
            '<button type="button" class="cc-btn accept" data-cc="granted">Accept</button>' +
            '</div>';

        element.addEventListener("click", function (event) {
            var target = event.target;
            var value = target && target.getAttribute ? target.getAttribute("data-cc") : null;
            if (value) { choose(value); }
        });

        return element;
    }

    function showBanner() {
        if (banner && document.body.contains(banner)) { return; }
        banner = buildBanner();
        document.body.appendChild(banner);
    }

    function hideBanner() {
        if (banner && banner.parentNode) {
            banner.parentNode.removeChild(banner);
        }
        banner = null;
    }

    function choose(value) {
        saveChoice(value);
        hideBanner();

        if (value === "granted") {
            if (GA_ID) { window["ga-disable-" + GA_ID] = false; }
            loadAnalytics();
        } else {
            deleteAnalyticsCookies();
        }
    }

    function init() {
        var choice = readChoice();

        if (choice === "granted") {
            loadAnalytics();
        } else {
            // No consent: make sure no analytics cookie from an earlier visit stays behind.
            deleteAnalyticsCookies();
            if (choice === null) { showBanner(); }
        }

        document.addEventListener("click", function (event) {
            var link = event.target && event.target.closest
                ? event.target.closest("[data-cookie-settings]")
                : null;
            if (link) {
                event.preventDefault();
                showBanner();
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();


/* ==========================================================
   Mobile burger menu

   On narrow screens the header links are hidden by CSS. This adds a
   burger button that opens them as a dropdown. The links stay in the
   page HTML, so nothing here affects search engines.
==========================================================*/

(function () {
    "use strict";

    function initNav() {
        var header = document.querySelector(".site-header");
        var nav = header && header.querySelector(".navigation");
        var container = header && header.querySelector(".container");
        if (!nav || !container) { return; }

        if (!nav.id) { nav.id = "site-navigation"; }

        var button = document.createElement("button");
        button.type = "button";
        button.className = "nav-toggle";
        button.setAttribute("aria-label", "Menu");
        button.setAttribute("aria-controls", nav.id);
        button.setAttribute("aria-expanded", "false");
        button.innerHTML = "<span></span><span></span><span></span>";
        container.appendChild(button);

        function setOpen(open) {
            header.classList.toggle("nav-open", open);
            button.setAttribute("aria-expanded", open ? "true" : "false");
        }

        button.addEventListener("click", function () {
            setOpen(!header.classList.contains("nav-open"));
        });

        nav.addEventListener("click", function (event) {
            if (event.target.closest && event.target.closest("a")) { setOpen(false); }
        });

        document.addEventListener("click", function (event) {
            if (!header.contains(event.target)) { setOpen(false); }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") { setOpen(false); }
        });

        window.addEventListener("resize", function () {
            if (window.innerWidth > 768) { setOpen(false); }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initNav);
    } else {
        initNav();
    }
})();
