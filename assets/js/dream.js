/**
 * 운세마루 - 꿈해몽 모듈 (dream.js)
 * 
 * 역할:
 * - 꿈 키워드 검색
 * - 사전 정의된 키워드 매칭
 * - 고정 텍스트 출력
 * 
 * 특징:
 * - 키워드 기반 검색
 * - 연관 키워드 지원
 * - 인기 검색어 제공
 */

// =====================================================
// 꿈해몽 데이터
// =====================================================
const DreamData = {
    // 꿈 해석 데이터베이스
    dreams: {
        // 동물
        돼지: {
            keywords: ['돼지', '멧돼지', '새끼돼지', '돼지고기'],
            category: '동물',
            icon: '🐷',
            meaning: '재물운과 풍요를 상징합니다. 돼지가 나오는 꿈은 대체로 길몽으로 금전적 행운이 찾아올 수 있습니다.',
            interpretations: {
                general: '돼지는 재물, 복, 다산을 상징합니다. 돼지 꿈은 대부분 좋은 의미를 가지고 있어 금전적인 행운이나 사업 번창을 암시합니다.',
                details: [
                    { scenario: '살찐 돼지를 보는 꿈', meaning: '큰 재물이 들어올 징조입니다. 사업이나 투자에서 좋은 성과가 기대됩니다.' },
                    { scenario: '돼지가 집으로 들어오는 꿈', meaning: '재물이 집안으로 들어온다는 것을 의미합니다. 예상치 못한 수입이 있을 수 있습니다.' },
                    { scenario: '돼지를 안는 꿈', meaning: '재물을 얻거나 귀한 자녀를 얻을 수 있다는 길몽입니다.' },
                    { scenario: '돼지가 도망가는 꿈', meaning: '재물이 빠져나갈 수 있으니 지출에 주의하세요.' }
                ]
            },
            luckyColor: '금색',
            luckyNumber: 8
        },
        
        뱀: {
            keywords: ['뱀', '구렁이', '독사', '비단뱀'],
            category: '동물',
            icon: '🐍',
            meaning: '지혜와 변화를 상징합니다. 뱀꿈은 해몽에 따라 길흉이 다르지만 대체로 재물운이나 건강과 관련됩니다.',
            interpretations: {
                general: '뱀은 지혜, 재생, 치유를 상징하며 동시에 위험이나 배신을 나타낼 수도 있습니다. 꿈의 상황에 따라 해석이 달라집니다.',
                details: [
                    { scenario: '큰 뱀이 집으로 들어오는 꿈', meaning: '재물이 들어오거나 귀인을 만날 수 있습니다.' },
                    { scenario: '뱀에게 물리는 꿈', meaning: '뜻밖의 행운이나 재물을 얻을 수 있습니다. 복권 구매를 고려해 보세요.' },
                    { scenario: '뱀을 죽이는 꿈', meaning: '어려운 상황을 극복하고 승리할 것을 암시합니다.' },
                    { scenario: '뱀이 도망가는 꿈', meaning: '기회를 놓칠 수 있으니 주의하세요.' }
                ]
            },
            luckyColor: '녹색',
            luckyNumber: 6
        },
        
        물: {
            keywords: ['물', '강물', '바다', '호수', '비', '홍수', '물놀이'],
            category: '자연',
            icon: '💧',
            meaning: '감정과 무의식을 상징합니다. 맑은 물은 행운을, 탁한 물은 어려움을 나타낼 수 있습니다.',
            interpretations: {
                general: '물은 감정, 정화, 재생을 상징합니다. 물의 상태에 따라 현재 감정 상태나 앞으로의 운세를 나타냅니다.',
                details: [
                    { scenario: '맑은 물을 마시는 꿈', meaning: '건강운이 좋아지고 정신적으로 맑아질 것을 암시합니다.' },
                    { scenario: '물에 빠지는 꿈', meaning: '감정적으로 압도당하는 상황이 올 수 있지만, 결국 극복할 것입니다.' },
                    { scenario: '홍수가 나는 꿈', meaning: '큰 변화가 올 수 있습니다. 좋은 변화일 가능성이 높습니다.' },
                    { scenario: '탁한 물을 보는 꿈', meaning: '마음에 걱정거리가 있을 수 있습니다. 정리가 필요해요.' }
                ]
            },
            luckyColor: '파랑',
            luckyNumber: 3
        },
        
        불: {
            keywords: ['불', '화재', '불꽃', '횃불', '모닥불', '타오르다'],
            category: '자연',
            icon: '🔥',
            meaning: '열정과 변화를 상징합니다. 불의 상태에 따라 성공이나 주의가 필요함을 나타냅니다.',
            interpretations: {
                general: '불은 열정, 에너지, 변화를 상징합니다. 통제된 불은 좋은 징조이고, 통제 불능의 불은 주의가 필요함을 나타냅니다.',
                details: [
                    { scenario: '집에 불이 나는 꿈', meaning: '역설적으로 좋은 꿈입니다. 가정에 좋은 일이 생길 수 있습니다.' },
                    { scenario: '불을 피우는 꿈', meaning: '새로운 시작이나 열정적인 프로젝트가 시작될 수 있습니다.' },
                    { scenario: '불을 끄는 꿈', meaning: '문제를 해결하거나 갈등을 끝낼 수 있습니다.' },
                    { scenario: '불에 타는 꿈', meaning: '변화의 시기가 올 수 있습니다. 새로운 자아로 태어날 준비를 하세요.' }
                ]
            },
            luckyColor: '빨강',
            luckyNumber: 7
        },
        
        죽음: {
            keywords: ['죽음', '죽다', '장례', '무덤', '관', '시체'],
            category: '상황',
            icon: '⚰️',
            meaning: '끝과 새로운 시작을 상징합니다. 죽음의 꿈은 대부분 새로운 시작이나 변화를 의미하는 길몽입니다.',
            interpretations: {
                general: '꿈에서의 죽음은 실제 죽음이 아닌 변화와 재탄생을 의미합니다. 한 단계가 끝나고 새로운 장이 시작됨을 나타냅니다.',
                details: [
                    { scenario: '자신이 죽는 꿈', meaning: '인생의 새로운 장이 열립니다. 큰 변화나 성장이 예상됩니다.' },
                    { scenario: '가족이 죽는 꿈', meaning: '그 사람과의 관계에 변화가 올 수 있습니다. 대부분 좋은 방향입니다.' },
                    { scenario: '죽은 사람이 살아나는 꿈', meaning: '과거의 일이 해결되거나 잊었던 기회가 다시 찾아올 수 있습니다.' },
                    { scenario: '장례식에 참석하는 꿈', meaning: '한 시기의 마무리를 의미합니다. 새 출발을 준비하세요.' }
                ]
            },
            luckyColor: '흰색',
            luckyNumber: 9
        },
        
        비행: {
            keywords: ['비행', '날다', '하늘', '비행기', '새처럼 날다'],
            category: '행동',
            icon: '✈️',
            meaning: '자유와 상승을 상징합니다. 날아오르는 꿈은 목표 달성이나 성공을 암시합니다.',
            interpretations: {
                general: '하늘을 나는 꿈은 자유, 성취, 잠재력의 발현을 의미합니다. 높이 날수록 큰 성공을 암시합니다.',
                details: [
                    { scenario: '자유롭게 하늘을 나는 꿈', meaning: '제약에서 벗어나 자유를 얻을 것입니다. 목표가 이루어질 조짐입니다.' },
                    { scenario: '비행기를 타는 꿈', meaning: '새로운 여행이나 변화가 있을 수 있습니다. 승진이나 발전의 가능성도 있어요.' },
                    { scenario: '날다가 떨어지는 꿈', meaning: '목표 달성 과정에서 어려움이 있을 수 있지만 극복할 수 있습니다.' },
                    { scenario: '새처럼 나는 꿈', meaning: '창의적인 아이디어가 성공으로 이어질 수 있습니다.' }
                ]
            },
            luckyColor: '하늘색',
            luckyNumber: 1
        },
        
        돈: {
            keywords: ['돈', '현금', '지폐', '동전', '부자', '돈다발'],
            category: '물건',
            icon: '💰',
            meaning: '가치와 자기 worth를 상징합니다. 돈을 얻는 꿈은 반드시 재물운만을 의미하지는 않습니다.',
            interpretations: {
                general: '꿈에서의 돈은 물질적 풍요뿐 아니라 자기가치, 에너지, 힘을 상징합니다.',
                details: [
                    { scenario: '돈을 줍는 꿈', meaning: '뜻밖의 행운이나 기회가 찾아올 수 있습니다.' },
                    { scenario: '돈을 잃어버리는 꿈', meaning: '실제로는 좋은 꿈입니다. 걱정했던 일이 해결될 수 있어요.' },
                    { scenario: '돈을 세는 꿈', meaning: '재정 상태를 점검해야 할 때입니다. 계획적인 관리가 필요해요.' },
                    { scenario: '돈을 받는 꿈', meaning: '인정이나 보상을 받을 수 있습니다. 노력의 결실을 볼 때입니다.' }
                ]
            },
            luckyColor: '금색',
            luckyNumber: 4
        },
        
        이빨: {
            keywords: ['이빨', '이', '치아', '빠지다', '부러지다'],
            category: '신체',
            icon: '🦷',
            meaning: '자신감과 소통을 상징합니다. 이빨 꿈은 건강이나 대인관계와 관련될 수 있습니다.',
            interpretations: {
                general: '이빨은 자신감, 외모, 소통 능력을 상징합니다. 이빨이 빠지는 꿈은 불안감의 표현일 수 있습니다.',
                details: [
                    { scenario: '이빨이 빠지는 꿈', meaning: '변화의 시기가 왔습니다. 새로운 것이 시작될 수 있어요.' },
                    { scenario: '이빨이 흔들리는 꿈', meaning: '결정해야 할 일이 있을 수 있습니다. 신중하게 선택하세요.' },
                    { scenario: '새 이빨이 나는 꿈', meaning: '새로운 기회나 능력이 생길 것입니다.' },
                    { scenario: '이빨이 부러지는 꿈', meaning: '자존심이 상할 일이 있을 수 있지만 회복할 것입니다.' }
                ]
            },
            luckyColor: '흰색',
            luckyNumber: 2
        },
        
        결혼: {
            keywords: ['결혼', '웨딩', '신부', '신랑', '결혼식', '약혼'],
            category: '행사',
            icon: '💒',
            meaning: '결합과 새로운 단계를 상징합니다. 결혼 꿈은 변화와 성장을 나타냅니다.',
            interpretations: {
                general: '결혼 꿈은 두 가지 측면의 통합, 새로운 시작, 책임감의 증가를 의미합니다.',
                details: [
                    { scenario: '자신이 결혼하는 꿈', meaning: '인생의 새로운 장이 열립니다. 중요한 결정이나 변화가 있을 수 있어요.' },
                    { scenario: '다른 사람의 결혼식에 참석하는 꿈', meaning: '주변에 좋은 소식이 있을 수 있습니다.' },
                    { scenario: '결혼식이 엉망이 되는 꿈', meaning: '계획에 차질이 생길 수 있지만 결국 잘 해결될 것입니다.' },
                    { scenario: '웨딩드레스를 입는 꿈', meaning: '새로운 시작이나 변화가 가까이 왔습니다.' }
                ]
            },
            luckyColor: '흰색',
            luckyNumber: 2
        },
        
        아기: {
            keywords: ['아기', '아이', '신생아', '임신', '출산', '갓난아기'],
            category: '사람',
            icon: '👶',
            meaning: '새로운 시작과 순수함을 상징합니다. 아기 꿈은 새 프로젝트나 아이디어를 나타낼 수 있습니다.',
            interpretations: {
                general: '아기는 새로운 시작, 무한한 가능성, 창의성을 상징합니다. 새로운 프로젝트나 관계의 시작을 의미할 수 있습니다.',
                details: [
                    { scenario: '아기를 안는 꿈', meaning: '새로운 기회나 책임이 주어질 수 있습니다.' },
                    { scenario: '아기가 우는 꿈', meaning: '관심이 필요한 일이 있습니다. 무시하지 마세요.' },
                    { scenario: '아기를 낳는 꿈', meaning: '창의적인 프로젝트가 결실을 맺거나 새로운 시작이 있을 것입니다.' },
                    { scenario: '아기가 웃는 꿈', meaning: '행복한 일이 생길 조짐입니다. 좋은 소식이 있을 수 있어요.' }
                ]
            },
            luckyColor: '분홍',
            luckyNumber: 5
        },
        
        호랑이: {
            keywords: ['호랑이', '범', '사자', '맹수'],
            category: '동물',
            icon: '🐅',
            meaning: '권력과 용기를 상징합니다. 호랑이 꿈은 도전이나 기회를 나타낼 수 있습니다.',
            interpretations: {
                general: '호랑이는 힘, 용기, 보호를 상징합니다. 꿈의 상황에 따라 기회나 도전을 나타냅니다.',
                details: [
                    { scenario: '호랑이를 보는 꿈', meaning: '강력한 인물을 만나거나 큰 기회가 올 수 있습니다.' },
                    { scenario: '호랑이에게 쫓기는 꿈', meaning: '해결해야 할 문제가 있지만 용기를 내면 극복할 수 있습니다.' },
                    { scenario: '호랑이를 타는 꿈', meaning: '승진이나 성공의 조짐입니다. 큰 힘을 얻을 수 있어요.' },
                    { scenario: '호랑이가 집에 들어오는 꿈', meaning: '귀한 자녀를 얻거나 집안에 경사가 있을 수 있습니다.' }
                ]
            },
            luckyColor: '주황',
            luckyNumber: 8
        },
        
        꽃: {
            keywords: ['꽃', '꽃밭', '장미', '벚꽃', '꽃다발'],
            category: '자연',
            icon: '🌸',
            meaning: '아름다움과 성장을 상징합니다. 꽃 꿈은 사랑이나 행복을 나타낼 수 있습니다.',
            interpretations: {
                general: '꽃은 아름다움, 사랑, 성취를 상징합니다. 꽃의 상태와 종류에 따라 의미가 달라집니다.',
                details: [
                    { scenario: '꽃이 피는 것을 보는 꿈', meaning: '노력이 결실을 맺을 때가 왔습니다. 좋은 일이 생길 거예요.' },
                    { scenario: '꽃다발을 받는 꿈', meaning: '사랑이나 인정을 받을 수 있습니다.' },
                    { scenario: '꽃이 시드는 꿈', meaning: '한 단계가 마무리되고 새로운 시작이 올 수 있습니다.' },
                    { scenario: '꽃밭에서 걷는 꿈', meaning: '평화롭고 행복한 시간이 찾아올 것입니다.' }
                ]
            },
            luckyColor: '분홍',
            luckyNumber: 3
        },
        
        차: {
            keywords: ['차', '자동차', '버스', '운전', '교통'],
            category: '물건',
            icon: '🚗',
            meaning: '인생의 방향과 통제력을 상징합니다. 차 꿈은 현재 삶의 진행 방향을 나타냅니다.',
            interpretations: {
                general: '차는 인생의 여정, 통제력, 이동성을 상징합니다. 운전 상태가 현재 삶의 통제력을 반영합니다.',
                details: [
                    { scenario: '새 차를 사는 꿈', meaning: '새로운 시작이나 변화가 있을 것입니다. 좋은 기회가 올 수 있어요.' },
                    { scenario: '차를 운전하는 꿈', meaning: '인생의 주도권을 쥐고 있다는 것을 의미합니다.' },
                    { scenario: '차가 고장나는 꿈', meaning: '계획에 차질이 생길 수 있으니 대비하세요.' },
                    { scenario: '차 사고가 나는 꿈', meaning: '조심해야 할 일이 있습니다. 하지만 대부분 경고의 의미입니다.' }
                ]
            },
            luckyColor: '은색',
            luckyNumber: 4
        },
        
        집: {
            keywords: ['집', '건물', '아파트', '방', '이사'],
            category: '장소',
            icon: '🏠',
            meaning: '자아와 안정을 상징합니다. 집 꿈은 내면의 상태나 가정 환경을 반영합니다.',
            interpretations: {
                general: '집은 자아, 안전, 가정을 상징합니다. 집의 상태는 현재 내면의 상태를 반영할 수 있습니다.',
                details: [
                    { scenario: '새 집으로 이사하는 꿈', meaning: '새로운 시작이나 변화가 있을 것입니다.' },
                    { scenario: '집을 청소하는 꿈', meaning: '마음을 정리할 필요가 있습니다. 정리하면 좋은 일이 생겨요.' },
                    { scenario: '집이 무너지는 꿈', meaning: '큰 변화가 올 수 있지만, 새로 시작할 기회이기도 합니다.' },
                    { scenario: '넓고 좋은 집을 보는 꿈', meaning: '재물이나 지위가 올라갈 수 있습니다.' }
                ]
            },
            luckyColor: '갈색',
            luckyNumber: 6
        },
        
        시험: {
            keywords: ['시험', '테스트', '면접', '합격', '불합격'],
            category: '상황',
            icon: '📝',
            meaning: '평가와 도전을 상징합니다. 시험 꿈은 현실에서 느끼는 압박감을 반영합니다.',
            interpretations: {
                general: '시험 꿈은 자기 평가, 도전, 불안감을 반영합니다. 현실에서의 평가 상황과 연관될 수 있습니다.',
                details: [
                    { scenario: '시험에 떨어지는 꿈', meaning: '역설적으로 좋은 결과가 있을 수 있습니다. 걱정하지 마세요.' },
                    { scenario: '시험에 합격하는 꿈', meaning: '노력이 인정받을 것입니다. 자신감을 가지세요.' },
                    { scenario: '시험 준비가 안 된 꿈', meaning: '현실에서 준비가 필요한 일이 있을 수 있습니다.' },
                    { scenario: '시험을 치르는 꿈', meaning: '현재 어떤 상황에 대한 평가를 받고 있다고 느끼고 있어요.' }
                ]
            },
            luckyColor: '파랑',
            luckyNumber: 1
        }
    },
    
    // 인기 검색어
    popularKeywords: ['돼지', '뱀', '물', '불', '죽음', '비행', '돈', '이빨', '결혼', '아기']
};

