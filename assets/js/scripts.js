'use strict';
$(function() {
    // FitVids options
    $('iframe[src*="youtube"]').parent().fitVids();

    // Add lightbox class to all image links so GLightbox picks them up
    $(".post-body a[href$='.jpg'], .post-body a[href$='.jpeg'], .post-body a[href$='.JPG'], .post-body a[href$='.png'], .post-body a[href$='.gif']").addClass("image-popup");

    GLightbox({ selector: '.image-popup', loop: true });

    // Navbar collapse icon toggle
    $('#navbar').on('show.bs.collapse', function () {
        $(".navbar button .glyphicon").addClass("gly-rotate-180");
    });

    $('#navbar').on('hide.bs.collapse', function () {
        $(".navbar button .glyphicon").removeClass("gly-rotate-180");
    });

    // Sticky navbar
    $("#nav-wrapper").sticky({topSpacing:0});

    // Add target blank to external links
    $("a[href^='http']").attr("target", "_blank");

    $(".book-aside a[href^='http://amazon.com/'], .book-inarticle a[href^='http://amazon.com/']").find('h4').append(' <span class="header-suffix"><i class="fab fa-amazon"></i></span>');

    // Cap the recommended-books aside on wide screens. The aside may extend
    // past the article body by at most ASIDE_OVERHANG_PX (roughly one book
    // item), so a short post doesn't produce a huge gap while a post with
    // many books still fills the sidebar well.
    // On narrow screens the CSS already truncates to 3 items and the aside
    // stacks below content, so we no-op there.
    var asideList = document.querySelector('.books-aside[data-aside-trim]');
    var asideAnchor = document.querySelector('.post-body[data-aside-anchor]');
    if (asideList && asideAnchor) {
        var asideItems = Array.prototype.slice.call(asideList.children);
        var WIDE_BREAKPOINT = 992; // matches $screen-md-min
        var ASIDE_OVERHANG_PX = 350; // allow ~one book item past the body bottom

        var trimAside = function () {
            // Reset: show every item, then re-hide as needed.
            asideItems.forEach(function (li) { li.hidden = false; });

            if (window.innerWidth < WIDE_BREAKPOINT) {
                return; // CSS handles narrow screens.
            }

            var bodyBottom = asideAnchor.getBoundingClientRect().bottom;
            // Always keep at least the first item so the section never empties.
            for (var i = 1; i < asideItems.length; i++) {
                var liBottom = asideItems[i].getBoundingClientRect().bottom;
                if (liBottom > bodyBottom + ASIDE_OVERHANG_PX) {
                    for (var j = i; j < asideItems.length; j++) {
                        asideItems[j].hidden = true;
                    }
                    break;
                }
            }
        };

        var debounced;
        var schedule = function () {
            window.clearTimeout(debounced);
            debounced = window.setTimeout(trimAside, 80);
        };

        trimAside();
        window.addEventListener('resize', schedule);
        // Images in the body change its height as they load.
        $('.post-body img').on('load', schedule);
        // Final pass after every async asset (fonts, embeds) settles.
        window.addEventListener('load', trimAside);
    }

    // Copy-to-clipboard buttons on code blocks inside post / chapter bodies.
    // Skip mermaid fences (those get replaced by a diagram by scripts.html).
    var codeBlocks = document.querySelectorAll('.post-body pre');
    Array.prototype.forEach.call(codeBlocks, function (pre) {
        if (pre.querySelector('code.language-mermaid')) { return; }
        if (pre.querySelector('.code-copy-btn')) { return; }

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'code-copy-btn';
        btn.setAttribute('aria-label', 'Copy code to clipboard');
        btn.textContent = 'Copy';

        pre.classList.add('has-copy-btn');
        pre.appendChild(btn);

        var resetTimer;
        btn.addEventListener('click', function () {
            var codeEl = pre.querySelector('code') || pre;
            var text = codeEl.innerText.replace(/\n$/, '');

            var done = function (ok) {
                btn.textContent = ok ? 'Copied' : 'Press ⌘C';
                btn.classList.toggle('is-copied', ok);
                btn.classList.toggle('is-error', !ok);
                window.clearTimeout(resetTimer);
                resetTimer = window.setTimeout(function () {
                    btn.textContent = 'Copy';
                    btn.classList.remove('is-copied');
                    btn.classList.remove('is-error');
                }, 1600);
            };

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(
                    function () { done(true); },
                    function () { done(false); }
                );
            } else {
                done(false);
            }
        });
    });

    // Hero destination-word rotator — strobes and freezes on "leaders".
    // Send book links to the reader's own Amazon store. A printed book's
    // ASIN is its ISBN-10, which is the same in every Amazon store, so only
    // the domain changes. The store comes from the browser's time zone, and
    // nothing is looked up or sent anywhere. Links to other products, such as
    // Kindle editions, stay as written, because their ids can differ by store.
    var amazonStore = (function () {
        var zones = {
            'Europe/Dublin': 'ie',
            'Europe/London': 'co.uk', 'Europe/Belfast': 'co.uk', 'Europe/Guernsey': 'co.uk',
            'Europe/Isle_of_Man': 'co.uk', 'Europe/Jersey': 'co.uk', 'Europe/Gibraltar': 'co.uk',
            'Europe/Berlin': 'de', 'Europe/Busingen': 'de', 'Europe/Vienna': 'de',
            'Europe/Zurich': 'de', 'Europe/Vaduz': 'de', 'Europe/Luxembourg': 'de',
            'Europe/Paris': 'fr', 'Europe/Monaco': 'fr',
            'Europe/Madrid': 'es', 'Atlantic/Canary': 'es', 'Africa/Ceuta': 'es',
            'Europe/Rome': 'it', 'Europe/San_Marino': 'it', 'Europe/Vatican': 'it',
            'Europe/Amsterdam': 'nl', 'Europe/Brussels': 'com.be', 'Europe/Stockholm': 'se',
            'Europe/Warsaw': 'pl', 'Europe/Istanbul': 'com.tr',
            'Asia/Tokyo': 'co.jp', 'Asia/Kolkata': 'in', 'Asia/Calcutta': 'in',
            'Asia/Singapore': 'sg', 'Asia/Dubai': 'ae', 'Asia/Riyadh': 'sa', 'Africa/Cairo': 'eg',
            'Pacific/Honolulu': 'com', 'America/Puerto_Rico': 'com'
        };
        var groups = [
            ['ca', ['Toronto', 'Vancouver', 'Edmonton', 'Winnipeg', 'Halifax', 'St_Johns', 'Regina',
                    'Moncton', 'Glace_Bay', 'Goose_Bay', 'Whitehorse', 'Dawson', 'Dawson_Creek',
                    'Creston', 'Fort_Nelson', 'Iqaluit', 'Rankin_Inlet', 'Resolute', 'Cambridge_Bay',
                    'Inuvik', 'Swift_Current', 'Atikokan', 'Blanc-Sablon', 'Montreal']],
            ['com.mx', ['Mexico_City', 'Cancun', 'Merida', 'Monterrey', 'Matamoros', 'Chihuahua',
                        'Ciudad_Juarez', 'Ojinaga', 'Mazatlan', 'Bahia_Banderas', 'Hermosillo', 'Tijuana']],
            ['com.br', ['Sao_Paulo', 'Bahia', 'Fortaleza', 'Recife', 'Belem', 'Manaus', 'Cuiaba',
                        'Campo_Grande', 'Porto_Velho', 'Boa_Vista', 'Rio_Branco', 'Araguaina',
                        'Maceio', 'Santarem', 'Noronha', 'Eirunepe']],
            ['com', ['New_York', 'Chicago', 'Denver', 'Los_Angeles', 'Phoenix', 'Anchorage', 'Detroit',
                     'Boise', 'Juneau', 'Sitka', 'Nome', 'Adak', 'Metlakatla', 'Yakutat', 'Menominee']]
        ];
        var zone;
        try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return null; }
        if (zones[zone]) return zones[zone];
        if (zone.indexOf('Australia/') === 0) return 'com.au';
        if (/^America\/(Indiana|Kentucky|North_Dakota)\//.test(zone)) return 'com';
        for (var i = 0; i < groups.length; i++) {
            if (groups[i][1].indexOf(zone.replace('America/', '')) !== -1 && zone.indexOf('America/') === 0) {
                return groups[i][0];
            }
        }
        return null;
    })();
    if (amazonStore) {
        var amazonHost = /^(www\.)?amazon\.(com|ca|com\.mx|com\.br|co\.uk|ie|de|fr|es|it|nl|com\.be|se|pl|com\.tr|in|co\.jp|com\.au|sg|ae|sa|eg)$/i;
        var bookAsin = /\/(?:dp|gp\/product)\/(\d{9}[\dX])(?=[\/?#]|$)/i;
        Array.prototype.forEach.call(document.querySelectorAll('a[href*="amazon."]'), function (link) {
            if (!amazonHost.test(link.hostname)) return;
            var match = link.pathname.match(bookAsin);
            if (match) link.href = 'https://www.amazon.' + amazonStore + '/dp/' + match[1].toUpperCase();
        });
    }

    var heroRotator = document.querySelector('.c-rotator');
    if (heroRotator) {
        var heroWords = [
            "mentors", "builders", "owners", "coaches", "shapers", "crafters",
            "thinkers", "doers", "shippers", "architects", "creators", "catalysts",
            "multipliers", "teachers", "communicators", "collaborators", "strategists",
            "educators", "storytellers", "designers", "partners", "pragmatists",
            "changemakers", "leaders"
        ];
        var heroIndex = -1;
        var heroInterval = setInterval(function () {
            heroIndex++;
            if (heroIndex >= heroWords.length) {
                clearInterval(heroInterval);
                return;
            }
            heroRotator.textContent = heroWords[heroIndex];
        }, 150);
    }
});
