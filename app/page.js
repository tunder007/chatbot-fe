'use client';
import { useState } from 'react';

export default function Home() {
    const [message, setMessage] = useState(''); // ce transmitem api-ului
    const [messages, setMessages] = useState([]); // lista de mesaje
    const [loading, setLoading] = useState(false); // waiting for the API response

    const sendMessage = async () => {
        if (!message.trim()) return;
        const userMessage = { caller: 'user', content: message };
        setMessages((prev) => [...prev, userMessage]);
        setMessage('');
        setLoading(true);
        const res = await fetch('/api/chatgpt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: [...messages, userMessage] })
        });
        const data = await res.json();
        const assistantMessage = { caller: 'chatgpt', content: data.reply };
        setMessages((prev) => [...prev, assistantMessage]);
        setLoading(false);
    };

    return (
        <div className="flex flex-col items-center min-h-screen w-full bg-blue-100 p-4">
            <h1 className="text-2xl font-bold mb-4 text-black">ChatGPT Demo</h1>
            <div className="w-full max-w-2xl flex flex-col gap-2 p-4 bg-white/80 rounded overflow-y-auto h-[70vh] text-black border-2 border-gray-500">
                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        className={`p-3 rounded-lg max-w-[80%] ${msg.caller === 'user'
                            ? 'bg-blue-700 text-white self-end'
                            : 'bg-gray-800 text-white self-start'
                            }`}
                    >
                        {msg.content}
                    </div>
                ))}
                {loading && (
                    <div className="p-3 rounded-lg bg-gray-700 text-white self-start">
                        Se încarcă răspunsul...
                    </div>
                )}
            </div>
            <div className="w-full max-w-2xl mt-4 flex gap-2 text-black">
                <textarea
                    className="flex-1 p-2 rounded border resize-none bg-blue-200/80"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Scrie un mesaj..."
                />
                <button
                    onClick={sendMessage}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Trimite
                </button>
            </div>
        </div>
    );
}
