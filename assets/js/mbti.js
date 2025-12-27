/**
 * 운세마루 - MBTI 운세 모듈 (mbti.js)
 * 
 * 역할:
 * - 16가지 MBTI 유형별 고정 운세 텍스트 출력
 * - 유형별 특성 및 오늘의 조언 제공
 * 
 * 특징:
 * - 심리검사가 아님을 명확히 고지
 * - 유형 선택 방식
 * - 날짜 기반으로 조언 변경 (같은 날은 같은 조언)
 */

// =====================================================
// MBTI 데이터
// =====================================================
const MBTIData = {
    // MBTI 테스트 질문
    questions: [
        // E(외향) vs I(내향) 차원
        {
            id: 1,
            dimension: 'EI',
            question: '새로운 사람들과 만나는 파티나 모임에서 당신은?',
            optionA: { text: '많은 사람들과 대화하며 활발하게 어울린다', score: { E: 1, I: 0 } },
            optionB: { text: '소수의 친한 사람들과 깊은 대화를 나눈다', score: { E: 0, I: 1 } }
        },
        {
            id: 2,
            dimension: 'EI',
            question: '에너지를 충전하는 방법은?',
            optionA: { text: '사람들과 함께 활동하며 에너지를 얻는다', score: { E: 1, I: 0 } },
            optionB: { text: '혼자만의 조용한 시간을 통해 에너지를 회복한다', score: { E: 0, I: 1 } }
        },
        {
            id: 3,
            dimension: 'EI',
            question: '문제를 해결할 때 당신의 스타일은?',
            optionA: { text: '다른 사람들과 토론하며 아이디어를 나눈다', score: { E: 1, I: 0 } },
            optionB: { text: '혼자 생각하며 깊이 있게 분석한다', score: { E: 0, I: 1 } }
        },
        {
            id: 4,
            dimension: 'EI',
            question: '주말에 선호하는 활동은?',
            optionA: { text: '친구들과 함께 외출하거나 모임에 참여한다', score: { E: 1, I: 0 } },
            optionB: { text: '집에서 책을 읽거나 취미 활동을 즐긴다', score: { E: 0, I: 1 } }
        },
        {
            id: 5,
            dimension: 'EI',
            question: '의사결정을 할 때?',
            optionA: { text: '생각을 말로 표현하며 정리한다', score: { E: 1, I: 0 } },
            optionB: { text: '내면에서 충분히 생각한 후 결정한다', score: { E: 0, I: 1 } }
        },
        
        // S(감각) vs N(직관) 차원
        {
            id: 6,
            dimension: 'SN',
            question: '정보를 받아들일 때 더 중요하게 생각하는 것은?',
            optionA: { text: '구체적이고 실제적인 사실과 경험', score: { S: 1, N: 0 } },
            optionB: { text: '가능성과 패턴, 숨겨진 의미', score: { S: 0, N: 1 } }
        },
        {
            id: 7,
            dimension: 'SN',
            question: '과거와 미래 중 더 관심 있는 것은?',
            optionA: { text: '과거의 경험과 현재의 사실', score: { S: 1, N: 0 } },
            optionB: { text: '미래의 가능성과 잠재력', score: { S: 0, N: 1 } }
        },
        {
            id: 8,
            dimension: 'SN',
            question: '책을 읽을 때 선호하는 스타일은?',
            optionA: { text: '단계별로 차근차근 읽으며 세부사항을 놓치지 않는다', score: { S: 1, N: 0 } },
            optionB: { text: '전체적인 흐름과 큰 그림을 파악한다', score: { S: 0, N: 1 } }
        },
        {
            id: 9,
            dimension: 'SN',
            question: '새로운 프로젝트를 시작할 때?',
            optionA: { text: '검증된 방법과 단계별 계획을 세운다', score: { S: 1, N: 0 } },
            optionB: { text: '새로운 아이디어와 혁신적인 접근을 시도한다', score: { S: 0, N: 1 } }
        },
        {
            id: 10,
            dimension: 'SN',
            question: '설명을 들을 때 더 이해하기 쉬운 것은?',
            optionA: { text: '구체적인 예시와 실제 사례', score: { S: 1, N: 0 } },
            optionB: { text: '개념과 이론, 전체적인 맥락', score: { S: 0, N: 1 } }
        },
        
        // T(사고) vs F(감정) 차원
        {
            id: 11,
            dimension: 'TF',
            question: '중요한 결정을 내릴 때 우선시하는 것은?',
            optionA: { text: '논리적 분석과 객관적 기준', score: { T: 1, F: 0 } },
            optionB: { text: '사람들의 감정과 가치, 조화', score: { T: 0, F: 1 } }
        },
        {
            id: 12,
            dimension: 'TF',
            question: '갈등 상황에서 당신의 접근 방식은?',
            optionA: { text: '객관적 사실과 원칙에 따라 판단한다', score: { T: 1, F: 0 } },
            optionB: { text: '상대방의 감정과 관계를 고려한다', score: { T: 0, F: 1 } }
        },
        {
            id: 13,
            dimension: 'TF',
            question: '칭찬을 받을 때 더 기쁜 것은?',
            optionA: { text: '능력과 성과에 대한 인정', score: { T: 1, F: 0 } },
            optionB: { text: '노력과 진심에 대한 감사', score: { T: 0, F: 1 } }
        },
        {
            id: 14,
            dimension: 'TF',
            question: '피드백을 줄 때 더 중요하게 생각하는 것은?',
            optionA: { text: '정확하고 건설적인 비판', score: { T: 1, F: 0 } },
            optionB: { text: '상대방의 감정을 배려한 표현', score: { T: 0, F: 1 } }
        },
        {
            id: 15,
            dimension: 'TF',
            question: '팀 프로젝트에서 더 중시하는 것은?',
            optionA: { text: '효율성과 결과의 질', score: { T: 1, F: 0 } },
            optionB: { text: '팀원 간의 조화와 협력', score: { T: 0, F: 1 } }
        },
        
        // J(판단) vs P(인식) 차원
        {
            id: 16,
            dimension: 'JP',
            question: '일정을 관리하는 스타일은?',
            optionA: { text: '미리 계획을 세우고 체계적으로 진행한다', score: { J: 1, P: 0 } },
            optionB: { text: '유연하게 대응하며 필요에 따라 조정한다', score: { J: 0, P: 1 } }
        },
        {
            id: 17,
            dimension: 'JP',
            question: '여행을 계획할 때?',
            optionA: { text: '상세한 일정표를 만들고 미리 예약한다', score: { J: 1, P: 0 } },
            optionB: { text: '대략적인 계획만 세우고 즉흥적으로 즐긴다', score: { J: 0, P: 1 } }
        },
        {
            id: 18,
            dimension: 'JP',
            question: '업무를 처리하는 방식은?',
            optionA: { text: '마감일 전에 미리 완료하고 여유를 둔다', score: { J: 1, P: 0 } },
            optionB: { text: '마감일이 다가올수록 집중력이 높아진다', score: { J: 0, P: 1 } }
        },
        {
            id: 19,
            dimension: 'JP',
            question: '새로운 기회가 생겼을 때?',
            optionA: { text: '신중하게 검토한 후 결정한다', score: { J: 1, P: 0 } },
            optionB: { text: '일단 시도해보고 상황에 맞춰 조정한다', score: { J: 0, P: 1 } }
        },
        {
            id: 20,
            dimension: 'JP',
            question: '선호하는 생활 방식은?',
            optionA: { text: '규칙적이고 예측 가능한 일상', score: { J: 1, P: 0 } },
            optionB: { text: '자유롭고 변화가 있는 일상', score: { J: 0, P: 1 } }
        }
    ],
    
    // 유형 그룹
    groups: {
        analyst: {
            name: '분석가형',
            types: ['INTJ', 'INTP', 'ENTJ', 'ENTP'],
            color: '#9b59b6'
        },
        diplomat: {
            name: '외교관형',
            types: ['INFJ', 'INFP', 'ENFJ', 'ENFP'],
            color: '#2ecc71'
        },
        sentinel: {
            name: '관리자형',
            types: ['ISTJ', 'ISFJ', 'ESTJ', 'ESFJ'],
            color: '#3498db'
        },
        explorer: {
            name: '탐험가형',
            types: ['ISTP', 'ISFP', 'ESTP', 'ESFP'],
            color: '#e67e22'
        }
    },
    
    // 16가지 MBTI 유형별 데이터
    types: {
        // 분석가형
        INTJ: {
            name: '전략가',
            nickname: 'The Architect',
            emoji: '🏛️',
            traits: ['전략적', '독립적', '결단력', '완벽주의'],
            description: '상상력이 풍부하고 전략적인 사고의 소유자입니다. 모든 일에 계획을 세우고 체계적으로 실행합니다.',
            strengths: ['뛰어난 분석력', '장기적 비전', '높은 기준', '독립심'],
            weaknesses: ['지나친 비판', '감정 표현 서툼', '융통성 부족'],
            fortune: {
                overall: '논리적 사고가 빛을 발하는 날입니다. 복잡한 문제도 체계적으로 접근하면 해결책을 찾을 수 있어요.',
                love: '감정 표현이 서툴 수 있지만, 진심을 담은 작은 행동이 상대방에게 큰 감동을 줄 수 있습니다.',
                career: '장기 프로젝트를 계획하기 좋은 날입니다. 당신의 전략적 사고가 팀에 큰 도움이 될 거예요.',
                advice: [
                    '완벽함을 추구하되, 때로는 "충분히 좋은" 것도 괜찮다는 것을 기억하세요.',
                    '혼자만의 시간도 중요하지만, 오늘은 다른 사람의 의견도 들어보세요.',
                    '큰 그림을 보는 능력을 활용해 중요한 결정을 내려보세요.',
                    '당신의 아이디어를 다른 사람과 공유하면 더 발전시킬 수 있어요.',
                    '감정적인 접근도 때로는 효과적이라는 것을 기억하세요.'
                ]
            }
        },
        
        INTP: {
            name: '논리술사',
            nickname: 'The Logician',
            emoji: '🔬',
            traits: ['분석적', '객관적', '독창적', '논리적'],
            description: '끊임없이 지식을 탐구하는 혁신적인 발명가입니다. 논리와 이론의 세계에서 자유롭게 사고합니다.',
            strengths: ['창의적 문제 해결', '객관적 분석', '지적 호기심', '적응력'],
            weaknesses: ['우유부단', '사회성 부족', '현실과 괴리'],
            fortune: {
                overall: '지적 호기심이 충만한 하루입니다. 새로운 것을 배우거나 연구하기에 좋은 날이에요.',
                love: '깊은 대화를 통해 상대방과 더 가까워질 수 있습니다. 관심사를 공유해 보세요.',
                career: '혁신적인 아이디어가 떠오를 수 있습니다. 메모해 두세요!',
                advice: [
                    '이론도 좋지만 실천으로 옮겨보세요. 작은 시작이 큰 변화를 만듭니다.',
                    '너무 깊이 생각하기보다 가끔은 직감을 믿어보세요.',
                    '당신의 독창적인 관점이 문제 해결의 열쇠가 될 수 있어요.',
                    '오늘은 머릿속 아이디어를 글로 정리해 보세요.',
                    '사람들과의 가벼운 대화도 새로운 영감을 줄 수 있습니다.'
                ]
            }
        },
        
        ENTJ: {
            name: '통솔자',
            nickname: 'The Commander',
            emoji: '👔',
            traits: ['대담', '카리스마', '효율적', '리더십'],
            description: '타고난 리더십으로 목표를 향해 나아가는 지도자입니다. 효율성과 성과를 중시합니다.',
            strengths: ['강한 의지력', '전략적 사고', '자신감', '효율성'],
            weaknesses: ['독단적', '감정 무시', '참을성 부족'],
            fortune: {
                overall: '리더십을 발휘하기 좋은 날입니다. 당신의 결단력이 팀을 이끌어갈 수 있어요.',
                love: '상대방의 의견도 존중해 주세요. 함께 결정하는 것이 관계를 더 좋게 만듭니다.',
                career: '중요한 프로젝트를 주도하기에 좋은 날입니다. 자신감을 가지세요.',
                advice: [
                    '효율성도 중요하지만, 팀원들의 감정도 고려해 주세요.',
                    '당신의 비전을 다른 사람들과 공유하면 더 큰 시너지를 낼 수 있어요.',
                    '때로는 속도를 조금 늦추고 주변을 살피는 것도 필요합니다.',
                    '강한 리더는 경청할 줄도 알아야 합니다.',
                    '오늘의 작은 성공이 내일의 큰 성취로 이어질 거예요.'
                ]
            }
        },
        
        ENTP: {
            name: '변론가',
            nickname: 'The Debater',
            emoji: '💡',
            traits: ['재치', '호기심', '도전적', '창의적'],
            description: '지적인 도전을 즐기는 창의적인 발명가입니다. 토론과 새로운 아이디어를 사랑합니다.',
            strengths: ['빠른 사고', '창의성', '적응력', '카리스마'],
            weaknesses: ['논쟁적', '집중력 부족', '규칙 무시'],
            fortune: {
                overall: '창의적인 에너지가 넘치는 날입니다. 새로운 아이디어를 시험해 보세요.',
                love: '유머와 재치로 상대방의 마음을 사로잡을 수 있는 날이에요.',
                career: '브레인스토밍이나 새로운 기획에 참여하면 좋은 성과가 있을 거예요.',
                advice: [
                    '아이디어를 실행으로 옮기는 데 집중해 보세요.',
                    '토론도 좋지만, 가끔은 상대방의 의견을 그대로 받아들이는 것도 좋아요.',
                    '시작한 일을 끝까지 마무리하는 연습을 해보세요.',
                    '당신의 재치가 주변을 밝게 만들 수 있어요.',
                    '새로운 것에 도전하되, 기존의 것도 소중히 여기세요.'
                ]
            }
        },
        
        // 외교관형
        INFJ: {
            name: '옹호자',
            nickname: 'The Advocate',
            emoji: '🌟',
            traits: ['이상주의', '통찰력', '헌신적', '창의적'],
            description: '조용하지만 영감을 주는 이상주의자입니다. 다른 사람을 돕고 세상을 더 나은 곳으로 만들고자 합니다.',
            strengths: ['깊은 통찰력', '결단력', '이타심', '창의성'],
            weaknesses: ['완벽주의', '소진되기 쉬움', '현실과 괴리'],
            fortune: {
                overall: '직관이 특히 예민해지는 날입니다. 내면의 목소리에 귀 기울여 보세요.',
                love: '깊고 의미 있는 대화를 나눌 수 있는 날이에요. 진심을 전해보세요.',
                career: '창의적인 해결책이 필요한 문제에서 당신의 능력이 빛날 거예요.',
                advice: [
                    '다른 사람을 돕는 것도 좋지만, 자신을 돌보는 시간도 필요해요.',
                    '이상과 현실 사이에서 균형을 찾아보세요.',
                    '당신의 통찰력이 누군가에게 큰 도움이 될 수 있어요.',
                    '가끔은 완벽하지 않아도 괜찮다는 것을 기억하세요.',
                    '조용한 시간을 통해 에너지를 재충전하세요.'
                ]
            }
        },
        
        INFP: {
            name: '중재자',
            nickname: 'The Mediator',
            emoji: '🦋',
            traits: ['이상주의', '공감능력', '창의적', '내성적'],
            description: '이상적인 세계를 꿈꾸는 시인 같은 영혼입니다. 진정성과 가치를 중시합니다.',
            strengths: ['깊은 공감능력', '창의성', '열린 마음', '헌신'],
            weaknesses: ['비현실적', '자기비판', '감정 기복'],
            fortune: {
                overall: '감수성이 풍부해지는 날입니다. 예술적 활동이나 창작에 좋은 시간이에요.',
                love: '진심을 담은 표현이 상대방의 마음을 움직일 수 있어요.',
                career: '창의적인 업무에서 영감을 받을 수 있는 날입니다.',
                advice: [
                    '꿈을 꾸는 것도 좋지만, 작은 실천으로 옮겨보세요.',
                    '자기 자신에게도 친절해지세요. 당신은 충분히 잘하고 있어요.',
                    '감정을 글이나 그림으로 표현해 보세요.',
                    '혼자만의 시간을 통해 에너지를 충전하세요.',
                    '당신의 따뜻한 마음이 누군가에게 위로가 될 거예요.'
                ]
            }
        },
        
        ENFJ: {
            name: '선도자',
            nickname: 'The Protagonist',
            emoji: '🌈',
            traits: ['카리스마', '공감능력', '이타적', '열정적'],
            description: '타고난 리더로서 다른 사람들을 이끌고 영감을 주는 사람입니다.',
            strengths: ['리더십', '공감능력', '소통능력', '이타심'],
            weaknesses: ['자기희생', '비현실적 기대', '비판에 민감'],
            fortune: {
                overall: '사람들에게 긍정적인 영향을 줄 수 있는 날입니다. 당신의 따뜻함을 나누세요.',
                love: '상대방의 성장을 돕는 것이 관계를 더 깊게 만들어요.',
                career: '팀을 이끌거나 멘토링 역할에서 좋은 성과를 낼 수 있어요.',
                advice: [
                    '다른 사람을 돕는 것도 좋지만, 자신의 필요도 챙기세요.',
                    '모든 사람을 만족시킬 수는 없다는 것을 받아들이세요.',
                    '당신의 열정이 주변을 밝게 만들고 있어요.',
                    '가끔은 혼자만의 조용한 시간도 필요해요.',
                    '진정한 리더는 솔선수범하는 사람입니다.'
                ]
            }
        },
        
        ENFP: {
            name: '활동가',
            nickname: 'The Campaigner',
            emoji: '🎪',
            traits: ['열정적', '창의적', '사교적', '자유로운'],
            description: '열정적이고 창의적인 자유로운 영혼입니다. 새로운 가능성과 아이디어를 찾아다닙니다.',
            strengths: ['열정', '창의성', '사교성', '낙관주의'],
            weaknesses: ['집중력 부족', '지나친 이상주의', '실용성 부족'],
            fortune: {
                overall: '열정과 에너지가 넘치는 날입니다. 새로운 사람들과의 만남이 좋은 기회가 될 수 있어요.',
                love: '당신의 밝은 에너지가 상대방을 끌어당길 수 있는 날이에요.',
                career: '창의적인 아이디어로 주목받을 수 있어요. 적극적으로 제안해 보세요.',
                advice: [
                    '열정을 한 가지에 집중해 보세요. 더 큰 성과를 낼 수 있어요.',
                    '시작한 일을 끝까지 마무리하는 연습을 해보세요.',
                    '당신의 긍정적인 에너지가 주변을 밝게 만들어요.',
                    '새로운 것도 좋지만, 기존의 관계도 소중히 여기세요.',
                    '때로는 현실적인 계획도 필요해요.'
                ]
            }
        },
        
        // 관리자형
        ISTJ: {
            name: '현실주의자',
            nickname: 'The Logistician',
            emoji: '📋',
            traits: ['신뢰', '실용적', '책임감', '성실'],
            description: '사실에 기반한 신뢰할 수 있는 사람입니다. 맡은 일은 끝까지 해내는 책임감의 소유자입니다.',
            strengths: ['책임감', '신뢰성', '인내심', '실용성'],
            weaknesses: ['융통성 부족', '변화에 저항', '감정 표현 서툼'],
            fortune: {
                overall: '꾸준함이 빛을 발하는 날입니다. 계획대로 차근차근 진행하세요.',
                love: '안정적이고 신뢰할 수 있는 모습이 상대방에게 매력으로 다가갈 수 있어요.',
                career: '세밀한 업무 처리 능력이 인정받을 수 있는 날입니다.',
                advice: [
                    '계획대로 진행하되, 작은 변화에도 열린 마음을 가지세요.',
                    '당신의 신뢰성이 큰 자산이라는 것을 기억하세요.',
                    '가끔은 즉흥적인 것도 즐겨보세요.',
                    '감정을 표현하는 것을 두려워하지 마세요.',
                    '꾸준한 노력이 결실을 맺을 거예요.'
                ]
            }
        },
        
        ISFJ: {
            name: '수호자',
            nickname: 'The Defender',
            emoji: '🛡️',
            traits: ['헌신', '따뜻함', '신뢰', '보호'],
            description: '따뜻한 마음으로 주변 사람들을 보살피는 수호자입니다. 조용하지만 헌신적입니다.',
            strengths: ['헌신', '인내심', '신뢰성', '관찰력'],
            weaknesses: ['거절 못함', '변화에 저항', '자기희생'],
            fortune: {
                overall: '주변 사람들에게 따뜻함을 나눌 수 있는 날입니다. 당신의 배려가 빛날 거예요.',
                love: '상대방을 세심하게 챙기는 당신의 모습이 사랑받을 수 있어요.',
                career: '꼼꼼한 업무 처리로 신뢰를 얻을 수 있는 날입니다.',
                advice: [
                    '다른 사람을 돌보면서도 자신을 돌보는 것을 잊지 마세요.',
                    '가끔은 "아니오"라고 말해도 괜찮아요.',
                    '당신의 헌신이 주변 사람들에게 큰 힘이 되고 있어요.',
                    '과거에 얽매이지 말고 새로운 시도도 해보세요.',
                    '자신의 필요와 감정도 중요하다는 것을 기억하세요.'
                ]
            }
        },
        
        ESTJ: {
            name: '경영자',
            nickname: 'The Executive',
            emoji: '💼',
            traits: ['체계적', '리더십', '책임감', '현실적'],
            description: '뛰어난 관리 능력으로 질서를 만들어가는 사람입니다. 원칙과 전통을 중시합니다.',
            strengths: ['조직력', '리더십', '결단력', '헌신'],
            weaknesses: ['융통성 부족', '고집', '감정 무시'],
            fortune: {
                overall: '조직력을 발휘하기 좋은 날입니다. 체계적인 접근이 성과를 가져올 거예요.',
                love: '안정적인 관계를 원한다면 상대방의 의견도 존중해 주세요.',
                career: '팀을 이끌거나 프로젝트를 관리하는 데 좋은 날입니다.',
                advice: [
                    '효율성도 중요하지만, 사람들의 감정도 고려해 주세요.',
                    '새로운 방법에도 열린 마음을 가져보세요.',
                    '당신의 리더십이 팀에 큰 힘이 되고 있어요.',
                    '완벽한 계획보다 유연한 대응이 필요할 때도 있어요.',
                    '작은 성취도 인정하고 축하해 주세요.'
                ]
            }
        },
        
        ESFJ: {
            name: '집정관',
            nickname: 'The Consul',
            emoji: '🤝',
            traits: ['사교적', '배려', '협력', '친절'],
            description: '사람들을 돌보고 화합을 이끌어내는 사교적인 사람입니다. 주변의 행복을 자신의 행복으로 여깁니다.',
            strengths: ['사교성', '충성심', '배려', '협력'],
            weaknesses: ['비판에 민감', '타인 의존', '걱정 많음'],
            fortune: {
                overall: '사람들과의 교류에서 기쁨을 찾을 수 있는 날입니다.',
                love: '따뜻한 배려로 상대방의 마음을 얻을 수 있어요.',
                career: '팀워크가 필요한 일에서 좋은 성과를 낼 수 있습니다.',
                advice: [
                    '다른 사람의 평가에 너무 신경 쓰지 마세요.',
                    '자신의 의견도 소중하다는 것을 기억하세요.',
                    '당신의 따뜻함이 주변을 행복하게 만들어요.',
                    '모든 사람을 만족시킬 필요는 없어요.',
                    '자신을 위한 시간도 가지세요.'
                ]
            }
        },
        
        // 탐험가형
        ISTP: {
            name: '장인',
            nickname: 'The Virtuoso',
            emoji: '🔧',
            traits: ['논리적', '실용적', '탐구적', '독립적'],
            description: '손재주가 뛰어나고 실용적인 문제 해결을 즐기는 사람입니다. 도구와 기계를 다루는 데 능숙합니다.',
            strengths: ['논리적 사고', '위기 대처력', '실용성', '효율성'],
            weaknesses: ['무뚝뚝함', '장기 계획 어려움', '감정 표현 서툼'],
            fortune: {
                overall: '실용적인 문제를 해결하기 좋은 날입니다. 손으로 무언가를 만들어 보세요.',
                love: '말보다 행동으로 마음을 표현해 보세요.',
                career: '기술적인 문제에서 당신의 능력이 빛날 수 있어요.',
                advice: [
                    '가끔은 감정도 표현해 보세요. 주변 사람들이 기뻐할 거예요.',
                    '장기적인 계획도 세워보는 것이 도움이 될 수 있어요.',
                    '당신의 실용적인 접근이 문제를 해결할 거예요.',
                    '새로운 기술이나 도구를 배워보세요.',
                    '혼자만의 시간을 통해 에너지를 충전하세요.'
                ]
            }
        },
        
        ISFP: {
            name: '모험가',
            nickname: 'The Adventurer',
            emoji: '🎨',
            traits: ['예술적', '탐험적', '유연', '현재 중심'],
            description: '유연하고 매력적인 예술가입니다. 현재 순간을 즐기고 아름다움을 추구합니다.',
            strengths: ['감수성', '적응력', '창의성', '충성심'],
            weaknesses: ['장기 계획 어려움', '자기표현 서툼', '스트레스에 약함'],
            fortune: {
                overall: '감각적인 즐거움을 느낄 수 있는 날입니다. 예술이나 자연을 즐겨보세요.',
                love: '진심 어린 작은 행동이 상대방에게 감동을 줄 수 있어요.',
                career: '창의적인 업무에서 영감을 받을 수 있는 날입니다.',
                advice: [
                    '현재를 즐기되, 가끔은 미래도 생각해 보세요.',
                    '자신의 감정을 솔직하게 표현해 보세요.',
                    '당신의 예술적 감각이 빛을 발할 수 있어요.',
                    '새로운 경험을 두려워하지 마세요.',
                    '자연 속에서 에너지를 충전해 보세요.'
                ]
            }
        },
        
        ESTP: {
            name: '사업가',
            nickname: 'The Entrepreneur',
            emoji: '🏄',
            traits: ['대담', '실용적', '관찰력', '즉흥적'],
            description: '에너지 넘치고 실용적인 행동가입니다. 현재를 살며 즉흥적인 것을 즐깁니다.',
            strengths: ['적응력', '대담함', '관찰력', '사교성'],
            weaknesses: ['인내심 부족', '규칙 무시', '장기 계획 어려움'],
            fortune: {
                overall: '행동력이 빛나는 날입니다. 고민만 하지 말고 일단 시작해 보세요.',
                love: '자신감 있는 모습이 매력적으로 다가갈 수 있어요.',
                career: '빠른 판단력이 필요한 상황에서 능력을 발휘할 수 있어요.',
                advice: [
                    '즉흥적인 것도 좋지만, 가끔은 계획도 세워보세요.',
                    '당신의 에너지가 주변을 활기차게 만들어요.',
                    '결과를 생각하고 행동하는 연습도 필요해요.',
                    '새로운 도전을 두려워하지 마세요.',
                    '다른 사람의 감정도 고려하면 더 좋은 결과가 있을 거예요.'
                ]
            }
        },
        
        ESFP: {
            name: '연예인',
            nickname: 'The Entertainer',
            emoji: '🎭',
            traits: ['열정적', '즉흥적', '사교적', '재미추구'],
            description: '열정적이고 재미를 추구하는 사교의 달인입니다. 주변 사람들을 즐겁게 만드는 재능이 있습니다.',
            strengths: ['사교성', '낙관주의', '적응력', '실용성'],
            weaknesses: ['집중력 부족', '장기 계획 어려움', '비판에 민감'],
            fortune: {
                overall: '즐거움과 활력이 넘치는 날입니다. 주변 사람들과 함께 즐거운 시간을 보내세요.',
                love: '밝고 긍정적인 에너지가 상대방을 끌어당길 수 있어요.',
                career: '사람들과 어울리는 업무에서 좋은 성과를 낼 수 있어요.',
                advice: [
                    '즐거움도 좋지만, 중요한 일도 챙기세요.',
                    '당신의 밝은 에너지가 주변을 행복하게 만들어요.',
                    '가끔은 혼자만의 조용한 시간도 필요해요.',
                    '장기적인 목표도 세워보세요.',
                    '비판을 개인적으로 받아들이지 마세요. 성장의 기회예요.'
                ]
            }
        }
    }
};

