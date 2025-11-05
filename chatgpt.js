let chatHistory = [
  {
    role: 'system',
    content: 'You are a friendly, intelligent AI assistant. You explain things clearly, step-by-step, and always stay positive and helpful.'
  }
];


async function sendMessage() {
    const apiKey = document.getElementById('apiKey').value;
    const prompt = document.getElementById('prompt').value;
    const responseDiv = document.getElementById('response');
    const sendBtn = document.getElementById('sendBtn');

    if (!apiKey) {
        responseDiv.className = 'response-box error';
        responseDiv.textContent = 'Please enter your API key';
        return;
    }

    if (!prompt) {
        responseDiv.className = 'response-box error';
        responseDiv.textContent = 'Please enter a message';
        return;
    }

    // Add user message to conversation memory
    chatHistory.push({
        role: 'user',
        content: prompt
    });

    // UI Loading
    responseDiv.className = 'response-box loading';
    responseDiv.textContent = 'Thinking...';
    sendBtn.disabled = true;

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: chatHistory, // <-- now sending the entire history
                temperature: 0.7,
                max_tokens: 1024
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || 'API request failed');
        }

        const botReply = data.choices[0].message.content;

        // Show response
        responseDiv.className = 'response-box';
        responseDiv.textContent = botReply;

        // Store bot reply in memory too
        chatHistory.push({
            role: 'assistant',
            content: botReply
        });

        // Clear input
        document.getElementById('prompt').value = '';

    } catch (error) {
        responseDiv.className = 'response-box error';
        responseDiv.textContent = `Error: ${error.message}`;

    } finally {
        sendBtn.disabled = false;
    }
}


// Allow Enter key to send (Shift+Enter for new line)
document.getElementById('prompt').addEventListener('keydown', function(e) {
if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey) {
e.preventDefault();
sendMessage();
}
});