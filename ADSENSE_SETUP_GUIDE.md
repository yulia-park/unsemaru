# Google AdSense 설정 가이드

## ✅ AdSense 정책 준수 체크리스트

### 필수 요구사항 (완료됨)

- [x] **개인정보 보호 정책 페이지** (`privacy.html`)
  - 개인정보 수집 및 이용 목적 명시
  - 개인정보 처리 위탁 안내
  - 정보주체의 권리 안내
  - 개인정보 보호책임자 연락처

- [x] **이용약관 페이지** (`terms.html`)
  - 서비스 이용 약관
  - 면책조항 (운세는 참고용임을 명시)
  - 저작권 안내

- [x] **Footer 링크**
  - 모든 페이지의 Footer에 개인정보 보호 정책 및 이용약관 링크 추가됨

- [x] **충분한 콘텐츠**
  - 7개 페이지 (홈, 오늘의 운세, 띠별 운세, 별자리 운세, 타로, MBTI, 꿈해몽)
  - 각 페이지에 충분한 텍스트 콘텐츠 제공

- [x] **사이트 완전 작동**
  - 모든 기능이 정상 작동
  - 모바일 반응형 디자인
  - 빠른 로딩 속도

- [x] **저작권 정보**
  - Footer에 저작권 정보 표시

### 권장 사항

- [ ] **연락처 정보** (선택사항이지만 권장)
  - 이메일 주소 또는 연락처 페이지 추가 권장

## 📝 AdSense 코드 삽입 방법

### 1. AdSense 승인 후 코드 받기

1. [Google AdSense](https://www.google.com/adsense)에 가입
2. 사이트 추가 및 승인 대기
3. 승인 후 AdSense 코드 받기

### 2. 코드 삽입 위치

#### 방법 1: 모든 페이지의 `<head>` 태그에 삽입

각 HTML 파일의 `<head>` 태그 안에 AdSense 코드를 삽입하세요:

```html
<head>
    <!-- 기존 메타 태그들... -->
    
    <!-- Google AdSense -->
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
     crossorigin="anonymous"></script>
</head>
```

**주의**: `ca-pub-XXXXXXXXXXXXXXXX` 부분을 실제 AdSense 발행자 ID로 변경하세요.

#### 방법 2: 광고 영역에 자동 광고 삽입

현재 사이트에는 이미 광고 영역이 준비되어 있습니다:

```html
<aside class="ad-space" aria-label="광고 영역">
    <div class="container">
        <div class="ad-placeholder"></div>
    </div>
</aside>
```

이 영역에 AdSense 자동 광고 코드를 삽입할 수 있습니다.

### 3. 자동 광고 활성화

AdSense 대시보드에서 "자동 광고"를 활성화하면 사이트 전체에 자동으로 광고가 표시됩니다.

### 4. 수동 광고 배치 (선택사항)

특정 위치에 광고를 배치하려면:

```html
<!-- 광고 영역 -->
<aside class="ad-space" aria-label="광고 영역">
    <div class="container">
        <!-- AdSense 광고 코드 -->
        <ins class="adsbygoogle"
             style="display:block"
             data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
             data-ad-slot="XXXXXXXXXX"
             data-ad-format="auto"
             data-full-width-responsive="true"></ins>
        <script>
             (adsbygoogle = window.adsbygoogle || []).push({});
        </script>
    </div>
</aside>
```

## 🎯 AdSense 정책 준수 사항

### 1. 클릭 유도 금지
- "광고를 클릭하세요" 같은 문구 사용 금지
- 광고 주변에 클릭을 유도하는 요소 배치 금지

### 2. 광고 위치
- 콘텐츠와 광고를 명확히 구분
- 광고가 콘텐츠처럼 보이지 않도록 주의

### 3. 트래픽 정책
- 인위적인 트래픽 생성 금지
- 자동 클릭 프로그램 사용 금지
- 클릭당 비용 지불 금지

### 4. 콘텐츠 정책
- 저작권 침해 콘텐츠 없음 ✅
- 성인 콘텐츠 없음 ✅
- 폭력적 콘텐츠 없음 ✅
- 불법 콘텐츠 없음 ✅

## 📋 AdSense 신청 전 체크리스트

- [x] 개인정보 보호 정책 페이지 (`privacy.html`)
- [x] 이용약관 페이지 (`terms.html`)
- [x] Footer에 정책 링크 추가
- [x] 충분한 콘텐츠 (7개 페이지)
- [x] 사이트 완전 작동
- [x] 모바일 반응형 디자인
- [x] HTTPS 연결 (Netlify 자동 제공)
- [ ] AdSense 코드 삽입 (승인 후)
- [ ] 사이트맵 제출 (선택사항)
- [ ] Google Search Console 등록 (권장)

## 🚀 다음 단계

1. **사이트 배포 확인**
   - Netlify에 배포되어 있는지 확인
   - HTTPS 연결 확인
   - 모든 페이지가 정상 작동하는지 확인

2. **AdSense 신청**
   - [Google AdSense](https://www.google.com/adsense) 방문
   - "사이트 시작하기" 클릭
   - 사이트 URL 입력
   - 사이트 검토 요청

3. **승인 대기**
   - 보통 1-2주 소요
   - 이메일로 승인 알림 수신

4. **코드 삽입**
   - 승인 후 받은 코드를 각 HTML 파일에 삽입
   - 광고가 정상 표시되는지 확인

## ⚠️ 주의사항

1. **개인정보 보호 정책 수정 필요**
   - `privacy.html` 파일의 이메일 주소를 실제 연락처로 변경하세요
   - 현재: `contact@fortuneteller.com (예시 - 실제 이메일로 변경 필요)`

2. **AdSense 코드는 승인 후에만 삽입**
   - 승인 전에 코드를 삽입하면 거부될 수 있습니다
   - 승인 후 받은 코드를 정확히 사용하세요

3. **정책 준수 유지**
   - AdSense 정책을 계속 준수해야 합니다
   - 정책 위반 시 계정이 정지될 수 있습니다

## 📞 추가 도움말

- [Google AdSense 도움말](https://support.google.com/adsense)
- [AdSense 정책](https://support.google.com/adsense/answer/48182)
- [AdSense 시작하기](https://support.google.com/adsense/topic/1319754)

