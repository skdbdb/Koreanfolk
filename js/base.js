/* ==========================================================
   한국민속촌 리디자인  common.js  (모든 페이지 공통 : jQuery 1.12.4 필요)
   - 화면 비율 맞추기 / 상단 공지 팝업 / 메가메뉴 / 전체메뉴(햄버거)
   - 메인페이지, 서브페이지 모두 이 파일을 먼저 불러오세요.
   - 헤더 색 변경(투명/흰색) 같은 메인페이지 전용 동작은 main.js 에 있습니다.
   ========================================================== */
var TABLET = 1199;                        // 태블릿 브레이크포인트
var MOBILE = 767;                         // 모바일 브레이크포인트

function isPC() { return window.innerWidth > TABLET; }
function isMobile() { return window.innerWidth <= MOBILE; }

// 메인페이지(main.js)가 window.setHeader 를 만들어 두면 헤더 색을 다시 계산함 (서브페이지에는 없으므로 아무 일도 안 함)
function refreshHeader() { if (window.setHeader) { window.setHeader(); } }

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
    window.setScale = setScale;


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
       header : 메가메뉴 / 전체메뉴
       ---------------------------------------------------------- */
    // PC : 메뉴(ul>li)에 마우스를 올리면 메가메뉴가 내려오고,
    //      .sub>li 를 포함한 li 영역 밖으로 마우스가 나가면 올라갑니다. (메가메뉴 흰 배경은 영역에 포함 X)
    var closeTm;
    $('.gnb > ul > li').on('mouseenter', function () {
        if (!isPC()) return;
        clearTimeout(closeTm);
        $header.addClass('open');
        refreshHeader();
    }).on('mouseleave', function () {
        closeTm = setTimeout(function () { $header.removeClass('open'); refreshHeader(); }, 350);   // li 사이를 이동할 때(간격이 멀어도) 메가메뉴가 올라가지 않도록 여유시간
    });

    // 태블릿/모바일 : 햄버거 → 전체 흰 화면 메뉴
    $('.btn-menu').on('click', function () {
        var $menu = $('.menu-full');
        $menu.toggleClass('show');
        $(this).find('i').toggleClass('fa-bars fa-xmark');
        $('body').css('overflow', $menu.hasClass('show') ? 'hidden' : '');
        refreshHeader();
    });
    $('.menu-full > ul > li > a').on('click', function (e) {
        e.preventDefault();
        $(this).parent().toggleClass('open').siblings().removeClass('open');
    });

    // 창 크기가 바뀌면 비율 다시 맞추고, PC 로 넓어지면 전체메뉴 닫기
    $(window).on('resize orientationchange', function () {
        setScale();
        $header.removeClass('open');
        if (isPC() && $('.menu-full').hasClass('show')) { $('.btn-menu').trigger('click'); }
    });


});
