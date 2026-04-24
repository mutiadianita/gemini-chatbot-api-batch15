const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const darkModeToggle = document.getElementById('dark-mode-toggle');

// Store conversation history for API
const conversation = [];

// Dark mode initialization
const isDarkMode = localStorage.getItem('darkMode') === 'true';
if (isDarkMode) {
  document.body.classList.add('dark-mode');
  darkModeToggle.textContent = '☀️';
}

// Dark mode toggle
darkModeToggle.addEventListener('click', function () {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('darkMode', isDark);
  darkModeToggle.textContent = isDark ? '☀️' : '🌙';
});

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat and conversation history
  appendMessage('user', userMessage);
  conversation.push({ role: 'user', text: userMessage });
  input.value = '';

  // Add loading animation (will be replaced with actual response)
  const thinkingElement = appendMessage('bot', 'loading');

  try {
    // Send request to backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    // Check if result exists in response
    if (!data.result) {
      throw new Error('No response received from server');
    }

    const botMessage = data.result;
    
    // Clean markdown formatting from response
    const cleanMessage = cleanMarkdown(botMessage);

    // Replace loading animation with actual response
    thinkingElement.textContent = cleanMessage;
    thinkingElement.classList.remove('loading');

    // Add bot message to conversation history
    conversation.push({ role: 'model', text: botMessage });
  } catch (error) {
    console.error('Chat error:', error);
    
    // Replace loading with error message
    thinkingElement.textContent = 'Failed to get response from server.';
    thinkingElement.classList.remove('loading');
    
    // Remove the user message from history if the request failed
    conversation.pop();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  
  if (text === 'loading') {
    msg.classList.add('loading');
    msg.innerHTML = '<span class="loading-dots"><span></span><span></span><span></span></span>';
  } else {
    msg.textContent = text;
  }
  
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

function cleanMarkdown(text) {
  // Remove markdown bold and italic
  text = text.replace(/\*\*(.*?)\*\*/g, '$1');  // Remove **text**
  text = text.replace(/\*(.*?)\*/g, '$1');      // Remove *text*
  text = text.replace(/__(.*?)__/g, '$1');      // Remove __text__
  text = text.replace(/_(.*?)_/g, '$1');        // Remove _text_
  text = text.replace(/`(.*?)`/g, '$1');        // Remove `code`
  
  // Remove markdown bullet points and convert to plain text
  text = text.replace(/^\s*[\*\-\+]\s+/gm, '• ');
  
  // Remove markdown headers
  text = text.replace(/^#+\s+/gm, '');
  
  // Remove markdown links [text](url) -> text
  text = text.replace(/\[(.*?)\]\((.*?)\)/g, '$1');
  
  return text.trim();
}