// =====================================================
// 꿈해몽 로직
// =====================================================
const DreamLogic = {
    /**
     * 키워드로 꿈 검색
     * @param {string} keyword - 검색 키워드
     * @returns {Object|null} - 검색 결과
     */
    searchDream(keyword) {
        const searchTerm = keyword.trim().toLowerCase();
        
        if (!searchTerm) {
            return null;
        }
        
        // 정확히 일치하는 키워드 찾기
        for (const [key, dream] of Object.entries(DreamData.dreams)) {
            if (dream.keywords.some(kw => kw.toLowerCase() === searchTerm)) {
                return { key, ...dream };
            }
        }
        
        // 부분 일치 찾기
        for (const [key, dream] of Object.entries(DreamData.dreams)) {
            if (dream.keywords.some(kw => kw.toLowerCase().includes(searchTerm) || searchTerm.includes(kw.toLowerCase()))) {
                return { key, ...dream };
            }
        }
        
        // 제목(key)에서 찾기
        for (const [key, dream] of Object.entries(DreamData.dreams)) {
            if (key.includes(searchTerm) || searchTerm.includes(key)) {
                return { key, ...dream };
            }
        }
        
        return null;
    },
    
    /**
     * 연관 꿈 가져오기
     * @param {string} category - 카테고리
     * @param {string} excludeKey - 제외할 키
     * @returns {Array} - 연관 꿈 목록
     */
    getRelatedDreams(category, excludeKey) {
        return Object.entries(DreamData.dreams)
            .filter(([key, dream]) => dream.category === category && key !== excludeKey)
            .slice(0, 4)
            .map(([key, dream]) => ({ key, name: key, icon: dream.icon }));
    }
};