// =====================================================
// MBTI 로직
// =====================================================
const MBTILogic = {
    selectedType: null,
    currentQuestionIndex: 0,
    answers: {},
    scores: { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 },
    
    /**
     * 테스트 초기화
     */
    initTest() {
        this.currentQuestionIndex = 0;
        this.answers = {};
        this.scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    },
    
    /**
     * 현재 질문 가져오기
     * @returns {Object} - 현재 질문 객체
     */
    getCurrentQuestion() {
        return MBTIData.questions[this.currentQuestionIndex];
    },
    
    /**
     * 답변 저장
     * @param {string} option - 'A' 또는 'B'
     */
    saveAnswer(option) {
        const question = this.getCurrentQuestion();
        this.answers[question.id] = option;
        
        // 점수 계산
        const selectedOption = option === 'A' ? question.optionA : question.optionB;
        const score = selectedOption.score;
        
        for (const [key, value] of Object.entries(score)) {
            this.scores[key] += value;
        }
    },
    
    /**
     * 다음 질문으로 이동
     * @returns {boolean} - 테스트 완료 여부
     */
    nextQuestion() {
        this.currentQuestionIndex++;
        return this.currentQuestionIndex >= MBTIData.questions.length;
    },
    
    /**
     * 이전 질문으로 이동
     */
    prevQuestion() {
        if (this.currentQuestionIndex > 0) {
            // 이전 답변의 점수 제거
            const prevQuestion = MBTIData.questions[this.currentQuestionIndex - 1];
            const prevAnswer = this.answers[prevQuestion.id];
            if (prevAnswer) {
                const prevOption = prevAnswer === 'A' ? prevQuestion.optionA : prevQuestion.optionB;
                const prevScore = prevOption.score;
                for (const [key, value] of Object.entries(prevScore)) {
                    this.scores[key] -= value;
                }
                delete this.answers[prevQuestion.id];
            }
            this.currentQuestionIndex--;
        }
    },
    
    /**
     * MBTI 유형 계산
     * @returns {string} - MBTI 유형 (예: 'INTJ')
     */
    calculateType() {
        let type = '';
        
        // E vs I
        type += this.scores.E >= this.scores.I ? 'E' : 'I';
        // S vs N
        type += this.scores.S >= this.scores.N ? 'S' : 'N';
        // T vs F
        type += this.scores.T >= this.scores.F ? 'T' : 'F';
        // J vs P
        type += this.scores.J >= this.scores.P ? 'J' : 'P';
        
        return type;
    },
    
    /**
     * MBTI 유형 선택 (기존 방식)
     * @param {string} type - MBTI 유형
     */
    selectType(type) {
        this.selectedType = type;
    },
    
    /**
     * 오늘의 조언 가져오기 (날짜 기반)
     * @param {string} type - MBTI 유형
     * @returns {string} - 오늘의 조언
     */
    getTodayAdvice(type) {
        const utils = FortuneMaru.utils;
        const todayStr = utils.getTodayString();
        
        // 시드 기반으로 조언 선택
        const seedStr = `mbti-advice-${type}-${todayStr}`;
        const seed = utils.hashCode(seedStr);
        const random = utils.seededRandom(seed);
        
        const advices = MBTIData.types[type].fortune.advice;
        const index = Math.floor(random() * advices.length);
        
        return advices[index];
    },
    
    /**
     * 결과 생성
     * @param {string} type - MBTI 유형
     * @returns {Object} - 결과 객체
     */
    getResult(type) {
        const typeData = MBTIData.types[type];
        const todayAdvice = this.getTodayAdvice(type);
        
        // 어떤 그룹에 속하는지 찾기
        let group = null;
        for (const [key, value] of Object.entries(MBTIData.groups)) {
            if (value.types.includes(type)) {
                group = { key, ...value };
                break;
            }
        }
        
        return {
            type,
            group,
            ...typeData,
            todayAdvice
        };
    }
};

