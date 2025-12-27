/**
 * Netlify Serverless Function - Gemini API Proxy
 * 
 * 환경 변수: GEMINI_API_KEY
 */

exports.handler = async (event, context) => {
    // CORS 헤더 설정
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Content-Type': 'application/json'
    };

    // OPTIONS 요청 처리 (CORS preflight)
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: ''
        };
    }

    // POST 요청만 허용
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    try {
        // 환경 변수에서 API 키 가져오기
        const API_KEY = process.env.GEMINI_API_KEY;
        
        // 로깅 (프로덕션에서는 콘솔 로그가 Netlify Functions 로그에 기록됨)
        console.log('[Netlify Function] Gemini API 호출 시작');
        console.log('[Netlify Function] API 키 존재 여부:', API_KEY ? '✅ 설정됨' : '❌ 없음');
        
        if (!API_KEY) {
            console.error('[Netlify Function] GEMINI_API_KEY 환경 변수가 설정되지 않았습니다.');
            return {
                statusCode: 500,
                headers,
                body: JSON.stringify({ 
                    error: 'API key not configured. Please set GEMINI_API_KEY environment variable in Netlify dashboard.' 
                })
            };
        }

        // 요청 본문 파싱
        // 기본 모델: gemini-2.5-flash-lite (무료 티어, 하루 약 1,000 요청 가능)
        const { prompt, model = 'gemini-2.5-flash-lite' } = JSON.parse(event.body);

        if (!prompt) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ error: 'Prompt is required' })
            };
        }

        // Gemini API 호출
        // Netlify Functions는 Node.js 18+를 사용하므로 fetch가 내장되어 있습니다
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
        
        console.log(`[Netlify Function] 모델 ${model}로 Gemini API 호출`);
        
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
            const errorData = await response.json().catch(() => ({}));
            return {
                statusCode: response.status,
                headers,
                body: JSON.stringify({
                    error: errorData.error?.message || `API 호출 실패: ${response.status}`,
                    status: response.status
                })
            };
        }

        const data = await response.json();

        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            console.log('[Netlify Function] Gemini API 호출 성공');
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    text: data.candidates[0].content.parts[0].text
                })
            };
        } else {
            console.error('[Netlify Function] API 응답 형식 오류:', data);
            return {
                statusCode: 500,
                headers,
                body: JSON.stringify({ error: 'API 응답 형식 오류' })
            };
        }
    } catch (error) {
        console.error('Gemini API Function 오류:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ 
                error: error.message || 'Internal server error' 
            })
        };
    }
};

