/* ==========================================================
   한국민속촌 리디자인  script.js  (jQuery 1.12.4 + Swiper 8)
   목차
   0. 설정값
   1. 상단 공지 팝업
   2. header (메가메뉴 / 전체메뉴 / 색상 변경)
   3. 풀페이지 스크롤 (PC 1200px 이상)
   4. 이달의 공연 슬라이드
   5. 이달의 할인 슬라이드
   6. 추천코스 (탭 / 슬라이드 / 지도)
   ========================================================== */

/* ----------------------------------------------------------
   0. 설정값 (여기만 고치면 됩니다)
   ---------------------------------------------------------- */
// 카카오 지도 JavaScript 키는 index.html 맨 아래 <script src="...sdk.js?appkey=YOUR_KAKAO_KEY"> 의 YOUR_KAKAO_KEY 를 바꾸세요.
var MAP_LEVEL = 3;                        // 처음 보이는 배율 (숫자가 작을수록 확대)
var MAP_MIN_LEVEL = 1;                    // 가장 많이 확대되는 단계 (숫자가 작을수록 확대)
var MAP_MAX_LEVEL = 5;                    // 가장 많이 축소되는 단계
var MAP_CENTER = { lat: 37.2588, lng: 127.1186 };   // 지도 중심 좌표 (한국민속촌)
var MAP_SPAN = { lng: 0.0066, lat: 0.0030 };        // data-x / data-y (0~100%) 가 덮는 범위 (좌표 변환용, li 에 data-lat / data-lng 를 쓰면 무시됨)
var TABLET = 1199;                        // 태블릿 브레이크포인트
var MOBILE = 767;                         // 모바일 브레이크포인트

function isPC() { return window.innerWidth > TABLET; }
function isMobile() { return window.innerWidth <= MOBILE; }


// 새로고침 시 브라우저가 이전 스크롤 위치를 복원해서 풀페이지가 어긋나는 것을 방지
if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; }