// =====================================================
// MBTI 렌더러
// =====================================================
const MBTIRenderer = {
    /**
     * 테스트 UI 렌더링
     * @returns {string} - HTML 문자열
     */
    renderTest() {
        const question = MBTILogic.getCurrentQuestion();
        const currentIndex = MBTILogic.currentQuestionIndex;
        const totalQuestions = MBTIData.questions.length;
        const progress = Math.round(((currentIndex + 1) / totalQuestions) * 100);
        const prevAnswer = MBTILogic.answers[question.id];
        
        return `
            <div class="mbti-test-container">
                <div class="test-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <p class="progress-text">질문 ${currentIndex + 1} / ${totalQuestions}</p>
                </div>
                
                <div class="test-question">
                    <h3 class="question-text">${question.question}</h3>
                </div>
                
                <div class="test-options">
                    <button class="test-option-btn ${prevAnswer === 'A' ? 'selected' : ''}" data-option="A">
                        <span class="option-label">A</span>
                        <span class="option-text">${question.optionA.text}</span>
                    </button>
                    <button class="test-option-btn ${prevAnswer === 'B' ? 'selected' : ''}" data-option="B">
                        <span class="option-label">B</span>
                        <span class="option-text">${question.optionB.text}</span>
                    </button>
                </div>
                
                <div class="test-navigation">
                    <button class="test-nav-btn prev-btn ${currentIndex === 0 ? 'disabled' : ''}" ${currentIndex === 0 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i> 이전
                    </button>
                    <button class="test-nav-btn next-btn ${!prevAnswer ? 'disabled' : ''}" ${!prevAnswer ? 'disabled' : ''}>
                        ${currentIndex === totalQuestions - 1 ? '결과 보기' : '다음'} <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        `;
    },
    
    /**
     * 결과 렌더링
     * @param {Object} result - 결과 객체
     * @returns {string} - HTML 문자열
     */
    renderResult(result) {
        const traitsHtml = result.traits.map(trait => 
            `<span class="trait-tag">${trait}</span>`
        ).join('');
        
        const strengthsHtml = result.strengths.map(s => 
            `<li><i class="fas fa-check"></i> ${s}</li>`
        ).join('');
        
        const weaknessesHtml = result.weaknesses.map(w => 
            `<li><i class="fas fa-times"></i> ${w}</li>`
        ).join('');
        
        return `
            <div class="result-header">
                <h3>${result.emoji} ${result.type} - ${result.name}</h3>
                <p class="result-date">${result.nickname} | ${result.group.name}</p>
            </div>
            
            <div class="result-body">
                <div class="mbti-description">
                    <p>${result.description}</p>
                    <div class="trait-tags">
                        ${traitsHtml}
                    </div>
                </div>
                
                <div class="mbti-traits-grid">
                    <div class="traits-section">
                        <h4><i class="fas fa-plus-circle"></i> 강점</h4>
                        <ul class="traits-list strengths">
                            ${strengthsHtml}
                        </ul>
                    </div>
                    <div class="traits-section">
                        <h4><i class="fas fa-minus-circle"></i> 약점</h4>
                        <ul class="traits-list weaknesses">
                            ${weaknessesHtml}
                        </ul>
                    </div>
                </div>
                
                <div class="fortune-category">
                    <h4><i class="fas fa-star"></i> 총운</h4>
                    <p>${result.fortune.overall}</p>
                </div>
                
                <div class="fortune-category">
                    <h4><i class="fas fa-heart"></i> 애정운</h4>
                    <p>${result.fortune.love}</p>
                </div>
                
                <div class="fortune-category">
                    <h4><i class="fas fa-briefcase"></i> 직장운</h4>
                    <p>${result.fortune.career}</p>
                </div>
                
                <div class="today-advice">
                    <h4><i class="fas fa-lightbulb"></i> 오늘의 조언</h4>
                    <p class="advice-text">"${result.todayAdvice}"</p>
                </div>
                
                <div class="result-actions" style="text-align: center; margin-top: 2rem;">
                    <button class="restart-test-btn">
                        <i class="fas fa-redo"></i> 테스트 다시 하기
                    </button>
                </div>
            </div>
        `;
    }
};

