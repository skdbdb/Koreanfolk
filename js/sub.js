$(function () {
    /* ----------------------------------------------------------
       1. header 색 변경
       (메가메뉴 / 전체메뉴 / 팝업은 common.js)
       ---------------------------------------------------------- */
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
    window.setHeader = setHeader;      // common.js 의 메가메뉴/전체메뉴가 헤더 색을 다시 계산할 때 사용
    $(window).on('scroll', function () {
        if ($('body').hasClass('fullpage') && $(window).scrollTop() !== 0) { window.scrollTo(0, 0); }
        setHeader();
    });
});

/* ==========================================================
   - 페이지마다 필요한 기능이 다르므로, 기능마다 "그 요소가 있을 때만" 실행합니다.
   목차
   1. 운영시간 : 오늘의 운영시간 (날짜 / 운영중 / 진행바)
   2. 운영시간 : 운영 캘린더
   ========================================================== */

/* ----------------------------------------------------------
   운영시간 설정값
   ---------------------------------------------------------- */
var TIMES_OPEN = '10:00';            // 오픈
var TIMES_CLOSE = '19:00';           // 일반 마감
var TIMES_NIGHT_CLOSE = '20:00';     // 야간개장일 마감
var TIMES_NIGHT_DAYS = [5, 6, 0];    // 야간개장 요일 (0=일 1=월 ... 5=금 6=토)
var TIMES_DAYS = ['일', '월', '화', '수', '목', '금', '토'];

function timesPad(n) { return (n < 10 ? '0' : '') + n; }
function timesMin(hhmm) { var t = hhmm.split(':'); return parseInt(t[0], 10) * 60 + parseInt(t[1], 10); }   // '19:00' → 분
function timesIsNight(date) { return $.inArray(date.getDay(), TIMES_NIGHT_DAYS) > -1; }

$(function () {

    /* ----------------------------------------------------------
       1. 오늘의 운영시간
       - 오늘 날짜 / 운영시간(야간개장일은 20시) / 운영중·운영 종료 / 진행바 / 남은 시간
       ---------------------------------------------------------- */
    var $now = $('.times_now');
    if ($now.length) {

        var renderNow = function () {
            var d = new Date();
            var close = timesIsNight(d) ? TIMES_NIGHT_CLOSE : TIMES_CLOSE;
            var openM = timesMin(TIMES_OPEN), closeM = timesMin(close);
            var nowM = d.getHours() * 60 + d.getMinutes();

            var status = nowM < openM ? 'before' : (nowM < closeM ? 'on' : 'off');
            var pct = Math.max(0, Math.min(100, (nowM - openM) / (closeM - openM) * 100));
            var left = (status === 'before' ? openM : closeM) - nowM;      // 남은 분
            var leftTxt = Math.floor(left / 60) + '시간 ' + timesPad(left % 60) + '분';

            $now.find('.times_date_txt').text(d.getFullYear() + '.' + timesPad(d.getMonth() + 1) + '.' + timesPad(d.getDate()) + ' (' + TIMES_DAYS[d.getDay()] + ')');
            $now.find('.times_now_time').text(TIMES_OPEN + ' - ' + close);
            $now.find('.times_close_txt').text(close + ' 마감');
            $now.find('.times_badge').toggleClass('is_off', status !== 'on');
            $now.find('.times_badge_txt').text(status === 'on' ? '운영중' : (status === 'before' ? '오픈 전' : '운영 종료'));
            $now.find('.times_left').text(status === 'off' ? '오늘 운영이 종료되었어요' : (status === 'before' ? '오픈까지 ' : '마감까지 ') + leftTxt);
            $now.find('.times_bar_fill').css('width', pct + '%');
            $now.find('.times_bar_thumb').css('left', pct + '%');
        };

        renderNow();
        setInterval(renderNow, 30000);      // 30초마다 갱신
    }


    /* ----------------------------------------------------------
       2. 운영 캘린더
       - 해당 월의 날짜를 만들고, 요일에 따라 야간개장일(초록) / 일반 개장일(주황) 점 표시
       - 이전달 / 다음달 버튼으로 이동
       ---------------------------------------------------------- */
    var $cal = $('.times_cal');
    if ($cal.length) {

        var today = new Date();
        var calY = today.getFullYear(), calM = today.getMonth();      // calM : 0 ~ 11

        var renderCal = function () {
            var first = new Date(calY, calM, 1);
            var lastDate = new Date(calY, calM + 1, 0).getDate();     // 이번 달 마지막 날
            var prevLast = new Date(calY, calM, 0).getDate();         // 지난달 마지막 날
            var lead = first.getDay();                                // 1일 앞에 채울 칸 수
            var cells = Math.ceil((lead + lastDate) / 7) * 7;
            var html = '';

            for (var i = 0; i < cells; i++) {
                var day = i - lead + 1, cls = [], txt;

                if (day < 1) { txt = prevLast + day; cls.push('is_other'); }
                else if (day > lastDate) { txt = day - lastDate; cls.push('is_other'); }
                else { txt = day; }

                var col = i % 7;
                if (col === 0) cls.push('is_sun');
                if (col === 6) cls.push('is_sat');

                if (day >= 1 && day <= lastDate) {
                    var dt = new Date(calY, calM, day);
                    cls.push(timesIsNight(dt) ? 'is_night' : 'is_normal');
                    if (dt.getFullYear() === today.getFullYear() && dt.getMonth() === today.getMonth() && dt.getDate() === today.getDate()) { cls.push('is_today'); }
                }
                html += '<li class="times_day ' + cls.join(' ') + '"><span class="times_num">' + txt + '</span><i class="times_dot"></i></li>';
            }

            $cal.find('.times_cal_days').html(html);
            $cal.find('.times_cal_title').text(calY + '년 ' + (calM + 1) + '월');
        };

        $cal.find('.times_cal_prev').on('click', function () { calM--; if (calM < 0) { calM = 11; calY--; } renderCal(); });
        $cal.find('.times_cal_next').on('click', function () { calM++; if (calM > 11) { calM = 0; calY++; } renderCal(); });

        renderCal();
    }
});
