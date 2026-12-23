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

    // The post sidebar sticks below the navbar on wide screens. When it is
    // taller than the window, it sticks by its bottom edge instead, so the
    // last book and the books link can still be reached.
    var postAside = document.querySelector('.post-aside');
    if (postAside) {
        var placeAside = function () {
            var room = window.innerHeight - postAside.offsetHeight - 20;
            postAside.style.top = Math.min(90, room) + 'px';
        };
        placeAside();
        window.addEventListener('resize', placeAside);
        window.addEventListener('load', placeAside);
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

    // Send book links to the reader's own Amazon store. A printed book's
    // ASIN is its ISBN-10, which is the same in every Amazon store, so only
    // the domain changes. The store comes from the browser's time zone, and
    // nothing is looked up or sent anywhere. Links to other products, such as
    // Kindle editions, stay as written, because their ids can differ by store,
    // unless the link has data-amazon-local: our own KDP books keep one ASIN
    // in every store. data-amazon-local="kindle" moves only to stores with a
    // Kindle Store. Elsewhere, such as Ireland, readers buy Kindle books on
    // amazon.com, so those links stay as written.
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
        var anyAsin = /\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?=[\/?#]|$)/i;
        // The stores KDP lists for a Kindle edition, December 2026.
        var kindleStores = ['com', 'co.uk', 'de', 'fr', 'es', 'it', 'nl', 'co.jp', 'com.br', 'ca',
                            'com.mx', 'com.au', 'in'];
        Array.prototype.forEach.call(document.querySelectorAll('a[href*="amazon."]'), function (link) {
            if (!amazonHost.test(link.hostname)) return;
            var local = link.getAttribute('data-amazon-local');
            if (local === 'kindle' && kindleStores.indexOf(amazonStore.toLowerCase()) === -1) return;
            var match = link.pathname.match(local !== null ? anyAsin : bookAsin);
            if (match) link.href = 'https://www.amazon.' + amazonStore + '/dp/' + match[1].toUpperCase();
        });
    }

    // Hero destination-word rotator — strobes and freezes on "leaders".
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
