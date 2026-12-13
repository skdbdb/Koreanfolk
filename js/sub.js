/* ==========================================================
   한국민속촌 리디자인  sub.js  (서브페이지 전용 : jQuery 1.12.4 필요)
   - common.js 다음에 불러오세요.  (index.html 에서는 불러오지 마세요)
   - 페이지마다 필요한 기능이 다르므로, 기능마다 "그 요소가 있을 때만" 실행합니다.
   목차
   1. 운영시간 : 오늘의 운영시간 (날짜 / 운영중 / 남은 시간 / 하루 타임라인 바)
   2. 운영시간 : 운영 캘린더
   3. 이용권 안내 : 요금표 → 계산기 (날짜 선택 / 이용권 / 인원·할인 팝업)
   ========================================================== */

/* ----------------------------------------------------------
   운영시간 설정값 (여기만 고치면 됩니다)
   ---------------------------------------------------------- */
var TIMES_OPEN = '10:00';            // 오픈
var TIMES_CLOSE = '19:00';           // 일반 마감
var TIMES_NIGHT_CLOSE = '20:00';     // 야간개장일 마감
var TIMES_NIGHT_DAYS = [5, 6, 0];    // 야간개장 요일 (0=일 1=월 ... 5=금 6=토)
var TIMES_DAYS = ['일', '월', '화', '수', '목', '금', '토'];

