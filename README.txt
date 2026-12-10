한국민속촌 리디자인 코드

[폴더]
index.html      구조 (메뉴/공연/할인/코스 데이터가 모두 여기 있음)
css/style.css   스타일 (맨 위 :root 변수에서 색/글자크기/높이 수정)
js/script.js    동작 (맨 위 "0. 설정값"에서 네이버 지도 ID 등 수정)
img/            이미지  /  webfonts/ 폰트어썸 폰트

[자주 수정하는 곳]
- 메인 컬러 ........ style.css  --main
- 글자 크기 ........ style.css  --fs-h1 ~ --fs-xs (PC / 태블릿 / 모바일 각각)
- 카드/지도 높이 ... style.css  --discount-h, --map-h, --perf-h, --course-card-w/h
- 공연 추가 ........ index.html .perf 의 li.slide 복사
- 할인 카드 추가 ... index.html .discount 의 li.swiper-slide 복사
- 추천코스 수정 .... index.html 맨 아래 .course-data (탭별 ul, 카드 1개 = li 1개)
- 네이버 지도 ...... script.js  NAVER_CLIENT_ID 에 발급받은 키 입력
                     (키가 없으면 시안의 지도 이미지 + 마커로 대체 표시됩니다)

[브레이크포인트] 태블릿 1199px 이하 / 모바일 767px 이하


[카카오 지도 연결 방법]
1) https://developers.kakao.com → 내 애플리케이션 → 애플리케이션 추가
2) 앱 설정 > 플랫폼 > Web 에 사이트 도메인 등록
   http://127.0.0.1:5500 , http://localhost:5500 , https://아이디.github.io
3) (필요 시) 제품 설정에서 '카카오맵' 사용 설정을 켜기
4) 앱 키의 'JavaScript 키' 를 index.html 맨 아래 script 태그의 YOUR_KAKAO_KEY 자리에 붙여넣기
   <script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=여기에키&autoload=false"></script>
※ 마커 위치 보정 : 지도를 클릭하면 F12 콘솔에 data-lat / data-lng 값이 나옵니다. 코스 li 에 붙여 넣으세요.
※ 지도 배율은 script.js 의 MAP_LEVEL (작을수록 확대)