// =====================================================
// 꿈해몽 렌더러
// =====================================================
const DreamRenderer = {
    /**
     * 검색 결과 렌더링
     * @param {Object} result - 검색 결과
     * @returns {string} - HTML 문자열
     */
    renderResult(result) {
        const detailsHtml = result.interpretations.details.map(detail => `
            <div class="dream-detail">
                <h5>${detail.scenario}</h5>
                <p>${detail.meaning}</p>
            </div>
        `).join('');
        
        const relatedDreams = DreamLogic.getRelatedDreams(result.category, result.key);
        const relatedHtml = relatedDreams.length > 0 ? `
            <div class="related-dreams">
                <h4><i class="fas fa-link"></i> 연관 꿈해몽</h4>
                <div class="related-tags">
                    ${relatedDreams.map(d => 
                        `<button class="keyword-tag" data-keyword="${d.name}">${d.icon} ${d.name}</button>`
                    ).join('')}
                </div>
            </div>
        ` : '';
        
        return `
            <div class="result-header">
                <h3>${result.icon} ${result.key} 꿈</h3>
                <p class="result-date">카테고리: ${result.category}</p>
            </div>
            
            <div class="result-body">
                <div class="dream-meaning">
                    <h4><i class="fas fa-moon"></i> 기본 해석</h4>
                    <p class="main-meaning">${result.meaning}</p>
                </div>
                
                <div class="dream-general">
                    <h4><i class="fas fa-book"></i> 상세 설명</h4>
                    <p>${result.interpretations.general}</p>
                </div>
                
                <div class="dream-details">
                    <h4><i class="fas fa-list"></i> 상황별 해석</h4>
                    ${detailsHtml}
                </div>
                
                <div class="lucky-items">
                    <div class="lucky-item">
                        <span>행운의 색</span>
                        <span>${result.luckyColor}</span>
                    </div>
                    <div class="lucky-item">
                        <span>행운의 숫자</span>
                        <span>${result.luckyNumber}</span>
                    </div>
                </div>
                
                ${relatedHtml}
            </div>
        `;
    },
    
    /**
     * 검색 결과 없음 렌더링
     * @param {string} keyword - 검색 키워드
     * @param {string} errorMsg - 에러 메시지 (선택)
     * @param {boolean} showRetryButton - 재시도 버튼 표시 여부
     * @returns {string} - HTML 문자열
     */
    renderNotFound(keyword, errorMsg = null, showRetryButton = false) {
        const suggestions = DreamData.popularKeywords.slice(0, 6).map(kw => 
            `<button class="keyword-tag" data-keyword="${kw}">${kw}</button>`
        ).join('');
        
        return `
            <div class="result-header">
                <h3><i class="fas fa-search"></i> 검색 결과 없음</h3>
            </div>
            
            <div class="result-body">
                <p class="not-found-message">
                    <strong>"${keyword}"</strong>에 대한 꿈해몽을 찾을 수 없습니다.
                </p>
                ${errorMsg ? `
                    <div class="error-message-box" style="background: rgba(229, 115, 115, 0.1); border-left: 4px solid var(--color-error); padding: 1rem; margin: 1rem 0; border-radius: 4px;">
                        <p style="color: var(--color-error); margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-exclamation-triangle"></i>
                            <span>${errorMsg}</span>
                        </p>
                    </div>
                ` : ''}
                ${showRetryButton ? `
                    <div style="text-align: center; margin: 1.5rem 0;">
                        <button class="retry-search-btn" data-keyword="${keyword}">
                            <i class="fas fa-redo"></i> 다시 시도
                        </button>
                    </div>
                ` : ''}
                <p>다른 키워드로 검색하거나, 아래 인기 검색어를 참고해 보세요.</p>
                
                <div class="suggestion-keywords">
                    <h4><i class="fas fa-lightbulb"></i> 추천 검색어</h4>
                    <div class="keyword-tags">
                        ${suggestions}
                    </div>
                </div>
            </div>
        `;
    }
};