// =====================================================
// 이벤트 핸들러
// =====================================================
$(document).ready(function() {
    // 테스트 시작
    function startTest() {
        MBTILogic.initTest();
        const testHtml = MBTIRenderer.renderTest();
        $('#mbti-test').html(testHtml);
        $('#mbti-result').attr('hidden', true).html('');
    }
    
    // 테스트 초기화
    startTest();
    
    // 답변 선택
    $(document).on('click', '.test-option-btn', function() {
        const option = $(this).data('option');
        const question = MBTILogic.getCurrentQuestion();
        
        // 답변 저장
        MBTILogic.saveAnswer(option);
        
        // UI 업데이트
        $('.test-option-btn').removeClass('selected');
        $(this).addClass('selected');
        $('.next-btn').removeClass('disabled').prop('disabled', false);
    });
    
    // 다음 질문
    $(document).on('click', '.next-btn', function() {
        if ($(this).hasClass('disabled')) return;
        
        const isComplete = MBTILogic.nextQuestion();
        
        if (isComplete) {
            // 테스트 완료 - 결과 표시
            const type = MBTILogic.calculateType();
            const result = MBTILogic.getResult(type);
            const html = MBTIRenderer.renderResult(result);
            $('#mbti-test').html('');
            FortuneMaru.ui.showResult('mbti-result', html);
        } else {
            // 다음 질문 표시
            const testHtml = MBTIRenderer.renderTest();
            $('#mbti-test').html(testHtml);
        }
    });
    
    // 이전 질문
    $(document).on('click', '.prev-btn', function() {
        if ($(this).hasClass('disabled')) return;
        
        MBTILogic.prevQuestion();
        const testHtml = MBTIRenderer.renderTest();
        $('#mbti-test').html(testHtml);
    });
    
    // 테스트 다시 시작
    $(document).on('click', '.restart-test-btn', function() {
        startTest();
    });
});

// 전역 내보내기
window.MBTIData = MBTIData;
window.MBTILogic = MBTILogic;
window.MBTIRenderer = MBTIRenderer;








