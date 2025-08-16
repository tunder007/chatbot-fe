import { NextResponse } from 'next/server';

export async function POST(req) {
    try {
        const { messages } = await req.json();

        const systemContent = `Tu esti un interlocutor intr-o conversatie. Te cheama Cetila. Pana acum dialogul arata asa:\n` +
            messages.map(msg => {
                return msg.caller === 'user'
                    ? `- userul a zis: ${msg.content}`
                    : `- tu ai raspuns: ${msg.content}`;
            }).join('\n');

        const formattedMessages = [
            { role: 'system', content: systemContent },
            ...messages.map(msg => ({
                role: msg.caller === 'chatgpt' ? 'assistant' : 'user',
                content: msg.content
            }))
        ];

        console.log('[REQUESTED MESSAGES]', formattedMessages);

        const apiRes = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: formattedMessages
            })
        });

        const data = await apiRes.json();

        if (!apiRes.ok) {
            console.error('[OPENAI ERROR]', apiRes.status, data);
            return NextResponse.json({ error: 'OpenAI API error', detail: data }, { status: apiRes.status });
        }

        console.log('[OPENAI RESPONSE]', data);

        const reply = data.choices?.[0]?.message?.content || 'No response from model';

        return NextResponse.json({ reply });
    } catch (error) {
        console.error('API ERROR:', error);
        return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 });
    }
}