// =====================================================
// 이벤트 핸들러
// =====================================================
$(document).ready(function() {
    // 검색 폼 제출
    $('#dream-form').on('submit', function(e) {
        e.preventDefault();
        
        const keyword = $('#dream-keyword').val().trim();
        
        if (!keyword) {
            FortuneMaru.ui.showError('키워드를 입력해 주세요.', $(this));
            return;
        }
        
        performSearch(keyword);
    });
    
    // 인기 검색어 및 연관 키워드 클릭 (이벤트 위임)
    $(document).on('click', '.keyword-tag[data-keyword]', function() {
        const keyword = $(this).data('keyword');
        $('#dream-keyword').val(keyword);
        performSearch(keyword);
    });
    
    // 재시도 버튼 클릭
    $(document).on('click', '.retry-search-btn', function() {
        const keyword = $(this).data('keyword');
        $('#dream-keyword').val(keyword);
        performSearch(keyword);
    });
    
    /**
     * 검색 수행
     * @param {string} keyword - 검색 키워드
     */
    async function performSearch(keyword) {
        // 먼저 기존 데이터베이스에서 검색
        let result = DreamLogic.searchDream(keyword);
        
        if (result) {
            // 기존 데이터베이스에 있으면 바로 표시
            const html = DreamRenderer.renderResult(result);
            FortuneMaru.ui.showResult('dream-result', html);
        } else {
            // 기존 데이터베이스에 없으면 Gemini API 호출
            try {
                if (window.GeminiDreamGenerator) {
                    console.log(`[꿈해몽] "${keyword}"에 대한 API 호출 시작`);
                    result = await GeminiDreamGenerator.generateDreamInterpretation(keyword);
                    const html = DreamRenderer.renderResult(result);
                    FortuneMaru.ui.showResult('dream-result', html);
                } else {
                    // Gemini API가 없으면 fallback
                    const html = DreamRenderer.renderNotFound(keyword);
                    FortuneMaru.ui.showResult('dream-result', html);
                }
            } catch (error) {
                console.error('꿈해몽 검색 오류:', error);
                
                // API 오류 시 fallback
                let errorMsg = null;
                let showRetryButton = false;
                
                if (error.message && (error.message.includes('429') || error.message.includes('quota') || error.message.includes('limit') || error.message.includes('API_QUOTA_EXCEEDED'))) {
                    errorMsg = '현재 API 호출 한도가 초과되었습니다. 잠시 후 다시 시도해 주세요. (약 1-2분 후)';
                    showRetryButton = true;
                } else if (error.message && error.message.includes('NETLIFY_FUNCTION_UNAVAILABLE')) {
                    errorMsg = '로컬 개발 환경에서는 API를 사용할 수 없습니다.';
                } else if (error.message && error.message.includes('404')) {
                    errorMsg = 'API 엔드포인트를 찾을 수 없습니다.';
                } else {
                    errorMsg = '꿈해몽을 불러오는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
                }
                
                // 에러 메시지와 함께 검색 결과 없음 표시
                const html = DreamRenderer.renderNotFound(keyword, errorMsg, showRetryButton);
                FortuneMaru.ui.showResult('dream-result', html);
            }
        }
    }
});

// 전역 내보내기
window.DreamData = DreamData;
window.DreamLogic = DreamLogic;
window.DreamRenderer = DreamRenderer;








