# Netlify 배포 가이드

## 환경 변수 설정

Netlify에 API 키를 환경 변수로 설정해야 합니다.

### 설정 방법

1. Netlify 대시보드에 로그인
2. 프로젝트 선택
3. **Site settings** → **Environment variables** 이동
4. **Add a variable** 클릭
5. 다음 정보 입력:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: (Google AI Studio에서 발급받은 실제 API 키 입력)
6. **Save** 클릭

### 환경 변수 정보

- **변수명**: `GEMINI_API_KEY`
- **설명**: Google Gemini API 키
- **API 키 발급**: [Google AI Studio](https://aistudio.google.com/app/apikey)에서 발급받으세요
- **범위**: Production, Deploy previews, Branch deploys (필요에 따라 선택)

### 중요 보안 사항

⚠️ **API 키는 절대 공개 저장소나 코드에 포함하지 마세요!**
- API 키는 Netlify 대시보드의 환경 변수에만 저장하세요
- GitHub, GitLab 등 공개 저장소에는 커밋하지 마세요
- 로컬 개발 시에도 환경 변수로 관리하세요

## 배포 후 확인

배포 후 다음 URL로 테스트할 수 있습니다:
- Function URL: `https://your-site.netlify.app/.netlify/functions/gemini-api`

## 로컬 개발

로컬에서 테스트하려면 Netlify CLI를 사용하세요:

```bash
# Netlify CLI 설치
npm install -g netlify-cli

# 환경 변수 설정
netlify env:set GEMINI_API_KEY "your-api-key-here"

# 로컬 서버 실행
netlify dev
```

## 보안 주의사항

- ✅ API 키는 서버 사이드(Netlify Functions)에서만 사용됩니다
- ✅ 클라이언트 코드에는 API 키가 포함되지 않습니다
- ✅ 환경 변수는 Netlify 대시보드에서만 관리됩니다

