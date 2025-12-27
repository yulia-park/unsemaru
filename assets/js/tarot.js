/**
 * 운세마루 - 타로 모듈 (tarot.js)
 * 
 * 역할:
 * - 타로 카드 데이터 관리
 * - 카드 선택 및 중복 방지 로직
 * - 카드 해석 생성
 * 
 * 특징:
 * - 새로고침 시 결과 변경 (완전 랜덤)
 * - 카드 이미지 + 해석 텍스트
 * - 오늘의 타로(1장), 특정 운세(3장) 지원
 */

// =====================================================
// 타로 카드 데이터 (메이저 아르카나 22장)
// =====================================================
const TarotData = {
    // 메이저 아르카나 카드
    majorArcana: [
        {
            id: 0,
            name: '바보 (The Fool)',
            symbol: '🃏',
            keywords: ['새로운 시작', '순수함', '모험', '자유'],
            upright: '새로운 여정이 시작됩니다. 두려움 없이 앞으로 나아가세요. 순수한 마음으로 세상을 바라보면 예상치 못한 기회가 찾아올 것입니다.',
            reversed: '무모한 결정은 피하세요. 계획 없이 행동하면 후회할 수 있습니다. 조금 더 신중하게 생각할 시간이 필요합니다.',
            love: '새로운 만남의 가능성이 높습니다. 열린 마음으로 다가가면 좋은 인연을 만날 수 있어요.',
            career: '새로운 프로젝트나 직장의 시작을 의미합니다. 창의적인 아이디어를 펼칠 때입니다.',
            money: '새로운 투자 기회가 올 수 있지만, 충분한 조사 후 결정하세요.'
        },
        {
            id: 1,
            name: '마법사 (The Magician)',
            symbol: '🎩',
            keywords: ['창조력', '의지력', '집중', '능력'],
            upright: '당신에게는 원하는 것을 이룰 수 있는 모든 능력이 있습니다. 자신감을 가지고 행동하세요. 집중력을 발휘하면 목표를 달성할 수 있습니다.',
            reversed: '능력을 제대로 발휘하지 못하고 있습니다. 집중력이 흐트러져 있을 수 있으니 마음을 다잡으세요.',
            love: '적극적인 구애가 효과를 볼 수 있습니다. 자신의 매력을 발산하세요.',
            career: '업무 능력이 인정받을 때입니다. 프레젠테이션이나 중요한 회의에서 좋은 성과를 낼 수 있어요.',
            money: '재테크 능력이 빛을 발합니다. 계획적인 투자가 좋은 결과를 가져올 것입니다.'
        },
        {
            id: 2,
            name: '여사제 (The High Priestess)',
            symbol: '🌙',
            keywords: ['직관', '신비', '내면의 지혜', '무의식'],
            upright: '내면의 목소리에 귀 기울이세요. 직관이 정답을 알려줄 것입니다. 조용히 자신을 돌아보는 시간이 필요합니다.',
            reversed: '내면의 목소리를 무시하고 있습니다. 진정으로 원하는 것이 무엇인지 생각해 보세요.',
            love: '숨겨진 감정이 있을 수 있습니다. 상대방의 진심을 파악하려 노력하세요.',
            career: '숨은 정보나 기회가 있을 수 있습니다. 세심하게 관찰하세요.',
            money: '즉흥적인 투자보다는 신중한 판단이 필요한 시기입니다.'
        },
        {
            id: 3,
            name: '여황제 (The Empress)',
            symbol: '👑',
            keywords: ['풍요', '모성', '자연', '창조'],
            upright: '풍요롭고 안정적인 시기가 다가옵니다. 창조적인 에너지가 넘치며, 주변 사람들에게 따뜻함을 줄 수 있습니다.',
            reversed: '자신을 돌보는 것을 잊지 마세요. 지나친 희생은 오히려 해가 될 수 있습니다.',
            love: '연인과의 관계가 더욱 깊어집니다. 결혼이나 임신의 가능성도 있어요.',
            career: '창의적인 프로젝트에서 좋은 성과를 낼 수 있습니다.',
            money: '재정적 풍요가 찾아옵니다. 투자한 것들이 열매를 맺을 때입니다.'
        },
        {
            id: 4,
            name: '황제 (The Emperor)',
            symbol: '🏰',
            keywords: ['권위', '리더십', '안정', '구조'],
            upright: '리더십을 발휘할 때입니다. 체계적이고 계획적인 접근이 성공을 가져올 것입니다. 책임감 있는 행동이 필요합니다.',
            reversed: '지나친 권위주의는 반발을 살 수 있습니다. 유연한 사고가 필요해요.',
            love: '안정적인 관계를 원한다면 먼저 신뢰를 쌓아가세요.',
            career: '승진이나 리더 역할의 기회가 올 수 있습니다. 준비하세요.',
            money: '안정적인 재정 관리가 장기적 부를 가져옵니다.'
        },
        {
            id: 5,
            name: '교황 (The Hierophant)',
            symbol: '⛪',
            keywords: ['전통', '가르침', '신념', '규범'],
            upright: '전통적인 방법이나 조언자의 도움이 필요할 때입니다. 경험 많은 사람의 조언에 귀 기울이세요.',
            reversed: '관습에서 벗어나 새로운 시각이 필요할 수 있습니다. 자신만의 길을 찾아보세요.',
            love: '전통적인 방식의 연애나 결혼에 대해 생각해 볼 때입니다.',
            career: '멘토나 선배의 조언이 큰 도움이 될 것입니다.',
            money: '검증된 투자 방법을 따르는 것이 안전합니다.'
        },
        {
            id: 6,
            name: '연인들 (The Lovers)',
            symbol: '💕',
            keywords: ['사랑', '선택', '조화', '관계'],
            upright: '중요한 선택의 시기입니다. 마음의 소리를 따르세요. 사랑과 관계에서 좋은 일이 생길 수 있습니다.',
            reversed: '선택에 대한 갈등이 있을 수 있습니다. 충분히 고민한 후 결정하세요.',
            love: '운명적인 만남이나 관계의 진전이 있을 수 있습니다. 진심을 표현하세요.',
            career: '중요한 선택의 기로에 있습니다. 가치관에 맞는 결정을 하세요.',
            money: '공동 투자나 파트너십에서 좋은 결과가 있을 수 있습니다.'
        },
        {
            id: 7,
            name: '전차 (The Chariot)',
            symbol: '🏆',
            keywords: ['승리', '의지', '결단력', '전진'],
            upright: '강한 의지로 목표를 향해 나아가세요. 장애물을 극복하고 승리할 수 있습니다. 결단력이 필요한 때입니다.',
            reversed: '방향을 잃었거나 의지가 약해졌을 수 있습니다. 다시 집중하세요.',
            love: '적극적인 접근이 효과를 볼 수 있습니다. 망설이지 마세요.',
            career: '목표를 향해 강하게 밀어붙이세요. 성과가 따라올 것입니다.',
            money: '적극적인 재테크가 좋은 결과를 가져옵니다.'
        },
        {
            id: 8,
            name: '힘 (Strength)',
            symbol: '🦁',
            keywords: ['내면의 힘', '용기', '인내', '자기 통제'],
            upright: '부드럽지만 강한 힘을 발휘할 때입니다. 인내와 용기로 어려움을 극복할 수 있습니다.',
            reversed: '자신감이 부족하거나 내면의 두려움에 시달릴 수 있습니다. 자신을 믿으세요.',
            love: '인내심을 가지고 관계를 키워가세요. 서두르지 않는 것이 좋습니다.',
            career: '어려운 상황에서도 침착함을 유지하면 해결책을 찾을 수 있습니다.',
            money: '충동적인 결정보다는 꾸준한 노력이 부를 가져옵니다.'
        },
        {
            id: 9,
            name: '은둔자 (The Hermit)',
            symbol: '🏔️',
            keywords: ['고독', '성찰', '지혜', '탐구'],
            upright: '혼자만의 시간이 필요합니다. 내면을 들여다보고 진정한 자신을 찾아가세요. 깊은 성찰이 답을 줄 것입니다.',
            reversed: '고립에서 벗어나야 할 때입니다. 다른 사람들과 소통하세요.',
            love: '혼자만의 시간이 필요하거나, 관계에서 거리를 둘 시기일 수 있습니다.',
            career: '전문성을 키우거나 공부할 좋은 시기입니다.',
            money: '장기적인 재정 계획을 세워보세요.'
        },
        {
            id: 10,
            name: '운명의 수레바퀴 (Wheel of Fortune)',
            symbol: '🎡',
            keywords: ['변화', '운명', '기회', '순환'],
            upright: '운명의 전환점에 있습니다. 예상치 못한 행운이 찾아올 수 있으니 기회를 놓치지 마세요.',
            reversed: '불운한 시기가 올 수 있지만 이것도 지나갈 것입니다. 인내하세요.',
            love: '관계에 변화가 올 수 있습니다. 새로운 인연의 가능성이 있어요.',
            career: '뜻밖의 기회가 찾아올 수 있습니다. 준비되어 있으세요.',
            money: '금전적 행운이 따를 수 있습니다. 복권이나 우연한 수입의 가능성도.'
        },
        {
            id: 11,
            name: '정의 (Justice)',
            symbol: '⚖️',
            keywords: ['공정', '균형', '책임', '결과'],
            upright: '공정한 결과를 얻게 될 것입니다. 정직하고 균형 잡힌 태도가 중요합니다. 법적인 문제가 있다면 유리한 결과가 예상됩니다.',
            reversed: '불공정함이나 불균형에 주의하세요. 책임을 회피하면 문제가 커질 수 있습니다.',
            love: '관계에서 공정함과 균형이 필요합니다. 서로 주고받는 것이 중요해요.',
            career: '공정한 평가를 받게 될 것입니다. 노력한 만큼 인정받아요.',
            money: '정당한 방법으로 얻은 수입이 복이 됩니다.'
        },
        {
            id: 12,
            name: '매달린 사람 (The Hanged Man)',
            symbol: '🙃',
            keywords: ['희생', '기다림', '새로운 시각', '멈춤'],
            upright: '잠시 멈추고 다른 관점에서 상황을 바라보세요. 희생이 필요할 수 있지만, 그것이 성장으로 이어질 것입니다.',
            reversed: '불필요한 희생을 하고 있지는 않은지 점검하세요. 앞으로 나아갈 때입니다.',
            love: '관계에서 양보나 이해가 필요한 시기입니다.',
            career: '당장의 결과보다 장기적인 관점을 가지세요.',
            money: '지금은 투자보다 관망하는 것이 좋을 수 있습니다.'
        },
        {
            id: 13,
            name: '죽음 (Death)',
            symbol: '🦋',
            keywords: ['종말', '변화', '재탄생', '전환'],
            upright: '끝은 새로운 시작을 의미합니다. 과거를 버리고 새로운 변화를 받아들이세요. 변혁의 시기입니다.',
            reversed: '변화에 저항하고 있습니다. 과거에 집착하면 앞으로 나아갈 수 없어요.',
            love: '관계의 끝이나 새로운 시작을 의미할 수 있습니다. 변화를 두려워하지 마세요.',
            career: '직장이나 프로젝트의 전환점입니다. 새로운 시작을 준비하세요.',
            money: '재정 상황의 큰 변화가 있을 수 있습니다. 새로운 기회를 찾으세요.'
        },
        {
            id: 14,
            name: '절제 (Temperance)',
            symbol: '⚗️',
            keywords: ['균형', '조화', '인내', '중용'],
            upright: '균형과 조화가 필요한 때입니다. 극단을 피하고 중용을 지키세요. 인내심을 가지고 천천히 나아가면 좋은 결과가 있을 것입니다.',
            reversed: '균형을 잃었거나 과도한 상태일 수 있습니다. 조절이 필요해요.',
            love: '서로에 대한 이해와 양보로 관계가 더욱 깊어질 수 있습니다.',
            career: '업무와 생활의 균형을 찾으세요. 과로에 주의하세요.',
            money: '절제된 소비와 균형 잡힌 재정 관리가 필요합니다.'
        },
        {
            id: 15,
            name: '악마 (The Devil)',
            symbol: '😈',
            keywords: ['유혹', '속박', '집착', '물질'],
            upright: '물질적 유혹이나 부정적인 습관에 주의하세요. 스스로 만든 속박에서 벗어날 필요가 있습니다.',
            reversed: '속박에서 벗어나고 있습니다. 자유를 향해 나아가고 있어요.',
            love: '건강하지 못한 관계에 있지는 않은지 점검하세요.',
            career: '물질적 성공에만 집착하고 있지는 않은지 돌아보세요.',
            money: '과소비나 충동적인 지출에 주의하세요.'
        },
        {
            id: 16,
            name: '탑 (The Tower)',
            symbol: '⚡',
            keywords: ['격변', '파괴', '깨달음', '해방'],
            upright: '예상치 못한 변화가 올 수 있습니다. 처음에는 충격적이지만, 이는 더 나은 것을 위한 파괴입니다.',
            reversed: '변화를 막으려 해도 소용없습니다. 차라리 받아들이는 것이 좋아요.',
            love: '관계에 큰 변화가 올 수 있습니다. 진실이 밝혀질 수 있어요.',
            career: '갑작스러운 변화에 대비하세요. 하지만 이것이 새로운 기회가 될 수 있습니다.',
            money: '예상치 못한 지출이 있을 수 있으니 비상금을 준비하세요.'
        },
        {
            id: 17,
            name: '별 (The Star)',
            symbol: '⭐',
            keywords: ['희망', '영감', '치유', '믿음'],
            upright: '희망찬 시기가 다가옵니다. 꿈과 희망을 가지세요. 치유와 회복의 에너지가 함께합니다.',
            reversed: '희망을 잃지 마세요. 어둠 뒤에 빛이 있습니다.',
            love: '진정한 사랑을 만날 수 있습니다. 희망을 가지세요.',
            career: '영감을 받아 새로운 아이디어가 떠오를 수 있습니다.',
            money: '재정 상황이 점점 나아질 것입니다. 희망을 가지세요.'
        },
        {
            id: 18,
            name: '달 (The Moon)',
            symbol: '🌕',
            keywords: ['환상', '무의식', '불안', '직관'],
            upright: '상황이 명확하지 않을 수 있습니다. 직관을 믿되, 환상에 빠지지 않도록 주의하세요.',
            reversed: '혼란에서 벗어나 진실을 볼 수 있게 됩니다.',
            love: '상대방의 진심이 불확실할 수 있습니다. 시간을 가지고 지켜보세요.',
            career: '숨겨진 문제가 있을 수 있으니 주의 깊게 살펴보세요.',
            money: '불확실한 투자는 피하세요. 신중함이 필요합니다.'
        },
        {
            id: 19,
            name: '태양 (The Sun)',
            symbol: '☀️',
            keywords: ['성공', '기쁨', '활력', '긍정'],
            upright: '밝고 긍정적인 에너지가 가득한 시기입니다. 성공과 기쁨이 함께합니다. 자신감을 가지세요!',
            reversed: '밝은 면을 보려 노력하세요. 긍정적인 마인드가 필요합니다.',
            love: '행복하고 즐거운 연애가 기다리고 있습니다.',
            career: '성공이 눈앞에 있습니다. 자신감을 가지고 나아가세요.',
            money: '재정적으로 풍요로운 시기입니다. 좋은 소식이 있을 수 있어요.'
        },
        {
            id: 20,
            name: '심판 (Judgement)',
            symbol: '📯',
            keywords: ['각성', '부활', '평가', '갱신'],
            upright: '과거를 돌아보고 자신을 평가할 때입니다. 새로운 부름에 응답하세요. 각성과 변화의 시기입니다.',
            reversed: '자기 비판에서 벗어나세요. 과거에 집착하지 말고 앞으로 나아가세요.',
            love: '관계에 대해 진지하게 평가하고 결정을 내릴 때입니다.',
            career: '중요한 평가나 결정의 시기입니다. 실력을 발휘하세요.',
            money: '과거의 투자 결과가 나타날 때입니다.'
        },
        {
            id: 21,
            name: '세계 (The World)',
            symbol: '🌍',
            keywords: ['완성', '성취', '조화', '여행'],
            upright: '목표의 완성과 성취를 의미합니다. 모든 것이 조화롭게 맞아떨어지는 시기입니다. 축하합니다!',
            reversed: '완성 직전에 있지만 마지막 노력이 필요합니다. 포기하지 마세요.',
            love: '완전하고 조화로운 관계를 이룰 수 있습니다.',
            career: '큰 프로젝트의 성공적인 완료가 예상됩니다.',
            money: '재정적 목표를 달성할 수 있는 시기입니다.'
        }
    ],
    
    // 타로 유형별 설정
    types: {
        today: {
            name: '오늘의 타로',
            cardCount: 1,
            deckSize: 5,
            description: '오늘 하루에 대한 메시지입니다.'
        },
        love: {
            name: '애정운 타로',
            cardCount: 3,
            deckSize: 7,
            description: '사랑과 관계에 대한 메시지입니다.'
        },
        career: {
            name: '직장운 타로',
            cardCount: 3,
            deckSize: 7,
            description: '직장과 커리어에 대한 메시지입니다.'
        },
        money: {
            name: '재물운 타로',
            cardCount: 3,
            deckSize: 7,
            description: '재물과 금전에 대한 메시지입니다.'
        }
    }
};

