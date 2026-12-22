# 선철학원 만세력 (sunsaju)

생년월일시를 입력하면 사주 명식(년·월·일·시주), 십성·십이운성, 오행 분포, 대운 방향을 보여주는 웹앱입니다.
결과 화면에서 **선철학원 스마트스토어**(https://naver.me/5qL32NAG)로 상담 예약을 연결합니다.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 로 빌드
```

## 구조

- `src/App.jsx` — 앱 전체 (사주 계산 + 화면)
- `sunsaju.html` — 빌드 없이 바로 열 수 있는 단일 파일 버전
- 스마트스토어 주소는 `src/App.jsx` 맨 위 `STORE_URL` 에서 바꿉니다.