$(function () {

    var $header = $('.header');

    /* ----------------------------------------------------------
       화면 비율 맞추기
       피그마 시안은 모바일 767px / 태블릿 1199px 기준으로 그려져 있어서,
       실제 화면이 그보다 좁으면 (예: 폰 390px) 시안 그대로의 비율로 전체를 줄여서 보여줍니다.
       → 글자 크기, 카드 크기, 줄바꿈이 시안과 똑같이 나옵니다.
       ---------------------------------------------------------- */
    var DESIGN_MOBILE = 767, DESIGN_TABLET = 1199;
    // 폰/태블릿(터치 기기)은 meta viewport 로 가로폭을 시안 크기로 고정 → 지도 같은 외부 기능이 안전함
    var isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    if (isTouch) {
        var sw = Math.min(screen.width, screen.height);
        var vw = sw <= MOBILE ? DESIGN_MOBILE : (sw <= TABLET ? DESIGN_TABLET : 0);
        if (vw) { $('meta[name="viewport"]').attr('content', 'width=' + vw + ', user-scalable=no'); }
    }
    window.__zoom = 1;
    function setScale() {
        var w = window.innerWidth, base = (w <= MOBILE) ? DESIGN_MOBILE : (w <= TABLET ? DESIGN_TABLET : 0);
        window.__zoom = base ? (w / base) : 1;
        $('.wrap').css('zoom', base ? (w / base) : '');   // 터치 기기는 위 meta viewport 로 이미 맞춰져서 배율이 1이 됩니다
    }
    setScale();
    window.scrollTo(0, 0);

    /* ----------------------------------------------------------
       1. 상단 공지 팝업
       ---------------------------------------------------------- */
    var today = new Date().toISOString().slice(0, 10);
    try {
        if (localStorage.getItem('hidePopup') === today) { $header.addClass('popup-off'); $('body').addClass('popup-off'); }
    } catch (e) { }

    $('.popup .btn-close').on('click', function () {
        if ($('#popupToday').is(':checked')) {
            try { localStorage.setItem('hidePopup', today); } catch (e) { }
        }
        $header.addClass('popup-off');
        $('body').addClass('popup-off');
    });


    /* ----------------------------------------------------------
       2. header
       ---------------------------------------------------------- */
    // PC : 메뉴(ul>li)에 마우스를 올리면 메가메뉴가 내려오고,
    //      .sub>li 를 포함한 li 영역 밖으로 마우스가 나가면 올라갑니다. (메가메뉴 흰 배경은 영역에 포함 X)
    var closeTm;
    $('.gnb > ul > li').on('mouseenter', function () {
        if (!isPC()) return;
        clearTimeout(closeTm);
        $header.addClass('open');
        setHeader();
    }).on('mouseleave', function () {
        closeTm = setTimeout(function () { $header.removeClass('open'); setHeader(); }, 350);   // li 사이를 이동할 때(간격이 멀어도) 메가메뉴가 올라가지 않도록 여유시간
    });

    // 현재 위치에 따라 헤더 색 (비주얼 위에서는 투명, 그 밖에는 흰색)
    var curSection = 0;
    function setHeader() {
        var white = false;
        if ($('body').hasClass('fullpage')) {
            white = curSection > 0;                       // 비주얼을 벗어나는 순간부터 흰색
        } else {
            white = $(window).scrollTop() > 0;            // 스크롤을 내린 순간부터 흰색
        }
        if ($('.menu-full').hasClass('show')) { white = true; }
        if ($header.hasClass('open')) { white = true; }
        $header.toggleClass('on', white);
    }
    // 태블릿/모바일 : 맨 위로 버튼 (부드럽게 스크롤)
    $('.btn-top').on('click', function () { $('html, body').stop().animate({ scrollTop: 0 }, 600); });
    $(window).on('scroll', function () {
        $('.btn-top').toggleClass('show', $(window).scrollTop() > 300);
        // 풀페이지(PC)에서는 실제 스크롤이 생기면 안 되므로 항상 0으로 고정
        if ($('body').hasClass('fullpage') && $(window).scrollTop() !== 0) { window.scrollTo(0, 0); }
        setHeader();
    });

    // 태블릿/모바일 : 햄버거 → 전체 흰 화면 메뉴
    $('.btn-menu').on('click', function () {
        var $menu = $('.menu-full');
        $menu.toggleClass('show');
        $(this).find('i').toggleClass('fa-bars fa-xmark');
        $('body').css('overflow', $menu.hasClass('show') ? 'hidden' : '');
        setHeader();
    });
    $('.menu-full > ul > li > a').on('click', function (e) {
        e.preventDefault();
        $(this).parent().toggleClass('open').siblings().removeClass('open');
    });


    /* ----------------------------------------------------------
       3. 풀페이지 스크롤 (PC)
       - .section 단위로 휠 / 키보드로 이동
       - 추천코스 섹션에서는 휠이 먼저 카드 슬라이드를 넘기고,
         마지막 카드까지 내려가면 푸터로 이동합니다.
       ---------------------------------------------------------- */
    var $container = $('.container');
    var $sections = $('.section');        // visual, perf, discount, course
    var total = $sections.length + 1;     // + footer
    var locked = false;

    function pageY(idx) {
        var maxY = Math.max(0, $container[0].scrollHeight - window.innerHeight);   // 푸터 끝까지만
        var y = (idx < $sections.length) ? $sections.eq(idx).position().top : maxY;
        return Math.min(y, maxY);
    }

    function goPage(idx) {
        if (idx < 0 || idx > total - 1 || locked) return;
        locked = true;
        curSection = idx;
        $container.css('transform', 'translateY(' + (-pageY(idx)) + 'px)');
        setHeader();
        setTimeout(function () { locked = false; }, 950);
    }

    // PC(풀페이지) ↔ 태블릿/모바일(일반 스크롤) 전환 + 창 크기 변경 대응
    var wasPC = null;
    function setMode() {
        var pc = isPC();

        // 일반 스크롤 → 풀페이지 : 지금 보던 섹션을 찾아서 이어서 보여줌
        if (pc && wasPC === false) {
            var st = $(window).scrollTop(), idx = 0;
            $sections.each(function (i) { if ($(this).offset().top <= st + window.innerHeight * 0.5) idx = i; });
            curSection = idx;
        }
        // 풀페이지 → 일반 스크롤 : 보던 섹션 위치로 스크롤
        var goTop = null;
        if (!pc && wasPC === true) { goTop = $sections.eq(Math.min(curSection, $sections.length - 1)).position().top; }

        $('html, body').toggleClass('fullpage', pc);
        locked = false;

        // 크기 바뀔 때는 애니메이션 없이 즉시 위치 맞춤 (충돌 방지)
        $container.addClass('noanim');
        if (pc) {
            window.scrollTo(0, 0);
            $container.css('transform', 'translateY(' + (-pageY(curSection)) + 'px)');
            // 전체 메뉴가 열려 있었다면 닫기
            if ($('.menu-full').hasClass('show')) { $('.btn-menu').trigger('click'); }
        } else {
            $container.css('transform', '');
            if (goTop !== null) { window.scrollTo(0, goTop); }
        }
        $container[0].offsetWidth;
        $container.removeClass('noanim');

        wasPC = pc;
        $header.removeClass('open');
        setHeader();
    }

    var wheelDelta = 0;
    document.addEventListener('wheel', function (e) {
        if (!$('body').hasClass('fullpage')) return;
        if ($(e.target).closest('#map').length) { e.preventDefault(); return; }   // 지도 위에서 휠 = 지도 확대·축소 (페이지는 안 넘어감)
        e.preventDefault();
        if (locked || Math.abs(e.deltaY) < 8) return;
        var dir = e.deltaY > 0 ? 1 : -1;
        move(dir);
    }, { passive: false });

    function move(dir) {
        // 추천코스에서는 카드부터 넘김
        if (curSection === 3 && window.courseCtrl) {
            if (dir > 0 && courseCtrl.cur < courseCtrl.len - 1) { courseCtrl.go(courseCtrl.cur + 1); lockShort(); return; }
            if (dir < 0 && courseCtrl.cur > 0) { courseCtrl.go(courseCtrl.cur - 1); lockShort(); return; }
        }
        goPage(curSection + dir);
    }
    function lockShort() { locked = true; setTimeout(function () { locked = false; }, 650); }

    $(document).on('keydown', function (e) {
        if (!$('body').hasClass('fullpage')) return;
        if (e.which === 40 || e.which === 34) { e.preventDefault(); if (!locked) move(1); }
        if (e.which === 38 || e.which === 33) { e.preventDefault(); if (!locked) move(-1); }
    });

    // 터치 (태블릿 가로 등 1200px 이상 터치 기기)
    var ty = null;
    $(document).on('touchstart', function (e) { ty = e.originalEvent.touches[0].clientY; });
    $(document).on('touchend', function (e) {
        if (ty === null || !$('body').hasClass('fullpage') || locked) return;
        var d = ty - e.originalEvent.changedTouches[0].clientY;
        if (Math.abs(d) > 60) { move(d > 0 ? 1 : -1); }
        ty = null;
    });

    // 헤더 로고 클릭 → 맨 위로
    $('.header .logo a').on('click', function (e) { e.preventDefault(); if (isPC()) { goPage(0); } else { $('html,body').animate({ scrollTop: 0 }, 400); } });


    /* ----------------------------------------------------------
       4. 이달의 공연 슬라이드
       - 사진은 왼쪽 사진과 교체되는 느낌으로 이동 (무한 반복)
       - 텍스트는 사진과 별개로 교체
       - 모바일(767px 이하)에서는 세로 카드 리스트로 보임 (JS 이동 없음)
       ---------------------------------------------------------- */
    var $perfList = $('.perf .slide-list');
    var $perfOrig = $perfList.find('.slide');
    // 오른쪽에서 사진이 갑자기 생기지 않도록, 사진을 복제해서 항상 5장 이상 이어 붙임 (화면 밖은 overflow:hidden)
    (function () {
        var n = $perfOrig.length, m = n * Math.ceil(5 / n);
        for (var k = n; k < m; k++) { $perfList.append($perfOrig.eq(k % n).clone().addClass('clone')); }
    })();
    var $perfSlides = $perfList.find('.slide');
    var perfLen = $perfSlides.length;
    var perfCur = 0;
    var PERF_SCALE = 0.86;      // 다음/다다음 사진 축소 비율

    function perfGaps() { return { g1: 48, g2: 24 }; }   // 활성↔다음 / 그 뒤 간격

    function perfPos(d, w, g) {
        // d : 활성 슬라이드 기준 순서 (0 = 활성)
        if (d === 0) return { x: 0, s: 1, z: 3 };
        return { x: w + g.g1 + (d - 1) * (w * PERF_SCALE + g.g2), s: PERF_SCALE, z: 2 };
    }

    // 애니메이션 없이 바로 배치
    function perfPlaceNow($s, tf, p) {
        $s.css({ transition: 'none', transform: tf, opacity: 1, zIndex: p.z });
        $s[0].offsetWidth;
        $s.css('transition', '');
    }

    function perfRender(dir, instant) {
        if (isMobile()) { $perfSlides.css({ transform: '', opacity: '', transition: '' }).removeData('d'); $('.perf .info').html($perfSlides.eq(perfCur).find('.txt').clone()); return; }
        var w = $perfSlides.eq(0).outerWidth(), g = perfGaps(), off = 'translate3d(' + (-w * 0.35) + 'px,0,0) scale(1)';

        $perfSlides.each(function (i) {
            var $s = $(this);
            var d = (i - perfCur + perfLen) % perfLen;
            var p = perfPos(d, w, g);
            var tf = 'translate3d(' + p.x + 'px,0,0) scale(' + p.s + ')';
            var prevD = $s.data('d');
            var hid = $s.data('hid');
            clearTimeout($s.data('tm'));

            if (instant || prevD === undefined || (hid && !(dir < 0 && d === 0))) {
                // 처음 / 크기 변경 / 빠르게 연속 클릭 : 중간 상태 없이 정해진 자리로 바로 이동
                $s.data('hid', false);
                perfPlaceNow($s, tf, p);
            } else if (dir > 0 && prevD === 0) {
                // 활성 사진 : 왼쪽으로 사라진 뒤 맨 뒤(화면 밖 오른쪽)로 이동
                $s.data('hid', true).css({ transform: off, opacity: 0, zIndex: 1 });
                $s.data('tm', setTimeout(function () { $s.data('hid', false); perfPlaceNow($s, tf, p); }, 720));
            } else if (dir < 0 && prevD === perfLen - 1) {
                // 맨 뒤 사진 : 왼쪽에서 활성 자리로 들어옴
                $s.data('hid', false);
                $s.css({ transition: 'none', transform: off, opacity: 0, zIndex: p.z });
                $s[0].offsetWidth;
                $s.css({ transition: '', transform: tf, opacity: 1 });
            } else {
                $s.data('hid', false);
                $s.css({ transform: tf, opacity: 1, zIndex: p.z });
            }
            $s.data('d', d);
        });
        // 텍스트 교체 (사진과 별개)
        $('.perf .info').html($perfSlides.eq(perfCur).find('.txt').clone());
    }

    function perfMove(dir) {
        perfCur = (perfCur + dir + perfLen) % perfLen;
        perfRender(dir);
    }
    $('.perf .arrows .next').on('click', function () { perfMove(1); });
    $('.perf .arrows .prev').on('click', function () { perfMove(-1); });

    // 포커스되지 않은(오른쪽) 사진을 클릭하면 그 사진이 활성 슬라이드가 됨
    $perfList.on('click', '.slide .pic', function (e) {
        e.preventDefault();
        if (isMobile() || window.__perfDragged) return;
        var i = $perfSlides.index($(this).closest('.slide'));
        if (i < 0 || i === perfCur) return;
        perfCur = i;
        perfRender(1);
    });

    // 키보드(Tab)로 오른쪽 사진에 포커스가 가면 그 사진이 활성 슬라이드가 됨 + 포커스로 인한 가로 스크롤 방지
    $perfList.on('focusin', '.slide .pic', function () {
        if (isMobile()) return;
        var i = $perfSlides.index($(this).closest('.slide'));
        if (i >= 0 && i !== perfCur) { perfCur = i; perfRender(1); }
    });
    document.addEventListener('scroll', function (e) {
        var t = e.target;
        if (t !== document && t.scrollLeft && t.closest && t.closest('.perf')) { t.scrollLeft = 0; }
    }, true);

    // 드래그
    (function () {
        var sx = null, moved = false;
        var $track = $('.perf .track');
        function start(x) { sx = x; moved = false; }
        function end(x) {
            if (sx === null) return;
            var d = sx - x;
            if (Math.abs(d) > 50) { perfMove(d > 0 ? 1 : -1); window.__perfDragged = true; setTimeout(function () { window.__perfDragged = false; }, 150); }
            sx = null;
        }
        $track.on('mousedown', function (e) { e.preventDefault(); start(e.pageX); });
        $(document).on('mouseup', function (e) { end(e.pageX); });
        $track.on('touchstart', function (e) { start(e.originalEvent.touches[0].pageX); });
        $track.on('touchend', function (e) { end(e.originalEvent.changedTouches[0].pageX); });
        $track.on('dragstart', function (e) { e.preventDefault(); });
    })();


    /* ----------------------------------------------------------
       5. 이달의 할인 슬라이드
       - 드래그 / 우측 하단 화살표 / 자동재생(일시정지 버튼)
       - 한 화면에 보이는 카드 수 : PC 4개 / 태블릿 3개 / 모바일 2개
       ---------------------------------------------------------- */
    var visualSwiper = new Swiper('.visual-slide', {
        loop: true,
        effect: 'fade',
        fadeEffect: { crossFade: true },
        speed: 800,
        autoplay: { delay: 5000, disableOnInteraction: false },
        pagination: { el: '.visual-pg', clickable: true }
    });

    var discountSwiper = new Swiper('.discount-slide', {
        slidesPerView: 2,
        spaceBetween: 12,
        speed: 600,
        grabCursor: true,
        autoplay: { delay: 4000, disableOnInteraction: false },
        pagination: { el: '.discount .progress', type: 'progressbar' },
        navigation: { nextEl: '.discount .btns .next', prevEl: '.discount .btns .prev' },
        breakpoints: {
            768: { slidesPerView: 3, spaceBetween: 16 },
            1200: { slidesPerView: 4, spaceBetween: 24 }
        }
    });

    $('.discount .pause').on('click', function () {
        var $i = $(this).find('i');
        if (discountSwiper.autoplay.running) {
            discountSwiper.autoplay.stop();
            $i.removeClass('fa-pause').addClass('fa-play');
        } else {
            discountSwiper.autoplay.start();
            $i.removeClass('fa-play').addClass('fa-pause');
        }
    });


    /* ----------------------------------------------------------
       6. 추천코스
       - 탭 클릭 → .course-data 의 해당 ul 로 카드/마커 교체
       - PC : 왼쪽 세로 슬라이드 / 태블릿·모바일 : 하단 가로 카드 슬라이드
       - 숫자(마커) 클릭 또는 카드 클릭 → 해당 카드로 이동
       - 지도는 + / - 버튼, 휠, 핀치로 확대/축소 가능
       ---------------------------------------------------------- */
    var courseSwiper = null;
    var courseTab = 0;
    var courseItems = [];       // 현재 탭 데이터
    var courseMode = '';        // 'v' | 'h'
    var map = null, kMarkers = [], kLine = null;
    var courseCur = 0;

    window.courseCtrl = {
        cur: 0, len: 0,
        go: function (i) { goCourse(i); }
    };

    function loadCourse(tab) {
        courseTab = tab;
        courseItems = [];
        // 지도에서 왼쪽 → 오른쪽 순서로 01, 02 ... 번호가 붙도록 x 좌표 순으로 정렬
        var $lis = $('.course-data ul[data-tab="' + tab + '"] > li').toArray().sort(function (a, b) { return $(a).data('x') - $(b).data('x'); });
        $.each($lis, function (i) {
            var $li = $(this);
            courseItems.push({
                num: (i < 9 ? '0' : '') + (i + 1),
                name: $li.find('h4').text(),
                desc: $li.find('p').text(),
                img: $li.find('img').attr('src'),
                x: $li.data('x'),
                y: $li.data('y')
            });
            var c = courseItems[courseItems.length - 1];
            // 네이버 지도 좌표 : li 에 data-lat / data-lng 가 있으면 그 값, 없으면 data-x / data-y 로 계산
            c.lat = $li.data('lat') ? parseFloat($li.data('lat')) : MAP_CENTER.lat - (c.y - 50) / 100 * MAP_SPAN.lat;
            c.lng = $li.data('lng') ? parseFloat($li.data('lng')) : MAP_CENTER.lng + (c.x - 50) / 100 * MAP_SPAN.lng;
        });
        courseCtrl.len = courseItems.length;
        buildCourseSlides();
        buildMarkers();
        goCourse(0, true);
    }

    function buildCourseSlides() {
        var html = '';
        $.each(courseItems, function (i, c) {
            html += '<div class="swiper-slide"><a href="#" class="card" data-i="' + i + '">' +
                '<div class="txt-box"><div class="head"><strong class="num">' + c.num + '</strong><strong class="name">' + c.name + '</strong><i class="fa-solid fa-chevron-right"></i></div>' +
                '<p class="desc">' + c.desc + '</p></div>' +
                '<div class="pic"><img src="' + c.img + '" alt=""></div>' +
                '</a></div>';
        });

        if (courseSwiper) { courseSwiper.destroy(true, true); courseSwiper = null; }
        $('.course-slide .swiper-wrapper').html(html);

        courseMode = isPC() ? 'v' : 'h';
        var opt = {
            slidesPerView: 'auto',
            speed: 600,
            grabCursor: true,
            watchOverflow: false
        };
        if (courseMode === 'v') {
            opt.direction = 'vertical';
            opt.spaceBetween = 60;
        } else {
            opt.direction = 'horizontal';
            opt.spaceBetween = 20;
            opt.slidesOffsetBefore = 20;
            opt.slidesOffsetAfter = Math.max(20, ($('.course-slide').width() - 650) / 2);   // 마지막 카드도 가운데로 올 수 있게
            opt.touchRatio = Math.max(1, 1 / (window.__zoom || 1));
        }
        courseSwiper = new Swiper('.course-slide', opt);

        // 카드 클릭 → 이동 (잘린 카드 클릭해도 이동)
        $('.course-slide .card').on('click', function (e) { e.preventDefault(); goCourse($(this).data('i')); });
        // 사용자가 직접 드래그해서 넘겼을 때 선택 카드도 같이 변경
        // (PC 세로 슬라이드만) 직접 넘겼을 때 선택 카드 변경 / 태블릿·모바일은 드래그해도 지도·선택이 바뀌지 않고 카드를 클릭했을 때만 변경
        if (courseMode === 'v') {
            courseSwiper.on('slideChange', function () {
                if (!courseSwiper.__prog) { setCourseOn(courseSwiper.activeIndex); }
            });
        } else {
            // 태블릿/모바일 : 드래그를 놓으면 클릭했을 때와 똑같이 → 그 카드가 가운데로 오고 + 선택되고 + 지도도 이동
            var startT = 0;
            courseSwiper.on('touchStart', function () { startT = courseSwiper.translate; });
            courseSwiper.on('touchEnd', function () {
                var diff = courseSwiper.translate - startT;                 // 왼쪽으로 밀면 음수
                if (Math.abs(diff) < 30) return;                            // 클릭(거의 안 움직임)은 카드 click 이벤트가 처리
                var step = Math.max(1, Math.round(Math.abs(diff) / 670));   // 카드 1장 폭(650 + 간격 20) 기준
                var to = courseCur + (diff < 0 ? step : -step);
                setTimeout(function () { goCourse(to); }, (courseSwiper.params.speed || 300) + 100);   // 스와이퍼 자체 정렬이 끝난 뒤 가운데로 맞춤
            });
        }
    }

    function goCourse(i, instant) {
        i = Math.max(0, Math.min(courseItems.length - 1, i));
        setCourseOn(i);
        if (courseSwiper) {
            courseSwiper.__prog = true;
            if (courseMode === 'h' && i > 0) {
                // 첫 카드를 제외하고는 선택한 카드를 가로 중앙에 위치
                var el = courseSwiper.slides[i], box = courseSwiper.el;
                var z = (el.getBoundingClientRect().width / el.offsetWidth) || 1;
                var d = ((box.getBoundingClientRect().left + box.getBoundingClientRect().width / 2) - (el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2)) / z;
                courseSwiper.translateTo(courseSwiper.translate + d, instant ? 0 : 600, true, false);
            } else {
                courseSwiper.slideTo(i, instant ? 0 : 600);
            }
            setTimeout(function () { if (courseSwiper) courseSwiper.__prog = false; }, 700);
        }
        panMap(i, instant);
    }

    function setCourseOn(i) {
        courseCur = i;
        courseCtrl.cur = i;
        $('.course-slide .card').removeClass('on').eq(i).addClass('on');
        $('.mk').removeClass('on');
        $('.mk[data-i="' + i + '"]').addClass('on');
        $.each(kMarkers, function (k, ov) {                 // 선택된 마커는 이름, 나머지는 숫자
            $(ov.getContent()).toggleClass('on', k === i).find('span').text(k === i ? courseItems[k].name : courseItems[k].num);
            ov.setZIndex(k === i ? 10 : 1);
        });
    }

    // 위/아래 화살표 (PC 우측 상단)
    $('.course-head .arrows .next').on('click', function () { goCourse(courseCur + 1); });
    $('.course-head .arrows .prev').on('click', function () { goCourse(courseCur - 1); });

    // 탭
    $('.course .tab button').on('click', function () {
        var t = parseInt($(this).data('tab'), 10);
        $('.course .tab li').removeClass('on');
        $('.course .tab button[data-tab="' + t + '"]').parent().addClass('on');   // 헤더 탭 / 지도 위 탭 같이 변경
        loadCourse(t);
    });


    /* ----- 지도 (카카오 지도) ----- */
    function markerHTML(i) {
        var on = (i === courseCur);
        return '<div class="mk' + (on ? ' on' : '') + '" data-i="' + i + '"><span>' + (on ? courseItems[i].name : courseItems[i].num) + '</span></div>';
    }

    // 번호 마커 + 번호 순서대로 대시선(점선) 연결
    function buildMarkers() {
        if (!map) return;
        $.each(kMarkers, function (i, ov) { ov.setMap(null); });
        if (kLine) kLine.setMap(null);
        kMarkers = [];
        var path = [];
        $.each(courseItems, function (i, c) {
            var pos = new kakao.maps.LatLng(c.lat, c.lng);
            path.push(pos);
            var el = $(markerHTML(i)).on('click', function () { goCourse(i); })[0];
            var ov = new kakao.maps.CustomOverlay({ position: pos, content: el, xAnchor: 0.5, yAnchor: 0.5, zIndex: 1, clickable: true });
            ov.setMap(map);
            kMarkers.push(ov);
        });
        kLine = new kakao.maps.Polyline({ map: map, path: path, strokeWeight: 3, strokeColor: '#1B5C4D', strokeOpacity: 1, strokeStyle: 'dash' });
    }

    // 선택한 카드의 위치로 지도 이동
    function panMap(i, instant) {
        if (!map) return;
        var c = courseItems[i];
        if (!c) return;
        var pos = new kakao.maps.LatLng(c.lat, c.lng);
        if (!isPC()) {
            // 태블릿/모바일 : 하단 카드에 가려지지 않게 마커를 지도 위쪽에 위치시킴
            var proj = map.getProjection(), pt = proj.containerPointFromCoords(pos);
            pos = proj.coordsFromContainerPoint(new kakao.maps.Point(pt.x, pt.y + ($('.course-body > .inner').outerHeight() || 0) / 2));
        }
        if (instant) { map.setCenter(pos); } else { map.panTo(pos); }
    }

    function initKakaoMap() {
        var c = courseItems[0] || { lat: MAP_CENTER.lat, lng: MAP_CENTER.lng };
        map = new kakao.maps.Map(document.getElementById('map'), {
            center: new kakao.maps.LatLng(c.lat, c.lng),
            level: MAP_LEVEL,
            disableDoubleClickZoom: true
        });
        map.setZoomable(true);                                      // 휠 / 핀치 확대·축소 가능
        try { map.setMinLevel(MAP_MIN_LEVEL); map.setMaxLevel(MAP_MAX_LEVEL); } catch (e) { }   // 확대·축소 범위
        // 좌표를 찾을 때 : 지도를 클릭하면 F12 콘솔에 li 에 붙일 좌표가 나옵니다
        // 현재 탭의 카드 순서대로(1번 → 6번) 지도를 클릭하면, 6개가 모이면 li 에 붙일 좌표가 한 번에 정리돼 나옵니다
        var picked = [], pickedTab = -1;
        kakao.maps.event.addListener(map, 'click', function (e) {
            if (pickedTab !== courseTab) { picked = []; pickedTab = courseTab; }
            var lat = e.latLng.getLat().toFixed(6), lng = e.latLng.getLng().toFixed(6);
            var i = picked.length;
            if (i >= courseItems.length) { picked = []; i = 0; }
            picked.push('data-lat="' + lat + '" data-lng="' + lng + '"');
            console.log((i + 1) + '번 ' + courseItems[i].name + ' → data-lat="' + lat + '" data-lng="' + lng + '"');
            if (picked.length === courseItems.length) {
                console.log('--- 탭 ' + courseTab + ' 전체 (순서대로 각 li 에 붙여넣기) ---\n' + picked.join('\n'));
            }
        });
        $('.map-wrap').addClass('ready');
        buildMarkers();
        goCourse(courseCur, true);
    }

    // 지도 불러오기
    loadCourse(0);
    if (window.kakao && kakao.maps && kakao.maps.load) { kakao.maps.load(initKakaoMap); }


    /* ----------------------------------------------------------
       resize
       ---------------------------------------------------------- */
    var rt;
    $(window).on('resize orientationchange', function () {
        clearTimeout(rt);
        setScale();
        rt = setTimeout(function () {
            var pcChanged = (wasPC !== isPC());
            setMode();
            perfRender(0, true);
            if (map) { map.relayout(); panMap(courseCur, true); }
            // PC ↔ 태블릿 전환 시 추천코스 슬라이드 방향 다시 만들기
            if (pcChanged) { var cur = courseCur; buildCourseSlides(); buildMarkers(); goCourse(cur, true); }
            else if (courseSwiper) { courseSwiper.update(); }

            discountSwiper.update();
        }, 120);
    });

    // 이미지/폰트까지 다 불러온 뒤 위치 한 번 더 맞추기
    $(window).on('load', function () { window.scrollTo(0, 0); setMode(); perfRender(0, true); });

    /* init */
    perfRender(0, true);
    setMode();
    setHeader();
});