// =====================================================
// 타로 로직
// =====================================================
const TarotLogic = {
    currentType: 'today',
    selectedCards: [],
    drawnCards: [],
    deckCards: [],
    
    /**
     * 타로 덱 초기화
     * @param {string} type - 타로 유형
     */
    initDeck(type) {
        this.currentType = type;
        this.selectedCards = [];
        this.drawnCards = [];
        
        const typeConfig = TarotData.types[type];
        
        // 전체 카드에서 deckSize만큼 랜덤 선택 (완전 랜덤)
        const shuffled = [...TarotData.majorArcana].sort(() => Math.random() - 0.5);
        this.deckCards = shuffled.slice(0, typeConfig.deckSize);
    },
    
    /**
     * 카드 선택
     * @param {number} index - 덱에서의 인덱스
     * @returns {boolean} - 선택 성공 여부
     */
    selectCard(index) {
        const typeConfig = TarotData.types[this.currentType];
        
        // 이미 최대 개수 선택됨
        if (this.selectedCards.length >= typeConfig.cardCount) {
            return false;
        }
        
        // 이미 선택된 카드
        if (this.selectedCards.includes(index)) {
            return false;
        }
        
        this.selectedCards.push(index);
        this.drawnCards.push(this.deckCards[index]);
        
        return true;
    },
    
    /**
     * 선택 완료 여부
     * @returns {boolean}
     */
    isSelectionComplete() {
        const typeConfig = TarotData.types[this.currentType];
        return this.selectedCards.length >= typeConfig.cardCount;
    },
    
    /**
     * 결과 생성
     * @returns {Object} - 타로 결과
     */
    getResult() {
        const typeConfig = TarotData.types[this.currentType];
        
        // 카드별 정방향/역방향 결정 (각 50% 확률)
        const cardsWithOrientation = this.drawnCards.map(card => ({
            ...card,
            isReversed: Math.random() > 0.5,
            interpretation: this.getInterpretation(card, this.currentType)
        }));
        
        return {
            type: this.currentType,
            typeName: typeConfig.name,
            description: typeConfig.description,
            cards: cardsWithOrientation,
            overallMessage: this.generateOverallMessage(cardsWithOrientation, this.currentType)
        };
    },
    
    /**
     * 카드 해석 가져오기
     * @param {Object} card - 카드 데이터
     * @param {string} type - 타로 유형
     * @returns {string} - 해석 텍스트
     */
    getInterpretation(card, type) {
        switch (type) {
            case 'love':
                return card.love;
            case 'career':
                return card.career;
            case 'money':
                return card.money;
            default:
                return card.upright;
        }
    },
    
    /**
     * 종합 메시지 생성
     * @param {Array} cards - 선택된 카드들
     * @param {string} type - 타로 유형 (today/love/career/money)
     * @returns {string} - 종합 메시지
     */
    generateOverallMessage(cards, type = 'today') {
        if (cards.length === 0) {
            return '카드를 선택해주세요.';
        }
        
        // 카드 이름과 방향 정보 수집
        const cardNames = cards.map(card => {
            const direction = card.isReversed ? '역방향' : '정방향';
            return `${card.name}(${direction})`;
        });
        
        // 카드 해석 분석
        const interpretations = cards.map(card => card.interpretation);
        
        // 키워드 분석
        const allKeywords = cards.flatMap(card => card.keywords);
        const reversedCount = cards.filter(card => card.isReversed).length;
        const uprightCount = cards.length - reversedCount;
        
        // 종합 메시지 생성
        let message = '';
        
        // 1장 선택 (오늘의 타로)
        if (cards.length === 1) {
            const card = cards[0];
            const cardName = card.name.split('(')[0].trim(); // 괄호 제거
            
            if (card.isReversed) {
                message = `${cardName} 카드가 역방향으로 나왔습니다. `;
                message += `이는 ${card.interpretation} `;
                message += `현재 상황에서 주의가 필요하거나 내면의 변화가 요구되는 시기임을 나타냅니다. `;
                message += `하지만 역방향 카드는 단순히 나쁜 의미가 아니라, 성장과 변화의 기회를 암시하기도 합니다. `;
                message += `신중하게 생각하고 행동하면 좋은 결과를 얻을 수 있을 것입니다.`;
            } else {
                message = `${cardName} 카드가 정방향으로 나왔습니다. `;
                message += `${card.interpretation} `;
                message += `이 카드는 현재 당신의 상황에 긍정적인 에너지가 흐르고 있음을 보여줍니다. `;
                message += `카드의 메시지를 마음에 새기고 자신감을 가지고 앞으로 나아가시기 바랍니다.`;
            }
        } 
        // 3장 선택 (애정운, 직장운, 재물운)
        else if (cards.length === 3) {
            const cardNamesList = cardNames.join(', ');
            const reversedRatio = reversedCount / cards.length;
            
            message = `세 장의 카드 ${cardNamesList}가 선택되었습니다. `;
            
            // 역방향 비율에 따른 메시지
            if (reversedCount === 0) {
                message += `모든 카드가 정방향으로 나왔습니다. 이는 매우 긍정적인 신호입니다. `;
            } else if (reversedCount === 1) {
                message += `한 장의 카드가 역방향으로 나왔습니다. 대체로 긍정적인 흐름이지만, 한 가지 주의할 점이 있습니다. `;
            } else if (reversedCount === 2) {
                message += `두 장의 카드가 역방향으로 나왔습니다. 현재 상황에 변화나 주의가 필요한 시기임을 나타냅니다. `;
            } else {
                message += `모든 카드가 역방향으로 나왔습니다. 이는 큰 변화나 전환점이 다가오고 있음을 의미합니다. `;
            }
            
            // 각 카드의 핵심 메시지 요약
            message += `\n\n`;
            const card1Name = cards[0].name.split('(')[0].trim();
            const card2Name = cards[1].name.split('(')[0].trim();
            const card3Name = cards[2].name.split('(')[0].trim();
            
            // 각 카드의 해석을 자연스럽게 요약
            const interp1 = cards[0].interpretation.length > 60 
                ? cards[0].interpretation.substring(0, 60) + '...' 
                : cards[0].interpretation;
            const interp2 = cards[1].interpretation.length > 60 
                ? cards[1].interpretation.substring(0, 60) + '...' 
                : cards[1].interpretation;
            const interp3 = cards[2].interpretation.length > 60 
                ? cards[2].interpretation.substring(0, 60) + '...' 
                : cards[2].interpretation;
            
            message += `첫 번째 카드 "${card1Name}"은(는) ${interp1} `;
            message += `두 번째 카드 "${card2Name}"은(는) ${interp2} `;
            message += `세 번째 카드 "${card3Name}"은(는) ${interp3} `;
            
            // 타로 유형별 종합 조언
            message += `\n\n`;
            
            if (type === 'love') {
                if (reversedRatio <= 0.33) {
                    message += `애정운 측면에서 세 카드를 종합해보면, 사랑과 관계에 매우 긍정적인 에너지가 흐르고 있습니다. `;
                    message += `새로운 만남이나 기존 관계의 발전이 기대됩니다. `;
                    message += `진심을 담아 상대방에게 다가가시면 좋은 결과를 얻을 수 있을 것입니다.`;
                } else if (reversedRatio <= 0.66) {
                    message += `애정운 측면에서 세 카드를 종합해보면, 관계에 변화가 필요한 시기입니다. `;
                    message += `서로의 감정을 솔직하게 나누고 이해하려는 노력이 중요합니다. `;
                    message += `작은 배려와 소통으로 관계를 더 깊게 만들어가시기 바랍니다.`;
                } else {
                    message += `애정운 측면에서 세 카드를 종합해보면, 관계에 큰 전환점이 다가오고 있습니다. `;
                    message += `과거의 패턴에서 벗어나 새로운 방식으로 접근해야 할 때입니다. `;
                    message += `자신과 상대방을 진정으로 이해하려는 마음이 관계를 회복시킬 수 있습니다.`;
                }
            } else if (type === 'career') {
                if (reversedRatio <= 0.33) {
                    message += `직장운 측면에서 세 카드를 종합해보면, 업무와 커리어에 매우 좋은 기운이 흐르고 있습니다. `;
                    message += `새로운 프로젝트나 승진의 기회가 찾아올 수 있습니다. `;
                    message += `능력을 발휘하고 적극적으로 도전하시면 좋은 성과를 얻을 수 있을 것입니다.`;
                } else if (reversedRatio <= 0.66) {
                    message += `직장운 측면에서 세 카드를 종합해보면, 업무에 변화와 주의가 필요한 시기입니다. `;
                    message += `새로운 기회가 있지만 신중한 판단과 준비가 중요합니다. `;
                    message += `팀워크와 소통을 통해 어려움을 극복하고 발전시켜 나가시기 바랍니다.`;
                } else {
                    message += `직장운 측면에서 세 카드를 종합해보면, 커리어에 큰 전환점이 예상됩니다. `;
                    message += `현재의 도전을 성장의 기회로 받아들이고 새로운 방향을 모색해야 할 때입니다. `;
                    message += `인내심을 가지고 꾸준히 노력하시면 더 나은 기회가 찾아올 것입니다.`;
                }
            } else if (type === 'money') {
                if (reversedRatio <= 0.33) {
                    message += `재물운 측면에서 세 카드를 종합해보면, 재정에 매우 긍정적인 흐름이 예상됩니다. `;
                    message += `예상치 못한 수입이나 투자에서 좋은 결과가 있을 수 있습니다. `;
                    message += `하지만 신중한 판단과 계획적인 관리가 장기적인 부를 가져올 것입니다.`;
                } else if (reversedRatio <= 0.66) {
                    message += `재물운 측면에서 세 카드를 종합해보면, 재정 관리에 주의가 필요한 시기입니다. `;
                    message += `무분별한 지출을 피하고 계획적인 소비가 중요합니다. `;
                    message += `신중한 투자와 저축으로 안정적인 재정을 만들어가시기 바랍니다.`;
                } else {
                    message += `재물운 측면에서 세 카드를 종합해보면, 재정에 큰 변화가 예상됩니다. `;
                    message += `현재의 어려움을 극복하고 새로운 재정 관리 방식을 모색해야 할 때입니다. `;
                    message += `인내심을 가지고 꾸준히 노력하시면 재정적 안정을 찾을 수 있을 것입니다.`;
                }
            } else {
                // 기본 종합 조언
                if (reversedRatio <= 0.33) {
                    message += `세 카드를 종합해보면, 전반적으로 매우 긍정적인 흐름이 예상됩니다. `;
                    message += `현재의 기운을 잘 활용하고 적극적으로 행동하시면 좋은 결과를 얻을 수 있을 것입니다. `;
                    message += `하지만 성공에 안주하지 말고 계속 노력하는 자세가 중요합니다.`;
                } else if (reversedRatio <= 0.66) {
                    message += `세 카드를 종합해보면, 긍정과 주의가 공존하는 시기입니다. `;
                    message += `좋은 기운이 있지만 동시에 신중한 판단이 필요합니다. `;
                    message += `성급한 결정보다는 충분한 고민과 준비를 통해 더 나은 결과를 만들어가시기 바랍니다.`;
                } else {
                    message += `세 카드를 종합해보면, 변화와 전환의 시기가 다가오고 있습니다. `;
                    message += `이는 어려움보다는 성장의 기회로 받아들이는 것이 중요합니다. `;
                    message += `현재의 도전을 극복하면 더 큰 발전이 기다리고 있을 것입니다. `;
                    message += `인내심을 가지고 차근차근 나아가시기 바랍니다.`;
                }
            }
        }
        
        return message;
    },
    
    /**
     * 리셋
     */
    reset() {
        this.selectedCards = [];
        this.drawnCards = [];
        this.deckCards = [];
    }
};