// 한국 시간(KST) 기준 현재 시각 : 방문자 컴퓨터의 시간대와 상관없이 항상 한국 시간으로 계산
function timesKST() {
    var n = new Date();
    return new Date(n.getTime() + n.getTimezoneOffset() * 60000 + 9 * 3600000);   // getHours() 등이 한국 시각을 돌려줌
}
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
            var d = timesKST();
            var night = timesIsNight(d);
            var close = night ? TIMES_NIGHT_CLOSE : TIMES_CLOSE;
            var openS = timesMin(TIMES_OPEN) * 60, closeS = timesMin(close) * 60;                  // 초 단위
            var nowS = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();

            var status = nowS < openS ? 'before' : (nowS < closeS ? 'on' : 'off');
            var pct = Math.max(0, Math.min(100, (nowS - openS) / (closeS - openS) * 100));
            var left = status === 'off' ? 0 : (status === 'before' ? openS : closeS) - nowS;       // 남은 초

            $now.removeClass('is_on is_before is_off').addClass('is_' + (status === 'on' ? 'on' : status));
            $now.find('.times_date_txt').text(d.getFullYear() + '.' + timesPad(d.getMonth() + 1) + '.' + timesPad(d.getDate()) + ' (' + TIMES_DAYS[d.getDay()] + ')');
            $now.find('.times_badge_txt').text(status === 'on' ? '운영중' : (status === 'before' ? '오픈 전' : '운영 종료'));
            $now.find('.times_count_label').text(status === 'on' ? '마감까지' : (status === 'before' ? '오픈까지' : '운영 종료'));
            $now.find('.times_now_time').text(TIMES_OPEN + ' - ' + close);
            $now.find('.times_h').text(timesPad(Math.floor(left / 3600)));
            $now.find('.times_m').text(timesPad(Math.floor(left % 3600 / 60)));
            $now.find('.times_s').text(timesPad(left % 60));
            $now.find('.times_close_txt').text(close + ' 마감');
            $now.find('.times_bar_fill').css('width', pct + '%');
            $now.find('.times_bar_thumb').css('left', pct + '%');
        };

        renderNow();
        setInterval(renderNow, 1000);       // 1초마다 갱신
    }


    /* ----------------------------------------------------------
       2. 운영 캘린더
       - 해당 월의 날짜를 만들고, 요일에 따라 야간개장일(초록) / 일반 개장일(주황) 점 표시
       - 이전달 / 다음달 버튼으로 이동
       ---------------------------------------------------------- */
    var $cal = $('.times_cal');
    if ($cal.length) {

        var today = timesKST();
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


/* ==========================================================
   이용권 안내 (ticket_) 전용 JS
   ----------------------------------------------------------
   ★ 이 파일 내용 "전부"를 sub.js 맨 아래에 그대로 붙여넣으세요. (한 덩어리 / 다른 코드에 의존하지 않음)
   ★ 이용권 안내 페이지(.ticket_main)가 있을 때만 동작하고, 다른 서브페이지에서는 아무 일도 하지 않습니다.
   ★ 예전에 붙여넣은 "ticket" 관련 코드(1번 / 2번 덩어리)는 모두 지우고 이것만 두세요.
   ========================================================== */
$(function () {

    /* ----------------------------------------------------------
       이용권 안내 설정값 (여기만 고치면 됩니다)
       ---------------------------------------------------------- */
    var TICKET_MAX_PEOPLE = 30;                         // 대인 / 소인 각각 최대 인원
    var TICKET_BOOK_DAYS = 90;                          // 오늘부터 며칠 뒤까지 날짜를 고를 수 있는지
    var TICKET_PERSON = { adult: '대인', child: '소인' };

    /* 할인 목록 (할인을 추가 / 삭제 / 수정하려면 이 목록만 고치면 됩니다)
       id     : 겹치지 않는 영어 이름
       type   : 'percent' = % 할인 / 'amount' = 원 할인
       value  : 할인 값 (30 = 30% , 5000 = 5,000원)
       max    : 한 번에 적용할 수 있는 최대 인원 (0 = 제한 없음)
       person : 쓸 수 있는 대상  ('adult' 대인 / 'child' 소인)
       ticket : 쓸 수 있는 이용권 ('day' 종일 / 'night' 야간 / 'group' 단체)
       ※ 한 사람에게는 할인 1개만 적용됩니다. 값은 시안용 예시입니다. */
    var TICKET_DISCOUNTS = [
        { id: 'student', name: '수험생', type: 'percent', value: 30, max: 1, person: ['adult'], ticket: ['day'] },
        { id: 'birthday', name: '생일', type: 'amount', value: 5000, max: 4, person: ['adult', 'child'], ticket: ['day', 'night'] },
        { id: 'transit', name: '대중교통', type: 'percent', value: 10, max: 0, person: ['adult', 'child'], ticket: ['day', 'night'] },
        { id: 'hanbok', name: '한복', type: 'percent', value: 20, max: 0, person: ['adult', 'child'], ticket: ['day', 'night'] }
    ];

    var TICKET_DAYS = ['일', '월', '화', '수', '목', '금', '토'];
    function ticketPad(n) { return (n < 10 ? '0' : '') + n; }
    function ticketKST() {                                                                                 // 한국 시간 기준 지금 (방문자 컴퓨터 시간대와 상관없이)
        var n = new Date();
        return new Date(n.getTime() + n.getTimezoneOffset() * 60000 + 9 * 3600000);
    }
    function ticketWon(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }             // 39000 → '39,000원'
    function ticketNum(txt) { return parseInt(String(txt).replace(/[^0-9]/g, ''), 10) || 0; }              // '39,000원' → 39000
    function ticketCut(d, price) {                                                                         // 한 명에게 깎아주는 금액 (% 는 100원 단위 반올림)
        var v = d.type === 'percent' ? Math.round(price * d.value / 100 / 100) * 100 : d.value;
        return Math.min(v, price);
    }
    function ticketDateTxt(d) { return d.getFullYear() + '.' + ticketPad(d.getMonth() + 1) + '.' + ticketPad(d.getDate()) + ' (' + TICKET_DAYS[d.getDay()] + ')'; }
    function ticketLine(k, v, isDc) { return '<li' + (isDc ? ' class="is_dc"' : '') + '><span class="ticket_sum_k">' + k + '</span><i class="ticket_sum_dots"></i><span class="ticket_sum_v">' + v + '</span></li>'; }

    /* ----------------------------------------------------------
       3. 이용권 안내 (요금표 → 계산기 / 날짜 · 인원 · 할인 팝업)
       - 가격은 요금표(.ticket_table)에 적힌 숫자를 그대로 읽어서 씁니다.
       - 할인 규칙은 맨 위 TICKET_DISCOUNTS 에서 고칩니다.
       ---------------------------------------------------------- */
    var $ticket = $('.ticket_main');
    var $tCalc = $ticket.find('.ticket_calc');
    var $tFee = $ticket.find('.ticket_table');
    if ($ticket.length && $tCalc.length && $tFee.length) {

        /* ----- 가격표 읽기 : { day: {adult, child}, night: {...}, group: {...} } ----- */
        var tPrice = {};
        $tFee.find('tbody tr').each(function () {
            var key = $(this).data('ticket'), $td = $(this).find('td');
            if (key && $td.length > 1) { tPrice[key] = { adult: ticketNum($td.eq(0).text()), child: ticketNum($td.eq(1).text()) }; }
        });
        var priceOf = function (ticket, type) { return tPrice[ticket] ? tPrice[ticket][type] : 0; };

        /* ----- 화면 요소 ----- */
        var $pills = $tCalc.find('.ticket_pill');
        var $persons = $tCalc.find('.ticket_person');
        var $dateTxt = $tCalc.find('.ticket_date_txt');
        var $msg = $tCalc.find('.ticket_msg');
        var $sumTotal = $tCalc.find('.ticket_sum_total');
        var $sumList = $tCalc.find('.ticket_sum_list');
        var $sumBtn = $tCalc.find('.ticket_sum_btn');

        var $dim = $ticket.find('.ticket_dim');
        var $popDate = $('#ticketPopDate');
        var $popPeople = $('#ticketPopPeople');

        /* 이용권 이름 (버튼 글자 / data-short) */
        var tName = {}, tShort = {};
        $pills.each(function () {
            var k = $(this).data('ticket');
            tName[k] = $.trim($(this).text());
            tShort[k] = $(this).data('short') || tName[k];
        });

        /* ----- 상태 ----- */
        var kst = ticketKST();
        var tToday = new Date(kst.getFullYear(), kst.getMonth(), kst.getDate());
        var tLast = new Date(tToday.getFullYear(), tToday.getMonth(), tToday.getDate() + TICKET_BOOK_DAYS);   // 예매 가능한 마지막 날
        var st = {
            date: tToday,
            ticket: $pills.filter('.on').data('ticket') || 'day',
            adult: { n: 2, dc: {} },      // n = 인원 / dc = { 할인id: 적용 인원 }
            child: { n: 1, dc: {} }
        };

        var dcById = {};
        $.each(TICKET_DISCOUNTS, function (i, d) { dcById[d.id] = d; });

        var dcSum = function (t) { var s = 0; $.each(st[t].dc, function (k, v) { s += v; }); return s; };            // 그 대상에게 쓴 할인 합계
        var dcUsed = function (id) { return (st.adult.dc[id] || 0) + (st.child.dc[id] || 0); };                      // 그 할인이 쓰인 총 인원
        var dcOk = function (d, t) { return $.inArray(st.ticket, d.ticket) > -1 && $.inArray(t, d.person) > -1; };   // 지금 이용권 / 대상에 쓸 수 있는지

        /* 쓸 수 없게 된 할인, 인원보다 많은 할인을 정리 */
        var dcFix = function (t) {
            var p = st[t];
            $.each(TICKET_DISCOUNTS, function (i, d) { if (!dcOk(d, t)) { p.dc[d.id] = 0; } });
            for (var i = TICKET_DISCOUNTS.length - 1; i >= 0 && dcSum(t) > p.n; i--) {
                var id = TICKET_DISCOUNTS[i].id;
                while ((p.dc[id] || 0) > 0 && dcSum(t) > p.n) { p.dc[id]--; }
            }
        };

        /* ----- 화면 그리기 (선택이 바뀔 때마다 호출) ----- */
        var render = function () {
            var pr = { adult: priceOf(st.ticket, 'adult'), child: priceOf(st.ticket, 'child') };

            $dateTxt.text(ticketDateTxt(st.date));

            $pills.each(function () {
                var on = ($(this).data('ticket') === st.ticket);
                $(this).toggleClass('on', on).attr('aria-pressed', on ? 'true' : 'false');
            });

            $persons.each(function () {
                var t = $(this).data('type'), p = st[t], dcN = dcSum(t);
                $(this).find('.ticket_person_price').text(ticketWon(pr[t]));
                $(this).find('.ticket_person_txt').text(p.n ? p.n + '명' + (dcN ? ' · 할인 ' + dcN + '명' : '') : '할인 / 인원 고르기');
                $(this).find('.ticket_person_btn').toggleClass('is_set', p.n > 0);
            });

            /* 합계 / 내역 */
            var total = 0, html = '';
            $.each(['adult', 'child'], function (i, t) {
                var p = st[t];
                if (p.n > 0) {
                    var amt = pr[t] * p.n;
                    total += amt;
                    html += ticketLine(tShort[st.ticket] + ' ' + TICKET_PERSON[t] + ' ' + p.n + '명', ticketWon(amt), false);
                }
            });
            $.each(TICKET_DISCOUNTS, function (i, d) {
                var n = dcUsed(d.id), cut = 0;
                $.each(['adult', 'child'], function (j, t) { cut += (st[t].dc[d.id] || 0) * ticketCut(d, pr[t]); });
                if (n > 0 && cut > 0) {
                    total -= cut;
                    html += ticketLine(d.name + ' 할인 (' + n + '명)', '-' + ticketWon(cut), true);
                }
            });
            $sumList.html(html || '<li class="is_empty">인원을 선택해주세요</li>');
            $sumTotal.text(ticketWon(total));
            $sumBtn.toggleClass('is_off', total <= 0).attr('aria-disabled', total <= 0 ? 'true' : 'false');
        };

        /* ----- 이용권 선택 ----- */
        $pills.on('click', function () {
            var key = $(this).data('ticket');
            if (key === st.ticket) return;
            var before = dcSum('adult') + dcSum('child');
            st.ticket = key;
            dcFix('adult'); dcFix('child');
            var lost = before > dcSum('adult') + dcSum('child');
            $msg.text(lost ? '선택하신 이용권에 적용되지 않는 할인은 해제됐어요.' : '').toggleClass('is_show', lost);
            render();
        });

        $sumBtn.on('click', function (e) { e.preventDefault(); });


        /* ==========================================================
           팝업 열기 / 닫기 (뒷배경 .ticket_dim 이 같이 어두워짐)
           ========================================================== */
        var $lastBtn = null;

        var closePop = function () {
            var $open = $ticket.find('.ticket_pop.is_open');
            $open.removeClass('is_open').attr('aria-hidden', 'true');
            $dim.removeClass('is_open');
            $('body').removeClass('ticket_lock').css('padding-right', '');
            if ($lastBtn && $lastBtn.length) { $lastBtn.trigger('focus'); }
        };
        var openPop = function ($pop, $btn) {
            if (!$pop.length) return;
            $lastBtn = $btn;
            var sb = window.innerWidth - document.documentElement.clientWidth;       // 스크롤바가 사라져도 화면이 흔들리지 않게
            $('body').addClass('ticket_lock').css('padding-right', sb > 0 ? sb + 'px' : '');
            $dim.addClass('is_open');
            $pop.addClass('is_open').attr('aria-hidden', 'false');
            setTimeout(function () { $pop.find('.ticket_pop_close').trigger('focus'); }, 60);
        };

        $dim.on('click', closePop);
        $ticket.find('.ticket_pop_close').on('click', closePop);
        $(document).on('keydown', function (e) {
            if (e.which === 27 && $ticket.find('.ticket_pop.is_open').length) { closePop(); }
        });
        /* 팝업 안에서 Tab 키가 밖으로 나가지 않게 */
        $ticket.find('.ticket_pop').on('keydown', function (e) {
            if (e.which !== 9) return;
            var $f = $(this).find('button:not(:disabled)');
            if (!$f.length) return;
            var first = $f[0], last = $f[$f.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });


        /* ==========================================================
           날짜 선택 팝업 (오늘부터 TICKET_BOOK_DAYS 일 뒤까지 선택 가능)
           ========================================================== */
        var $days = $popDate.find('.ticket_cal_days');
        if ($popDate.length && $days.length) {

            var calY = 0, calM = 0, draft = st.date;

            var renderCal = function () {
                var first = new Date(calY, calM, 1).getDay();
                var lastDate = new Date(calY, calM + 1, 0).getDate();
                var html = '';
                for (var i = 0; i < first; i++) { html += '<li></li>'; }
                for (var day = 1; day <= lastDate; day++) {
                    var dt = new Date(calY, calM, day), col = dt.getDay(), cls = ['ticket_day'];
                    if (col === 0) cls.push('is_sun');
                    if (col === 6) cls.push('is_sat');
                    if (+dt === +tToday) cls.push('is_today');
                    if (+dt === +draft) cls.push('is_sel');
                    var off = (dt < tToday || dt > tLast);
                    html += '<li><button type="button" class="' + cls.join(' ') + '" data-day="' + day + '"' + (off ? ' disabled' : '') + '>' + day + '</button></li>';
                }
                $days.html(html);
                $popDate.find('.ticket_cal_title').text(calY + '년 ' + (calM + 1) + '월');
                $popDate.find('.ticket_cal_prev').prop('disabled', calY * 12 + calM <= tToday.getFullYear() * 12 + tToday.getMonth());
                $popDate.find('.ticket_cal_next').prop('disabled', calY * 12 + calM >= tLast.getFullYear() * 12 + tLast.getMonth());
            };

            $tCalc.find('.ticket_date_btn').on('click', function () {
                draft = st.date; calY = draft.getFullYear(); calM = draft.getMonth();
                renderCal();
                openPop($popDate, $(this));
            });
            $popDate.find('.ticket_cal_prev').on('click', function () { calM--; if (calM < 0) { calM = 11; calY--; } renderCal(); });
            $popDate.find('.ticket_cal_next').on('click', function () { calM++; if (calM > 11) { calM = 0; calY++; } renderCal(); });
            $days.on('click', '.ticket_day', function () {
                draft = new Date(calY, calM, $(this).data('day'));
                $days.find('.is_sel').removeClass('is_sel');
                $(this).addClass('is_sel');
            });
            $popDate.find('.ticket_pop_ok').on('click', function () { st.date = draft; render(); closePop(); });
        }


        /* ==========================================================
           인원 · 할인 선택 팝업 (대인 / 소인 공용)
           ========================================================== */
        var $dcList = $popPeople.find('.ticket_dc_list');
        if ($popPeople.length && $dcList.length) {

            var popType = 'adult';

            /* 할인 한 줄 설명 : "30% 할인 · 대인만 · 종일 입장권만 · 최대 1명" */
            var ruleText = function (d) {
                var s = [];
                if (d.person.length < 2) { s.push($.map(d.person, function (t) { return TICKET_PERSON[t]; }).join(' · ') + '만'); }
                if (d.ticket.length < $pills.length) { s.push($.map(d.ticket, function (k) { return tName[k]; }).join(' · ') + '만'); }
                if (d.max) { s.push('최대 ' + d.max + '명'); }
                return s.length ? s.join(' · ') : '조건 없이 적용';
            };
            /* 쓸 수 없을 때 이유 */
            var reasonText = function (d, t) {
                if ($.inArray(st.ticket, d.ticket) < 0) { return $.map(d.ticket, function (k) { return tName[k]; }).join(' · ') + '에서만 쓸 수 있어요'; }
                return $.map(d.person, function (x) { return TICKET_PERSON[x]; }).join(' · ') + '만 쓸 수 있어요';
            };

            /* 할인 목록은 한 번만 만들고, 숫자 / 활성화 상태만 refreshPeople 이 바꿉니다 */
            var dcHtml = '';
            $.each(TICKET_DISCOUNTS, function (i, d) {
                dcHtml += '<li class="ticket_dc" data-id="' + d.id + '">' +
                    '<div class="ticket_dc_info"><strong>' + d.name + '</strong><em>' + (d.type === 'percent' ? d.value + '%' : ticketWon(d.value)) + '</em><p class="ticket_dc_note"></p></div>' +
                    '<div class="ticket_counter">' +
                    '<button type="button" class="ticket_counter_btn ticket_minus" aria-label="' + d.name + ' 한 명 줄이기"><i class="fa-solid fa-minus"></i></button>' +
                    '<output class="ticket_counter_num">0</output>' +
                    '<button type="button" class="ticket_counter_btn ticket_plus" aria-label="' + d.name + ' 한 명 늘리기"><i class="fa-solid fa-plus"></i></button>' +
                    '</div></li>';
            });
            $dcList.html(dcHtml);

            var refreshPeople = function () {
                var p = st[popType];
                $popPeople.find('.ticket_pop_tit').text(TICKET_PERSON[popType] + ' 인원 · 할인');
                $popPeople.find('.ticket_pop_name').text(TICKET_PERSON[popType]);
                $popPeople.find('.ticket_pop_price').text(ticketWon(priceOf(st.ticket, popType)) + ' · ' + tName[st.ticket]);

                var $pc = $popPeople.find('.ticket_counter_people');
                $pc.find('.ticket_counter_num').text(p.n);
                $pc.find('.ticket_minus').prop('disabled', p.n <= 0);
                $pc.find('.ticket_plus').prop('disabled', p.n >= TICKET_MAX_PEOPLE);

                $dcList.children('.ticket_dc').each(function () {
                    var d = dcById[$(this).data('id')];
                    if (!d) return;
                    var ok = dcOk(d, popType), n = p.dc[d.id] || 0, limit = d.max || Infinity;
                    $(this).toggleClass('is_off', !ok);
                    $(this).find('.ticket_dc_note').text(ok ? ruleText(d) : reasonText(d, popType));
                    $(this).find('.ticket_counter_num').text(n);
                    $(this).find('.ticket_minus').prop('disabled', !ok || n <= 0);
                    $(this).find('.ticket_plus').prop('disabled', !ok || dcSum(popType) >= p.n || dcUsed(d.id) >= limit);
                });
            };

            $persons.find('.ticket_person_btn').on('click', function () {
                popType = $(this).closest('.ticket_person').data('type');
                $msg.removeClass('is_show');
                refreshPeople();
                openPop($popPeople, $(this));
            });

            $popPeople.on('click', '.ticket_plus, .ticket_minus', function () {
                var step = $(this).hasClass('ticket_plus') ? 1 : -1;
                var $dc = $(this).closest('.ticket_dc');
                var p = st[popType];
                if ($dc.length) {
                    var id = $dc.data('id');
                    p.dc[id] = Math.max(0, (p.dc[id] || 0) + step);
                } else {
                    p.n = Math.max(0, Math.min(TICKET_MAX_PEOPLE, p.n + step));
                    dcFix(popType);
                }
                render();
                refreshPeople();
            });

            $popPeople.find('.ticket_pop_ok').on('click', closePop);
        }

        dcFix('adult'); dcFix('child');
        render();
    }
});
