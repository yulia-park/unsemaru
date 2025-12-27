# 디버깅 가이드 - gemini-api.js 로드 확인

## 문제: gemini-api.js가 로드되지 않음

### 확인 방법

1. **브라우저 개발자 도구 열기** (F12)
2. **Console 탭** 확인
3. 페이지 로드 시 다음 메시지가 나타나야 합니다:
   ```
   [Gemini API] ✅ gemini-api.js 파일 로드 완료
   [Gemini API] GeminiAPI 객체: ✅ 존재
   [Gemini API] GeminiFortuneGenerator 객체: ✅ 존재
   [Fortune] ✅ fortune.js 파일 로드 완료
   [Fortune] GeminiFortuneGenerator 사용 가능: ✅ 사용 가능
   ```

### 메시지가 나타나지 않는 경우

#### 1. Network 탭에서 확인
- **Network 탭** 열기
- 페이지 새로고침 (F5)
- `gemini-api.js` 파일 찾기
- 상태 코드 확인:
  - **200**: 정상 로드
  - **404**: 파일을 찾을 수 없음
  - **304**: 캐시된 버전 사용

#### 2. 파일 경로 확인
현재 HTML 파일의 스크립트 경로:
```html
<script src="assets/js/gemini-api.js"></script>
```

실제 파일 위치:
```
assets/js/gemini-api.js
```

#### 3. 브라우저 캐시 문제
- **강력 새로고침**: `Ctrl + Shift + R` (Windows) 또는 `Cmd + Shift + R` (Mac)
- 또는 개발자 도구에서 **Disable cache** 체크 후 새로고침

#### 4. 로컬 서버 사용
파일을 직접 열면 (`file://`) CORS 문제가 발생할 수 있습니다.
로컬 서버를 사용하세요:

```bash
# Python 3
python -m http.server 8000

# Node.js (npx serve)
npx serve

# VS Code Live Server 확장 사용
```

그 후 `http://localhost:8000` 접속

### 스크립트 로드 순서 확인

올바른 순서:
1. jQuery
2. components.js
3. common.js
4. **gemini-api.js** ← 여기!
5. fortune.js
6. page-init.js

### 수동 확인 방법

Console에서 직접 확인:
```javascript
// 다음 명령어를 Console에 입력
typeof GeminiAPI
// 결과: "object" (정상) 또는 "undefined" (로드 안됨)

typeof GeminiFortuneGenerator
// 결과: "object" (정상) 또는 "undefined" (로드 안됨)
```

### 해결 방법

1. **파일이 실제로 존재하는지 확인**
   - `assets/js/gemini-api.js` 파일이 있는지 확인

2. **파일 내용 확인**
   - 파일이 비어있지 않은지 확인
   - 파일이 손상되지 않았는지 확인

3. **HTML 파일 확인**
   - 모든 HTML 파일(`today.html`, `zodiac.html`, `star.html`)에 스크립트가 포함되어 있는지 확인

4. **브라우저 콘솔에서 에러 확인**
   - 빨간색 에러 메시지가 있는지 확인
   - 특히 JavaScript 구문 오류 확인

