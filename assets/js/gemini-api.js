/**
 * 운세마루 - Gemini API 모듈 (gemini-api.js)
 * 
 * 역할:
 * - Google Gemini API를 사용한 운세 생성
 * - 날짜별 캐싱 (LocalStorage)
 * - 자정 자동 갱신
 */

// =====================================================
// Gemini API 설정
// =====================================================
const GeminiAPI = {
    // Netlify Function 엔드포인트 (API 키는 서버 사이드에서 관리)
    FUNCTION_URL: '/.netlify/functions/gemini-api',
    // 로컬 개발용: 직접 API 호출 (환경 변수 또는 설정 필요)
    // ⚠️ 주의: 프로덕션에서는 절대 사용하지 마세요!
    USE_DIRECT_API: false, // 로컬 개발 시 true로 변경
    DIRECT_API_KEY: '', // 로컬 개발용 API 키 (필요시 설정)
    DIRECT_API_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/models',
    // 사용 가능한 모델 목록 (우선순위 순)
    // 기본 모델: gemini-2.5-flash-lite (무료 티어, 하루 약 1,000 요청 가능)
    // 참고: gemini-1.5-flash와 gemini-1.5-pro는 v1beta에서 지원되지 않을 수 있음
    MODELS: ['gemini-2.5-flash-lite'],
    currentModelIndex: 0, // 기본 모델 인덱스 (0 = gemini-2.5-flash-lite)
    
    // 동시 API 호출 방지 (요청 큐)
    pendingRequests: new Map(), // 같은 프롬프트에 대한 중복 요청 방지
    
    /**
     * 로컬 개발 환경 감지
     * @returns {boolean} - 로컬 환경 여부
     */
    isLocalDevelopment() {
        const hostname = window.location.hostname;
        const isLocal = hostname === 'localhost' || 
                       hostname === '127.0.0.1' ||
                       hostname === '' ||
                       hostname.includes('.local');
        
        // Netlify 도메인이면 프로덕션 환경
        const isNetlify = hostname.includes('netlify.app') || 
                         hostname.includes('netlify.com');
        
        return isLocal && !isNetlify;
    },
    
    /**
     * 프로덕션 환경 감지 (Netlify)
     * @returns {boolean} - 프로덕션 환경 여부
     */
    isProduction() {
        const hostname = window.location.hostname;
        return hostname.includes('netlify.app') || 
               hostname.includes('netlify.com') ||
               (!this.isLocalDevelopment() && hostname !== '');
    },
    
    /**
     * Netlify Function 사용 가능 여부 확인
     * @returns {Promise<boolean>} - Function 사용 가능 여부
     */
    async checkFunctionAvailable() {
        try {
            const response = await fetch(this.FUNCTION_URL, {
                method: 'OPTIONS',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            return response.ok || response.status === 405; // 405도 OPTIONS는 허용될 수 있음
        } catch (error) {
            return false;
        }
    },
    
    /**
     * 현재 모델 이름 가져오기
     * @returns {string} - 현재 모델 이름
     */
    getCurrentModel() {
        return this.MODELS[this.currentModelIndex] || this.MODELS[0];
    },
    
    /**
     * 다음 모델로 전환
     */
    tryNextModel() {
        if (this.currentModelIndex < this.MODELS.length - 1) {
            this.currentModelIndex++;
            console.log(`모델을 ${this.getCurrentModel()}로 변경합니다.`);
        }
    },
    
    /**
     * API 호출 (Netlify Function 또는 직접 호출)
     * @param {string} prompt - 프롬프트
     * @param {number} retryCount - 재시도 횟수 (내부 사용)
     * @returns {Promise<string>} - 생성된 텍스트
     */
    async callAPI(prompt, retryCount = 0) {
        const model = this.getCurrentModel();
        
        // 중복 요청 방지: 같은 프롬프트에 대한 요청이 진행 중이면 대기
        const requestKey = `${model}_${prompt.substring(0, 50)}`; // 프롬프트 일부를 키로 사용
        if (this.pendingRequests.has(requestKey) && retryCount === 0) {
            console.log('[Gemini API] ⏳ 동일한 요청이 진행 중입니다. 대기합니다...');
            const pendingPromise = this.pendingRequests.get(requestKey);
            return pendingPromise;
        }
        
        // 로컬 개발 환경이고 직접 API 사용이 활성화된 경우
        const useDirectAPI = this.isLocalDevelopment() && this.USE_DIRECT_API && this.DIRECT_API_KEY;
        
        if (useDirectAPI) {
            console.log(`[Gemini API] 로컬 개발 모드: 직접 API 호출 (모델: ${model})`);
            return this.callDirectAPI(prompt, model, retryCount);
        }
        
        // Netlify Function을 통한 호출
        const isProd = this.isProduction();
        console.log(`[Gemini API] ${isProd ? '프로덕션' : '로컬'} 환경: Netlify Function을 통한 API 호출 (모델: ${model})`);
        console.log(`[Gemini API] Function URL: ${this.FUNCTION_URL}`);
        
        // 요청을 pendingRequests에 추가 (재시도가 아닌 경우만)
        let requestPromise;
        if (retryCount === 0) {
            requestPromise = this._executeAPIRequest(prompt, model, retryCount);
            this.pendingRequests.set(requestKey, requestPromise);
            
            // 요청 완료 후 제거
            requestPromise.finally(() => {
                this.pendingRequests.delete(requestKey);
            });
            
            return requestPromise;
        } else {
            // 재시도는 중복 방지 없이 실행
            return this._executeAPIRequest(prompt, model, retryCount);
        }
    },
    
    /**
     * 실제 API 요청 실행
     * @param {string} prompt - 프롬프트
     * @param {string} model - 모델명
     * @param {number} retryCount - 재시도 횟수
     * @returns {Promise<string>} - 생성된 텍스트
     */
    async _executeAPIRequest(prompt, model, retryCount = 0) {
        try {
            const response = await fetch(this.FUNCTION_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prompt: prompt,
                    model: model
                })
            });
            
            if (!response.ok) {
                // 405 오류: Netlify Function이 없는 경우 (로컬 개발 환경)
                if (response.status === 405) {
                    const isLocal = this.isLocalDevelopment();
                    if (isLocal) {
                        console.warn('[Gemini API] ⚠️ 로컬 개발 환경: Netlify Function이 없습니다.');
                        console.warn('[Gemini API] 💡 로컬에서 API를 테스트하려면:');
                        console.warn('[Gemini API]    1. Netlify CLI 사용: `netlify dev`');
                        console.warn('[Gemini API]    2. 또는 gemini-api.js에서 USE_DIRECT_API: true 설정');
                        console.warn('[Gemini API] 📝 현재는 fallback 데이터를 사용합니다.');
                    } else {
                        console.error('[Gemini API] ❌ 프로덕션 환경에서 405 오류 발생! Netlify Function 설정을 확인하세요.');
                    }
                    throw new Error('NETLIFY_FUNCTION_UNAVAILABLE');
                }
                
                // 상세한 오류 정보 가져오기
                let errorMessage = `API 호출 실패: ${response.status}`;
                let errorData = null;
                let retryAfter = null;
                
                try {
                    errorData = await response.json();
                    if (errorData.error) {
                        errorMessage = errorData.error;
                        
                        // 429 오류 시 재시도 시간 추출
                        if (response.status === 429) {
                            const retryMatch = errorMessage.match(/Please retry in ([\d.]+)s/);
                            if (retryMatch) {
                                retryAfter = parseFloat(retryMatch[1]) * 1000; // 밀리초로 변환
                            }
                        }
                    }
                } catch (e) {
                    // JSON 파싱 실패 시 기본 메시지 사용
                }
                
                // 429 오류 시 gemini-2.5-flash-lite 모델로 재시도 (최대 2회로 감소)
                if (response.status === 429) {
                    const maxRetries = 2; // 3회에서 2회로 감소 (사용자 대기 시간 단축)
                    if (retryAfter && retryCount < maxRetries) {
                        const retrySeconds = Math.ceil(retryAfter / 1000);
                        console.warn(`[Gemini API] API 할당량 초과 (모델: ${model}). ${retrySeconds}초 후 재시도합니다. (${retryCount + 1}/${maxRetries})`);
                        await new Promise(resolve => setTimeout(resolve, retryAfter));
                        // 같은 모델(gemini-2.5-flash-lite)로 재시도
                        return this.callAPI(prompt, retryCount + 1);
                    } else {
                        // 최대 재시도 횟수 초과 시 fallback으로 전환
                        console.warn(`[Gemini API] ⚠️ API 할당량 초과. ${maxRetries}회 재시도 후에도 실패했습니다.`);
                        throw new Error('API_QUOTA_EXCEEDED');
                    }
                }
                
                // 404 오류는 모델이 지원되지 않는 경우이므로 fallback으로 전환
                if (response.status === 404) {
                    console.error(`[Gemini API] 모델 ${model}을 찾을 수 없습니다. fallback 데이터를 사용합니다.`);
                    throw new Error('MODEL_NOT_FOUND');
                }
                
                throw new Error(errorMessage);
            }
            
            const data = await response.json();
            
            if (data.text) {
                console.log(`[Gemini API] ✅ API 호출 성공 (모델: ${model})`);
                return data.text;
            } else {
                throw new Error('API 응답 형식 오류: 응답 데이터가 올바르지 않습니다.');
            }
        } catch (error) {
            // 429 오류는 재시도하거나 fallback으로 전환 (이미 위에서 처리됨)
            if (error.message && (error.message.includes('429') || error.message.includes('quota') || error.message.includes('limit') || error.message.includes('API_QUOTA_EXCEEDED'))) {
                console.error('[Gemini API] API 할당량 초과 오류:', error);
                throw error; // 상위에서 fallback 처리
            }
            
            // 404 오류는 모델을 찾을 수 없는 경우
            if (error.message && error.message.includes('404') || error.message.includes('MODEL_NOT_FOUND')) {
                console.error('[Gemini API] 모델을 찾을 수 없습니다:', error);
                throw error; // 상위에서 fallback 처리
            }
            
            // 기타 오류
            console.error('[Gemini API] API 오류:', error);
            throw error;
        }
    },
    
    /**
     * 직접 API 호출 (로컬 개발용)
     * @param {string} prompt - 프롬프트
     * @param {string} model - 모델 이름
     * @param {number} retryCount - 재시도 횟수
     * @returns {Promise<string>} - 생성된 텍스트
     */
    async callDirectAPI(prompt, model, retryCount = 0) {
        if (!this.DIRECT_API_KEY) {
            throw new Error('로컬 개발용 API 키가 설정되지 않았습니다. USE_DIRECT_API를 false로 설정하거나 DIRECT_API_KEY를 설정하세요.');
        }
        
        const url = `${this.DIRECT_API_BASE_URL}/${model}:generateContent?key=${this.DIRECT_API_KEY}`;
        
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }]
                })
            });
            
            if (!response.ok) {
                let errorMessage = `API 호출 실패: ${response.status}`;
                let errorData = null;
                let retryAfter = null;
                
                try {
                    errorData = await response.json();
                    if (errorData.error && errorData.error.message) {
                        errorMessage += ` - ${errorData.error.message}`;
                        
                        if (response.status === 429) {
                            const retryMatch = errorMessage.match(/Please retry in ([\d.]+)s/);
                            if (retryMatch) {
                                retryAfter = parseFloat(retryMatch[1]) * 1000;
                            }
                        }
                    }
                } catch (e) {
                    // JSON 파싱 실패
                }
                
                if (response.status === 429 && retryAfter && retryCount === 0) {
                    console.warn(`API 할당량 초과. ${Math.ceil(retryAfter / 1000)}초 후 재시도합니다.`);
                    await new Promise(resolve => setTimeout(resolve, retryAfter));
                    return this.callDirectAPI(prompt, model, retryCount + 1);
                }
                
                if (response.status === 404 && retryCount < this.MODELS.length - 1) {
                    console.warn(`모델 ${model}에서 404 오류 발생. 다른 모델을 시도합니다.`);
                    this.tryNextModel();
                    return this.callDirectAPI(prompt, this.getCurrentModel(), retryCount + 1);
                }
                
                throw new Error(errorMessage);
            }
            
            const data = await response.json();
            
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                console.log(`[Gemini API] 직접 API 호출 성공 (모델: ${model})`);
                return data.candidates[0].content.parts[0].text;
            } else {
                throw new Error('API 응답 형식 오류: 응답 데이터가 올바르지 않습니다.');
            }
        } catch (error) {
            if (retryCount < this.MODELS.length - 1 && (error.message.includes('404') || error.message.includes('429'))) {
                console.warn(`모델 ${model}에서 오류 발생. 다른 모델을 시도합니다.`);
                this.tryNextModel();
                return this.callDirectAPI(prompt, this.getCurrentModel(), retryCount + 1);
            }
            
            console.error('Gemini API 직접 호출 오류:', error);
            throw error;
        }
    },
    
    /**
     * 오늘의 운세 프롬프트 생성
     * @param {number} year - 출생년도
     * @param {number} month - 출생월
     * @param {number} day - 출생일
     * @param {string} hour - 시간 (선택)
     * @returns {string} - 프롬프트
     */
    generateDailyFortunePrompt(year, month, day, hour = '') {
        const today = new Date();
        const todayStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
        const hourText = hour ? `, 태어난 시간: ${hour}시` : '';
        
        return `다음 정보를 바탕으로 오늘의 운세를 작성해주세요. 
생년월일: ${year}년 ${month}월 ${day}일${hourText}
오늘 날짜: ${todayStr}

다음 형식의 JSON으로 응답해주세요:
{
  "scores": {
    "overall": 85,
    "love": 80,
    "career": 90,
    "money": 75,
    "health": 82
  },
  "messages": {
    "overall": "총운 메시지 (2-3문장)",
    "love": "애정운 메시지 (2-3문장)",
    "career": "직장운 메시지 (2-3문장)",
    "money": "재물운 메시지 (2-3문장)",
    "health": "건강운 메시지 (2-3문장)"
  },
  "lucky": {
    "color": "행운의 색",
    "numbers": [7, 14],
    "direction": "행운의 방향"
  }
}

점수는 50-100 사이의 정수로 설정하고, 메시지는 긍정적이고 구체적으로 작성해주세요.`;
    },
    
    /**
     * 띠별 운세 프롬프트 생성
     * @param {string} zodiac - 띠 ID
     * @param {string} period - 기간 (today/week/year)
     * @returns {string} - 프롬프트
     */
    generateZodiacFortunePrompt(zodiac, period = 'today') {
        const zodiacNames = {
            rat: '쥐', ox: '소', tiger: '호랑이', rabbit: '토끼',
            dragon: '용', snake: '뱀', horse: '말', sheep: '양',
            monkey: '원숭이', rooster: '닭', dog: '개', pig: '돼지'
        };
        
        const periodNames = {
            today: '오늘',
            week: '이번 주',
            year: '올해'
        };
        
        const today = new Date();
        let dateStr = '';
        if (period === 'today') {
            dateStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
        } else if (period === 'week') {
            dateStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 (이번 주)`;
        } else {
            dateStr = `${today.getFullYear()}년`;
        }
        
        return `${zodiacNames[zodiac]}띠의 ${periodNames[period]} 운세를 작성해주세요.
기간: ${dateStr}

다음 형식의 JSON으로 응답해주세요:
{
  "scores": {
    "overall": 85,
    "love": 80,
    "career": 90,
    "money": 75
  },
  "messages": {
    "overall": "총운 메시지 (2-3문장)",
    "love": "애정운 메시지 (2-3문장)",
    "career": "직장운 메시지 (2-3문장)",
    "money": "재물운 메시지 (2-3문장)"
  },
  "lucky": {
    "color": "행운의 색",
    "numbers": [7, 14]
  }
}

점수는 50-100 사이의 정수로 설정하고, 메시지는 ${zodiacNames[zodiac]}띠의 특성을 고려하여 작성해주세요.`;
    },
    
    /**
     * 별자리 운세 프롬프트 생성
     * @param {string} sign - 별자리 ID
     * @param {string} period - 기간 (today/week/month)
     * @returns {string} - 프롬프트
     */
    generateHoroscopeFortunePrompt(sign, period = 'today') {
        const signNames = {
            aries: '양자리', taurus: '황소자리', gemini: '쌍둥이자리', cancer: '게자리',
            leo: '사자자리', virgo: '처녀자리', libra: '천칭자리', scorpio: '전갈자리',
            sagittarius: '사수자리', capricorn: '염소자리', aquarius: '물병자리', pisces: '물고기자리'
        };
        
        const periodNames = {
            today: '오늘',
            week: '이번 주',
            month: '이번 달'
        };
        
        const today = new Date();
        let dateStr = '';
        if (period === 'today') {
            dateStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
        } else if (period === 'week') {
            dateStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 (이번 주)`;
        } else {
            dateStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월`;
        }
        
        return `${signNames[sign]}의 ${periodNames[period]} 운세를 작성해주세요.
기간: ${dateStr}

다음 형식의 JSON으로 응답해주세요:
{
  "scores": {
    "overall": 85,
    "love": 80,
    "career": 90,
    "money": 75
  },
  "messages": {
    "overall": "총운 메시지 (2-3문장)",
    "love": "애정운 메시지 (2-3문장)",
    "career": "직장운 메시지 (2-3문장)",
    "money": "재물운 메시지 (2-3문장)"
  },
  "lucky": {
    "color": "행운의 색",
    "numbers": [7, 14]
  }
}

점수는 50-100 사이의 정수로 설정하고, 메시지는 ${signNames[sign]}의 특성을 고려하여 작성해주세요.`;
    }
};

// =====================================================
// 캐시 관리 (LocalStorage)
// =====================================================
const FortuneCache = {
    PREFIX: 'fortune_maru_',
    
    /**
     * 오늘 날짜 키 생성
     * @param {string} type - 운세 타입 (daily/zodiac/horoscope)
     * @param {string} key - 추가 키 (띠, 별자리, 생년월일 등)
     * @param {string} period - 기간 (today/week/month/year)
     * @returns {string} - 캐시 키
     */
    getCacheKey(type, key, period = 'today') {
        const today = new Date();
        const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        return `${this.PREFIX}${type}_${key}_${period}_${dateKey}`;
    },
    
    /**
     * 캐시에서 데이터 가져오기
     * @param {string} cacheKey - 캐시 키
     * @returns {Object|null} - 캐시된 데이터 또는 null
     */
    get(cacheKey) {
        try {
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
                const data = JSON.parse(cached);
                // 오늘 날짜인지 확인
                const today = new Date();
                const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
                if (data.date === todayKey) {
                    console.log(`[FortuneCache] ✅ 캐시 히트: ${cacheKey} (날짜: ${data.date})`);
                    return data.data;
                } else {
                    console.log(`[FortuneCache] ⚠️ 캐시 만료: ${cacheKey} (캐시 날짜: ${data.date}, 오늘: ${todayKey})`);
                    // 만료된 캐시 삭제
                    localStorage.removeItem(cacheKey);
                }
            } else {
                console.log(`[FortuneCache] ❌ 캐시 미스: ${cacheKey}`);
            }
            return null;
        } catch (error) {
            console.error('[FortuneCache] 캐시 읽기 오류:', error, '키:', cacheKey);
            return null;
        }
    },
    
    /**
     * 캐시에 데이터 저장
     * @param {string} cacheKey - 캐시 키
     * @param {Object} data - 저장할 데이터
     */
    set(cacheKey, data) {
        try {
            const today = new Date();
            const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            const cacheData = {
                date: todayKey,
                data: data,
                timestamp: Date.now()
            };
            localStorage.setItem(cacheKey, JSON.stringify(cacheData));
            console.log(`[FortuneCache] ✅ 캐시 저장 완료: ${cacheKey} (날짜: ${todayKey})`);
        } catch (error) {
            console.error('[FortuneCache] 캐시 저장 오류:', error, '키:', cacheKey);
            // LocalStorage 용량 초과 시 오래된 캐시 정리 시도
            if (error.name === 'QuotaExceededError') {
                console.warn('[FortuneCache] LocalStorage 용량 초과. 오래된 캐시 정리 중...');
                this.cleanup();
            }
        }
    },
    
    /**
     * 오래된 캐시 정리 (30일 이상)
     */
    cleanup() {
        try {
            const keys = Object.keys(localStorage);
            const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
            
            keys.forEach(key => {
                if (key.startsWith(this.PREFIX)) {
                    try {
                        const data = JSON.parse(localStorage.getItem(key));
                        if (data.timestamp && data.timestamp < thirtyDaysAgo) {
                            localStorage.removeItem(key);
                        }
                    } catch (e) {
                        // 파싱 오류 시 삭제
                        localStorage.removeItem(key);
                    }
                }
            });
        } catch (error) {
            console.error('캐시 정리 오류:', error);
        }
    },
    
    /**
     * 자정 체크 및 자동 갱신
     */
    checkMidnight() {
        const now = new Date();
        const lastCheck = localStorage.getItem(`${this.PREFIX}last_midnight_check`);
        const lastCheckTime = lastCheck ? parseInt(lastCheck) : 0;
        
        // 마지막 체크가 자정 이후인지 확인
        const lastCheckDate = new Date(lastCheckTime);
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const lastCheckDay = new Date(lastCheckDate.getFullYear(), lastCheckDate.getMonth(), lastCheckDate.getDate());
        
        // 날짜가 바뀌었으면 캐시 초기화
        if (lastCheckDay.getTime() < today.getTime()) {
            // 오늘 날짜가 아닌 모든 캐시 삭제
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.PREFIX) && !key.includes('last_midnight_check')) {
                    try {
                        const data = JSON.parse(localStorage.getItem(key));
                        const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
                        if (data.date !== todayKey) {
                            localStorage.removeItem(key);
                        }
                    } catch (e) {
                        localStorage.removeItem(key);
                    }
                }
            });
            
            // 마지막 체크 시간 업데이트
            localStorage.setItem(`${this.PREFIX}last_midnight_check`, String(Date.now()));
        }
    }
};

// =====================================================
// 운세 생성기 (Gemini API 사용)
// =====================================================
const GeminiFortuneGenerator = {
    /**
     * 오늘의 운세 생성 (Gemini API)
     * @param {number} year - 출생년도
     * @param {number} month - 출생월
     * @param {number} day - 출생일
     * @param {string} hour - 시간 (선택)
     * @returns {Promise<Object>} - 운세 결과
     */
    async generateDailyFortune(year, month, day, hour = '') {
        console.log('[Gemini API] generateDailyFortune 호출됨', { year, month, day, hour });
        const cacheKey = FortuneCache.getCacheKey('daily', `${year}-${month}-${day}-${hour}`, 'today');
        console.log('[Gemini API] 캐시 키:', cacheKey);
        
        // 캐시 확인
        const cached = FortuneCache.get(cacheKey);
        if (cached) {
            console.log('[Gemini API] ✅ 캐시된 데이터 사용 (API 호출 없음)');
            return cached;
        }
        
        console.log('[Gemini API] ❌ 캐시 없음 - 새로운 API 호출 필요');
        
        // API 호출 전에 한 번 더 캐시 확인 (동시 요청 방지)
        const cachedAgain = FortuneCache.get(cacheKey);
        if (cachedAgain) {
            console.log('[Gemini API] ✅ 동시 요청 중 캐시 발견 - 캐시된 데이터 사용');
            return cachedAgain;
        }
        
        // 로딩 표시
        if (window.Components && window.Components.LoadingOverlay) {
            Components.LoadingOverlay.show();
        }
        
        try {
            // 프롬프트 생성
            const prompt = GeminiAPI.generateDailyFortunePrompt(year, month, day, hour);
            
            // API 호출
            const response = await GeminiAPI.callAPI(prompt);
            
            // JSON 파싱 (마크다운 코드 블록 제거)
            let jsonStr = response.trim();
            // 마크다운 코드 블록 제거
            jsonStr = jsonStr.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            // JSON 객체만 추출 (중괄호로 시작하고 끝나는 부분)
            const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                jsonStr = jsonMatch[0];
            }
            
            const fortuneData = JSON.parse(jsonStr);
            
            // 필수 필드 검증
            if (!fortuneData.scores || !fortuneData.messages || !fortuneData.lucky) {
                throw new Error('API 응답 형식이 올바르지 않습니다.');
            }
            
            // 결과 포맷팅
            const zodiacId = FortuneMaru.utils.getZodiacByYear(year);
            const horoscopeId = FortuneMaru.utils.getHoroscopeByDate(month, day);
            
            const result = {
                date: FortuneMaru.utils.getTodayString(),
                birthInfo: { year, month, day, hour },
                zodiac: (window.FortuneData && window.FortuneData.zodiacBase) ? 
                        window.FortuneData.zodiacBase[zodiacId] : 
                        { name: '띠', element: '', personality: '' },
                horoscope: (window.FortuneData && window.FortuneData.horoscopeBase) ? 
                          window.FortuneData.horoscopeBase[horoscopeId] : 
                          { name: '별자리', element: '', planet: '', symbol: '' },
                scores: fortuneData.scores,
                messages: fortuneData.messages,
                lucky: fortuneData.lucky
            };
            
            // 캐시 저장 (중요: API 호출 후 반드시 저장)
            FortuneCache.set(cacheKey, result);
            console.log('[Gemini API] ✅ 캐시 저장 완료:', cacheKey);
            
            return result;
        } catch (error) {
            console.error('운세 생성 오류:', error);
            
            // 405 오류: Netlify Function이 없는 경우 (로컬 개발 환경)
            if (error.message && error.message.includes('NETLIFY_FUNCTION_UNAVAILABLE')) {
                const isLocal = GeminiAPI.isLocalDevelopment();
                if (isLocal) {
                    console.info('[Gemini API] ✅ 로컬 개발 환경: 기존 고정 데이터 생성기를 사용합니다.');
                    console.info('[Gemini API] ℹ️  이것은 정상적인 동작입니다. 프로덕션(Netlify)에서는 API가 정상 작동합니다.');
                } else {
                    console.error('[Gemini API] ❌ 프로덕션 환경에서 Netlify Function 오류!');
                }
                if (window.FortuneGenerator) {
                    const fallbackResult = window.FortuneGenerator.generateDailyFortune(year, month, day, hour);
                    FortuneCache.set(cacheKey, fallbackResult);
                    return fallbackResult;
                }
            }
            
            // 429 오류(할당량 초과) 또는 API 오류 시 기존 고정 데이터 생성기로 fallback
            if (error.message && (error.message.includes('429') || error.message.includes('quota') || error.message.includes('limit') || error.message.includes('API_QUOTA_EXCEEDED'))) {
                console.warn('[Gemini API] ⚠️ API 할당량 초과. 기존 고정 데이터 생성기로 fallback합니다.');
                if (window.FortuneGenerator) {
                    const fallbackResult = window.FortuneGenerator.generateDailyFortune(year, month, day, hour);
                    // fallback 결과도 캐시에 저장 (API 오류 방지)
                    FortuneCache.set(cacheKey, fallbackResult);
                    console.log('[Gemini API] ✅ Fallback 데이터 사용 중 (고정 데이터)');
                    return fallbackResult;
                }
            }
            
            throw error;
        } finally {
            // 로딩 숨김
            if (window.Components && window.Components.LoadingOverlay) {
                Components.LoadingOverlay.hide();
            }
        }
    },
    
    /**
     * 띠별 운세 생성 (Gemini API)
     * @param {string} zodiac - 띠 ID
     * @param {string} period - 기간 (today/week/year)
     * @returns {Promise<Object>} - 운세 결과
     */
    async generateZodiacFortune(zodiac, period = 'today') {
        console.log('[Gemini API] generateZodiacFortune 호출됨', { zodiac, period });
        const cacheKey = FortuneCache.getCacheKey('zodiac', zodiac, period);
        console.log('[Gemini API] 캐시 키:', cacheKey);
        
        // 캐시 확인
        const cached = FortuneCache.get(cacheKey);
        if (cached) {
            console.log('[Gemini API] ✅ 캐시된 데이터 사용 (API 호출 없음)');
            return cached;
        }
        
        console.log('[Gemini API] ❌ 캐시 없음 - 새로운 API 호출 필요');
        
        // API 호출 전에 한 번 더 캐시 확인 (동시 요청 방지)
        const cachedAgain = FortuneCache.get(cacheKey);
        if (cachedAgain) {
            console.log('[Gemini API] ✅ 동시 요청 중 캐시 발견 - 캐시된 데이터 사용');
            return cachedAgain;
        }
        
        // 로딩 표시
        if (window.Components && window.Components.LoadingOverlay) {
            Components.LoadingOverlay.show();
        }
        
        try {
            // 프롬프트 생성
            const prompt = GeminiAPI.generateZodiacFortunePrompt(zodiac, period);
            
            // API 호출
            const response = await GeminiAPI.callAPI(prompt);
            
            // JSON 파싱
            let jsonStr = response.trim();
            // 마크다운 코드 블록 제거
            jsonStr = jsonStr.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            // JSON 객체만 추출
            const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                jsonStr = jsonMatch[0];
            }
            
            const fortuneData = JSON.parse(jsonStr);
            
            // 필수 필드 검증
            if (!fortuneData.scores || !fortuneData.messages || !fortuneData.lucky) {
                throw new Error('API 응답 형식이 올바르지 않습니다.');
            }
            
            // 결과 포맷팅
            const result = {
                zodiac: zodiac,
                zodiacInfo: (window.FortuneData && window.FortuneData.zodiacBase) ? 
                           window.FortuneData.zodiacBase[zodiac] : 
                           { name: '띠', element: '', personality: '' },
                period: period,
                periodStr: period === 'today' ? FortuneMaru.utils.getTodayString() : 
                          period === 'week' ? FortuneMaru.utils.getWeekString() : 
                          FortuneMaru.utils.getYearString(),
                scores: fortuneData.scores,
                messages: fortuneData.messages,
                lucky: fortuneData.lucky
            };
            
            // 캐시 저장 (중요: API 호출 후 반드시 저장)
            FortuneCache.set(cacheKey, result);
            console.log('[Gemini API] ✅ 캐시 저장 완료:', cacheKey);
            
            return result;
        } catch (error) {
            console.error('띠별 운세 생성 오류:', error);
            
            // 405 오류: Netlify Function이 없는 경우 (로컬 개발 환경)
            if (error.message && error.message.includes('NETLIFY_FUNCTION_UNAVAILABLE')) {
                const isLocal = GeminiAPI.isLocalDevelopment();
                if (isLocal) {
                    console.info('[Gemini API] ✅ 로컬 개발 환경: 기존 고정 데이터 생성기를 사용합니다.');
                    console.info('[Gemini API] ℹ️  이것은 정상적인 동작입니다. 프로덕션(Netlify)에서는 API가 정상 작동합니다.');
                } else {
                    console.error('[Gemini API] ❌ 프로덕션 환경에서 Netlify Function 오류!');
                }
                if (window.FortuneGenerator) {
                    const fallbackResult = window.FortuneGenerator.generateZodiacFortune(zodiac, period);
                    FortuneCache.set(cacheKey, fallbackResult);
                    return fallbackResult;
                }
            }
            
            // 429 오류(할당량 초과) 또는 API 오류 시 기존 고정 데이터 생성기로 fallback
            if (error.message && (error.message.includes('429') || error.message.includes('quota') || error.message.includes('limit') || error.message.includes('API_QUOTA_EXCEEDED'))) {
                console.warn('[Gemini API] ⚠️ API 할당량 초과. 기존 고정 데이터 생성기로 fallback합니다.');
                if (window.FortuneGenerator) {
                    const fallbackResult = window.FortuneGenerator.generateZodiacFortune(zodiac, period);
                    // fallback 결과도 캐시에 저장
                    FortuneCache.set(cacheKey, fallbackResult);
                    console.log('[Gemini API] ✅ Fallback 데이터 사용 중 (고정 데이터)');
                    return fallbackResult;
                }
            }
            
            throw error;
        } finally {
            // 로딩 숨김
            if (window.Components && window.Components.LoadingOverlay) {
                Components.LoadingOverlay.hide();
            }
        }
    },
    
    /**
     * 별자리 운세 생성 (Gemini API)
     * @param {string} sign - 별자리 ID
     * @param {string} period - 기간 (today/week/month)
     * @returns {Promise<Object>} - 운세 결과
     */
    async generateHoroscopeFortune(sign, period = 'today') {
        console.log('[Gemini API] generateHoroscopeFortune 호출됨', { sign, period });
        const cacheKey = FortuneCache.getCacheKey('horoscope', sign, period);
        console.log('[Gemini API] 캐시 키:', cacheKey);
        
        // 캐시 확인
        const cached = FortuneCache.get(cacheKey);
        if (cached) {
            console.log('[Gemini API] ✅ 캐시된 데이터 사용 (API 호출 없음)');
            return cached;
        }
        
        console.log('[Gemini API] ❌ 캐시 없음 - 새로운 API 호출 필요');
        
        // API 호출 전에 한 번 더 캐시 확인 (동시 요청 방지)
        const cachedAgain = FortuneCache.get(cacheKey);
        if (cachedAgain) {
            console.log('[Gemini API] ✅ 동시 요청 중 캐시 발견 - 캐시된 데이터 사용');
            return cachedAgain;
        }
        
        // 로딩 표시
        if (window.Components && window.Components.LoadingOverlay) {
            Components.LoadingOverlay.show();
        }
        
        try {
            // 프롬프트 생성
            const prompt = GeminiAPI.generateHoroscopeFortunePrompt(sign, period);
            
            // API 호출
            const response = await GeminiAPI.callAPI(prompt);
            
            // JSON 파싱
            let jsonStr = response.trim();
            // 마크다운 코드 블록 제거
            jsonStr = jsonStr.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            // JSON 객체만 추출
            const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                jsonStr = jsonMatch[0];
            }
            
            const fortuneData = JSON.parse(jsonStr);
            
            // 필수 필드 검증
            if (!fortuneData.scores || !fortuneData.messages || !fortuneData.lucky) {
                throw new Error('API 응답 형식이 올바르지 않습니다.');
            }
            
            // 결과 포맷팅
            const result = {
                sign: sign,
                signInfo: (window.FortuneData && window.FortuneData.horoscopeBase) ? 
                         window.FortuneData.horoscopeBase[sign] : 
                         { name: '별자리', element: '', planet: '', symbol: '' },
                period: period,
                periodStr: period === 'today' ? FortuneMaru.utils.getTodayString() : 
                          period === 'week' ? FortuneMaru.utils.getWeekString() : 
                          FortuneMaru.utils.getMonthString(),
                scores: fortuneData.scores,
                messages: fortuneData.messages,
                lucky: fortuneData.lucky
            };
            
            // 캐시 저장 (중요: API 호출 후 반드시 저장)
            FortuneCache.set(cacheKey, result);
            console.log('[Gemini API] ✅ 캐시 저장 완료:', cacheKey);
            
            return result;
        } catch (error) {
            console.error('별자리 운세 생성 오류:', error);
            
            // 405 오류: Netlify Function이 없는 경우 (로컬 개발 환경)
            if (error.message && error.message.includes('NETLIFY_FUNCTION_UNAVAILABLE')) {
                const isLocal = GeminiAPI.isLocalDevelopment();
                if (isLocal) {
                    console.info('[Gemini API] ✅ 로컬 개발 환경: 기존 고정 데이터 생성기를 사용합니다.');
                    console.info('[Gemini API] ℹ️  이것은 정상적인 동작입니다. 프로덕션(Netlify)에서는 API가 정상 작동합니다.');
                } else {
                    console.error('[Gemini API] ❌ 프로덕션 환경에서 Netlify Function 오류!');
                }
                if (window.FortuneGenerator) {
                    const fallbackResult = window.FortuneGenerator.generateHoroscopeFortune(sign, period);
                    FortuneCache.set(cacheKey, fallbackResult);
                    return fallbackResult;
                }
            }
            
            // 429 오류(할당량 초과) 또는 API 오류 시 기존 고정 데이터 생성기로 fallback
            if (error.message && (error.message.includes('429') || error.message.includes('quota') || error.message.includes('limit') || error.message.includes('API_QUOTA_EXCEEDED'))) {
                console.warn('[Gemini API] ⚠️ API 할당량 초과. 기존 고정 데이터 생성기로 fallback합니다.');
                if (window.FortuneGenerator) {
                    const fallbackResult = window.FortuneGenerator.generateHoroscopeFortune(sign, period);
                    // fallback 결과도 캐시에 저장
                    FortuneCache.set(cacheKey, fallbackResult);
                    console.log('[Gemini API] ✅ Fallback 데이터 사용 중 (고정 데이터)');
                    return fallbackResult;
                }
            }
            
            throw error;
        } finally {
            // 로딩 숨김
            if (window.Components && window.Components.LoadingOverlay) {
                Components.LoadingOverlay.hide();
            }
        }
    }
};

// =====================================================
// 초기화
// =====================================================
// 페이지 로드 시 자정 체크 및 캐시 정리
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        console.log('[Gemini API] 모듈 로드 완료');
        FortuneCache.checkMidnight();
        FortuneCache.cleanup();
        
        // 1분마다 자정 체크 (자정 이후 자동 갱신)
        setInterval(() => {
            FortuneCache.checkMidnight();
        }, 60000); // 1분
    });
    
    // 즉시 실행 (DOMContentLoaded 전에도)
    console.log('[Gemini API] 스크립트 로드됨');
}

// =====================================================
// 꿈해몽 생성기
// =====================================================
const GeminiDreamGenerator = {
    /**
     * 꿈해몽 생성
     * @param {string} keyword - 꿈 키워드
     * @returns {Promise<Object>} - 꿈해몽 결과
     */
    async generateDreamInterpretation(keyword) {
        const cacheKey = `dream_${keyword.toLowerCase().trim()}`;
        
        // 캐시 확인 (영구 캐시 - 같은 키워드는 같은 결과)
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
            try {
                const data = JSON.parse(cached);
                console.log('[Gemini API] 캐시된 꿈해몽 데이터 사용');
                return data;
            } catch (e) {
                console.warn('[Gemini API] 캐시 파싱 오류:', e);
            }
        }
        
        console.log('[Gemini API] 새로운 꿈해몽 API 호출');
        
        // 로딩 표시
        if (window.Components && window.Components.LoadingOverlay) {
            Components.LoadingOverlay.show();
        }
        
        try {
            const prompt = this.generateDreamPrompt(keyword);
            const response = await GeminiAPI.callAPI(prompt);
            
            // JSON 파싱
            let jsonStr = response.trim();
            jsonStr = jsonStr.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                jsonStr = jsonMatch[0];
            }
            
            const dreamData = JSON.parse(jsonStr);
            
            // 필수 필드 검증
            if (!dreamData.meaning || !dreamData.interpretations) {
                throw new Error('API 응답 형식이 올바르지 않습니다.');
            }
            
            // 결과 포맷팅
            const result = {
                key: keyword,
                category: dreamData.category || '기타',
                icon: dreamData.icon || '🌙',
                meaning: dreamData.meaning,
                interpretations: {
                    general: dreamData.interpretations.general || dreamData.meaning,
                    details: dreamData.interpretations.details || []
                },
                luckyColor: dreamData.luckyColor || '보라',
                luckyNumber: dreamData.luckyNumber || 7
            };
            
            // 캐시 저장 (영구 캐시)
            try {
                localStorage.setItem(cacheKey, JSON.stringify(result));
            } catch (e) {
                console.warn('[Gemini API] 캐시 저장 실패:', e);
            }
            
            return result;
        } catch (error) {
            console.error('꿈해몽 생성 오류:', error);
            
            // 405 오류: Netlify Function이 없는 경우 (로컬 개발 환경)
            if (error.message && error.message.includes('NETLIFY_FUNCTION_UNAVAILABLE')) {
                const isLocal = GeminiAPI.isLocalDevelopment();
                if (isLocal) {
                    console.info('[Gemini API] ✅ 로컬 개발 환경: 기존 데이터베이스를 사용합니다.');
                }
                throw error; // 상위에서 fallback 처리
            }
            
            // 429 오류(할당량 초과) 또는 API 오류 시 fallback
            if (error.message && (error.message.includes('429') || error.message.includes('quota') || error.message.includes('limit') || error.message.includes('API_QUOTA_EXCEEDED'))) {
                console.warn('[Gemini API] ⚠️ API 할당량 초과. 기존 데이터베이스로 fallback합니다.');
                throw error; // 상위에서 fallback 처리
            }
            
            throw error;
        } finally {
            if (window.Components && window.Components.LoadingOverlay) {
                Components.LoadingOverlay.hide();
            }
        }
    },
    
    /**
     * 꿈해몽 프롬프트 생성
     * @param {string} keyword - 꿈 키워드
     * @returns {string} - 프롬프트
     */
    generateDreamPrompt(keyword) {
        return `"${keyword}"에 대한 꿈해몽을 작성해주세요.

다음 형식의 JSON으로 응답해주세요:
{
  "category": "카테고리 (동물/자연/상황/행동/물건/장소/사람/행사/기타 중 하나)",
  "icon": "이모지 하나 (예: 🐷, 💧, 🔥 등)",
  "meaning": "기본 해석 (2-3문장으로 간단히 설명)",
  "interpretations": {
    "general": "상세 설명 (3-4문장으로 자세히 설명)",
    "details": [
      {
        "scenario": "상황 1 (예: '돼지를 보는 꿈')",
        "meaning": "해석 1 (2-3문장)"
      },
      {
        "scenario": "상황 2",
        "meaning": "해석 2"
      },
      {
        "scenario": "상황 3",
        "meaning": "해석 3"
      },
      {
        "scenario": "상황 4",
        "meaning": "해석 4"
      }
    ]
  },
  "luckyColor": "행운의 색 (한 단어)",
  "luckyNumber": 7
}

한국 전통 꿈해몽의 관점에서 작성하고, 긍정적이면서도 현실적인 해석을 제공해주세요. details 배열에는 4가지 상황별 해석을 포함해주세요.`;
    }
};

// 전역 내보내기
window.GeminiAPI = GeminiAPI;
window.FortuneCache = FortuneCache;
window.GeminiFortuneGenerator = GeminiFortuneGenerator;
window.GeminiDreamGenerator = GeminiDreamGenerator;

// 즉시 실행 로그 (스크립트 로드 확인용)
console.log('[Gemini API] ✅ gemini-api.js 파일 로드 완료');
console.log('[Gemini API] GeminiAPI 객체:', typeof GeminiAPI !== 'undefined' ? '✅ 존재' : '❌ 없음');
console.log('[Gemini API] GeminiFortuneGenerator 객체:', typeof GeminiFortuneGenerator !== 'undefined' ? '✅ 존재' : '❌ 없음');

