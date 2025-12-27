# 타로 카드 이미지 및 데이터 수정 가이드

## 현재 구조

### 이미지 파일 위치
- 경로: `assets/images/tarot/`
- 파일명 형식: `0.jpg`, `1.jpg`, `2.jpg`, ... `77.jpg`
- 총 78장의 카드 이미지 (메이저 아르카나 22장 + 마이너 아르카나 56장)

### 데이터 파일 위치
- 경로: `assets/js/tarot.js`
- 객체: `TarotData.majorArcana` 배열
- 각 카드 데이터 구조:
  ```javascript
  {
      id: 0,                    // 카드 ID (이미지 파일명과 일치)
      name: '바보 (The Fool)',   // 카드 이름
      symbol: '🃏',             // 이모지 심볼
      keywords: ['...'],        // 키워드 배열
      upright: '...',           // 정방향 해석
      reversed: '...',          // 역방향 해석
      love: '...',              // 애정운 해석
      career: '...',            // 직장운 해석
      money: '...'              // 재물운 해석
  }
  ```

## 수정 방법

### 1. 카드 이미지 수정

#### 이미지 파일 교체
1. `assets/images/tarot/` 폴더로 이동
2. 수정하고 싶은 카드의 이미지 파일을 찾습니다 (예: `0.jpg`)
3. 같은 이름의 새 이미지 파일로 교체합니다
4. 파일 형식: JPG, PNG 등 (권장: JPG)
5. 권장 크기: 300x500px 이상 (비율 2:3)

#### 이미지 파일 추가
- 새 카드를 추가하려면 해당 ID의 이미지 파일을 추가하세요
- 예: 78번 카드를 추가하려면 `78.jpg` 파일을 추가

### 2. 카드 데이터 수정

#### 기존 카드 데이터 수정
`assets/js/tarot.js` 파일에서 `TarotData.majorArcana` 배열을 수정:

```javascript
{
    id: 0,  // 이미지 파일명과 일치해야 함 (0.jpg)
    name: '바보 (The Fool)',  // 카드 이름 수정
    symbol: '🃏',  // 이모지 수정
    keywords: ['새로운 시작', '순수함', '모험', '자유'],  // 키워드 수정
    upright: '새로운 여정이 시작됩니다...',  // 정방향 해석 수정
    reversed: '무모한 결정은 피하세요...',  // 역방향 해석 수정
    love: '새로운 만남의 가능성이 높습니다...',  // 애정운 수정
    career: '새로운 프로젝트나 직장의 시작...',  // 직장운 수정
    money: '새로운 투자 기회가 올 수 있지만...'  // 재물운 수정
}
```

#### 새 카드 추가
1. `assets/js/tarot.js`의 `TarotData.majorArcana` 배열에 새 객체 추가
2. 해당 ID의 이미지 파일을 `assets/images/tarot/` 폴더에 추가
3. ID는 연속된 숫자로 유지 (현재 0-21, 메이저 아르카나)

### 3. 카드 이미지 표시 수정

현재 코드는 이모지만 표시하고 있습니다. 실제 이미지를 표시하려면:

#### `assets/js/tarot.js` 파일의 `renderResult` 메서드 수정:

**현재 코드 (457-459줄):**
```javascript
<div class="tarot-card-image ${card.isReversed ? 'reversed' : ''}">
    ${card.symbol}
</div>
```

**수정 후:**
```javascript
<div class="tarot-card-image ${card.isReversed ? 'reversed' : ''}">
    <img src="assets/images/tarot/${card.id}.jpg" alt="${card.name}" />
    ${card.isReversed ? '<span class="reversed-badge">역방향</span>' : ''}
</div>
```

## 주의사항

1. **ID 일치**: 카드 데이터의 `id`와 이미지 파일명이 일치해야 합니다
   - 예: `id: 0` → `0.jpg`
   - 예: `id: 21` → `21.jpg`

2. **이미지 파일 형식**: 
   - JPG, PNG, WebP 지원
   - 파일명은 반드시 숫자로 시작해야 함

3. **이미지 크기**:
   - 너무 큰 이미지는 로딩이 느려질 수 있음
   - 권장: 300-500px 너비, 2:3 비율

4. **데이터 구조**:
   - 모든 필드가 필수는 아니지만, `id`, `name`, `upright`는 필수
   - `reversed`가 없으면 역방향 해석이 표시되지 않음

## 테스트 방법

1. 이미지 수정 후 브라우저 캐시를 지우고 새로고침
2. 카드 데이터 수정 후 JavaScript 콘솔에서 오류 확인
3. 모든 카드가 정상적으로 표시되는지 확인

## 예시: 카드 데이터 수정

```javascript
// assets/js/tarot.js 파일에서
{
    id: 0,
    name: '바보 (The Fool)',  // ← 이 부분 수정
    symbol: '🃏',
    keywords: ['새로운 시작', '순수함', '모험', '자유'],  // ← 키워드 수정
    upright: '당신만의 새로운 여정이 시작됩니다...',  // ← 해석 수정
    reversed: '계획 없이 행동하지 마세요...',  // ← 역방향 해석 수정
    love: '새로운 인연이 기다리고 있습니다...',  // ← 애정운 수정
    career: '창의적인 아이디어를 펼칠 때입니다...',  // ← 직장운 수정
    money: '신중한 투자가 필요합니다...'  // ← 재물운 수정
}
```