// =====================================================
// 타로 렌더러
// =====================================================
const TarotRenderer = {
    /**
     * 타로 덱 렌더링
     * @param {Array} cards - 덱 카드들
     * @returns {string} - HTML 문자열
     */
    renderDeck(cards) {
        return cards.map((card, index) => `
            <div class="tarot-card" data-index="${index}" role="button" tabindex="0" aria-label="타로 카드 ${index + 1}번">
            </div>
        `).join('');
    },
    
    /**
     * 타로 결과 렌더링
     * @param {Object} result - 타로 결과
     * @returns {string} - HTML 문자열
     */
    renderResult(result) {
        const cardsHtml = result.cards.map((card, index) => `
            <div class="tarot-card-result">
                <div class="tarot-card-image ${card.isReversed ? 'reversed' : ''}">
                    <img src="assets/images/tarot/${card.id}.jpg" alt="${card.name}" onerror="this.style.display='none'; this.parentElement.innerHTML='${card.symbol}'" />
                    ${card.isReversed ? '<span class="reversed-badge">역방향</span>' : ''}
                </div>
                <div class="tarot-card-name">
                    ${card.name}
                    ${card.isReversed ? '<small>(역방향)</small>' : ''}
                </div>
                <div class="tarot-card-meaning">
                    ${card.interpretation}
                </div>
            </div>
        `).join('');
        
        const keywordsHtml = result.cards.map(card => 
            card.keywords.map(kw => `<span class="keyword-tag">${kw}</span>`).join('')
        ).join('');
        
        return `
            <div class="result-header">
                <h3>${result.typeName}</h3>
                <p class="result-date">${result.description}</p>
            </div>
            
            <div class="result-body">
                <div class="tarot-cards-result">
                    ${cardsHtml}
                </div>
                
                <div class="tarot-interpretation">
                    <h4><i class="fas fa-scroll"></i> 종합 해석</h4>
                    <p>${result.overallMessage}</p>
                </div>
                
                <div class="tarot-keywords">
                    <h4><i class="fas fa-tags"></i> 키워드</h4>
                    <div class="keyword-tags">
                        ${keywordsHtml}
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
    // 타로 유형 선택
    $('.tarot-type-btn').on('click', function() {
        const type = $(this).data('type');
        
        // UI 업데이트
        $('.tarot-type-btn').removeClass('active');
        $(this).addClass('active');
        
        // 덱 초기화
        TarotLogic.initDeck(type);
        
        // 덱 렌더링
        const deckHtml = TarotRenderer.renderDeck(TarotLogic.deckCards);
        $('#tarot-deck').html(deckHtml);
        
        // 선택 정보 업데이트
        const typeConfig = TarotData.types[type];
        $('#total-count').text(typeConfig.cardCount);
        $('#selected-count').text(0);
        $('#tarot-selected').prop('hidden', false);
        
        // 결과 및 리셋 버튼 숨기기
        $('#tarot-result').prop('hidden', true);
        $('#tarot-reset').prop('hidden', true);
    });
    
    // 타로 카드 선택 (이벤트 위임)
    $('#tarot-deck').on('click keypress', '.tarot-card', function(e) {
        // Enter 키 또는 클릭
        if (e.type === 'keypress' && e.which !== 13) return;
        
        const index = $(this).data('index');
        
        if ($(this).hasClass('selected') || $(this).hasClass('disabled')) {
            return;
        }
        
        const success = TarotLogic.selectCard(index);
        
        if (success) {
            $(this).addClass('selected');
            $('#selected-count').text(TarotLogic.selectedCards.length);
            
            // 선택 완료 시
            if (TarotLogic.isSelectionComplete()) {
                // 나머지 카드 비활성화
                $('.tarot-card:not(.selected)').addClass('disabled');
                
                // 잠시 후 결과 표시
                setTimeout(() => {
                    const result = TarotLogic.getResult();
                    const html = TarotRenderer.renderResult(result);
                    FortuneMaru.ui.showResult('tarot-result', html);
                    
                    $('#tarot-reset').prop('hidden', false);
                }, 500);
            }
        }
    });
    
    // 다시 뽑기
    $('#tarot-reset').on('click', function() {
        const currentType = TarotLogic.currentType;
        
        // 리셋
        TarotLogic.reset();
        TarotLogic.initDeck(currentType);
        
        // 덱 다시 렌더링
        const deckHtml = TarotRenderer.renderDeck(TarotLogic.deckCards);
        $('#tarot-deck').html(deckHtml);
        
        // UI 초기화
        $('#selected-count').text(0);
        $('#tarot-result').prop('hidden', true);
        $(this).prop('hidden', true);
    });
    
    // 섹션 변경 시 타로 초기화
    $(document).on('sectionChange', function(e, sectionId) {
        if (sectionId === 'tarot') {
            // 기본값으로 '오늘의 타로' 초기화
            if (TarotLogic.deckCards.length === 0) {
                $('.tarot-type-btn[data-type="today"]').click();
            }
        }
    });
});

// 전역 내보내기
window.TarotData = TarotData;
window.TarotLogic = TarotLogic;
window.TarotRenderer = TarotRenderer;








