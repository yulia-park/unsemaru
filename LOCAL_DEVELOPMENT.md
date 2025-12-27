# 로컬 개발 가이드

## 현재 상태

로컬 개발 환경(Live Server 등)에서는 Netlify Function이 없기 때문에:
- ✅ **자동으로 기존 고정 데이터 생성기로 fallback**됩니다
- ✅ 오류 없이 정상 작동합니다
- ❌ 하지만 **Gemini API는 호출되지 않습니다**

## 로컬에서 Gemini API를 사용하려면

### 방법 1: Netlify Dev 사용 (권장)

```bash
# Netlify CLI 설치
npm install -g netlify-cli

# 프로젝트 디렉토리에서
netlify dev
```

이렇게 하면 로컬에서도 Netlify Function이 작동합니다.

### 방법 2: 직접 API 호출 (로컬 개발용만)

⚠️ **주의**: 이 방법은 로컬 개발용입니다. 절대 프로덕션에 배포하지 마세요!

`assets/js/gemini-api.js` 파일을 열고 다음을 수정:

```javascript
const GeminiAPI = {
    // ... 기존 코드 ...
    USE_DIRECT_API: true,  // false → true로 변경
    DIRECT_API_KEY: '여기에_API_키_입력',  // 로컬 개발용 API 키
    // ...
}
```

**중요**: 
- 이 파일은 `.gitignore`에 추가되어 있으므로 커밋되지 않습니다
- 프로덕션 배포 전에 반드시 `USE_DIRECT_API: false`로 되돌리세요

## 현재 로그 해석

```
[Gemini API] Netlify Function을 사용할 수 없습니다 (405 오류)
[Gemini API] 로컬 개발 환경: 기존 고정 데이터 생성기를 사용합니다.
```

이 메시지는:
- ✅ 정상 작동 중입니다
- ✅ Fallback이 제대로 작동하고 있습니다
- ❌ 하지만 API는 호출되지 않습니다 (로컬 환경이므로)

## 프로덕션 환경

Netlify에 배포하면:
- Netlify Function이 자동으로 작동
- 환경 변수 `GEMINI_API_KEY`가 설정되어 있으면 Gemini API 사용
- 설정되지 않으면 자동 fallback

## 확인 방법

### 현재 상태 (Fallback 사용)
콘솔에 다음이 표시되면 fallback 사용 중:
```
[Gemini API] 로컬 개발 환경: 기존 고정 데이터 생성기를 사용합니다.
```

### API 호출 중
콘솔에 다음이 표시되면 API 호출 중:
```
[Gemini API] 모델 gemini-2.5-flash-lite로 API 호출 시작
[Gemini API] API 호출 성공 (모델: gemini-2.5-flash-lite)
```

