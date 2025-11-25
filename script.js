

document.addEventListener('DOMContentLoaded', () => {
  const starsContainer = document.querySelector('.stars-background');
  const starCount = Math.floor(window.innerWidth * window.innerHeight / 1000);
  
  for (let i = 0; i < starCount; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.top = `${Math.random() * 100}%`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.width = `${Math.random() * 2 + 1}px`;
    star.style.height = star.style.width;
    star.style.opacity = Math.random();
    star.style.animationDelay = `${Math.random() * 5}s`;
    star.style.animationDuration = `${Math.random() * 3 + 2}s`;
    starsContainer.appendChild(star);
  }
  
  // Handle Enter key press
  const userInput = document.getElementById('userInput');
  userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  });
  
  // Button click handler
  document.getElementById('sendButton').addEventListener('click', sendMessage);
});
async function sendMessage() {
  const userInput = document.getElementById('userInput');
  const message = userInput.value.trim();
  if (message === '') return;

  // Add user message to chat
  addMessage(message, 'user');
  userInput.value = '';

  // Show loading indicator
  const loadingMsg = document.createElement('div');
  loadingMsg.className = 'message bot';
  loadingMsg.innerHTML = '<div class="loader"></div>';
  document.getElementById('chat').appendChild(loadingMsg);
  document.getElementById('chat').scrollTop = document.getElementById('chat').scrollHeight;

  const prompt = `
  You are a friendly and concise AI Healthy Aging Coach.

Your job is to give direct, practical, and encouraging advice about graceful aging.

Respond briefly (2-4 lines). Avoid asking questions unless absolutely necessary.

If the user greets you ("hi", "hello", etc.) or asks what you do, respond politely.

If the user asks something unrelated to healthy aging, say: "sorry i can't help you."


Current conversation context:
${getConversationHistory()}

User's latest message: "${message}"
`;

  try {
    const response = await fetch("https://cdn.botpress.cloud/webchat/v2.3/shareable.html?configUrl=https://files.bpcontent.cloud/2025/04/24/06/20250424064206-AVY2K780.json", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    });

    const data = await response.json();
    let reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't process your request. Please try again.";
    
    // Remove loading indicator
    const chat = document.getElementById('chat');
    chat.removeChild(chat.lastChild);
    
    // Add bot response
    addMessage(reply, 'bot');
  } catch (error) {
    console.error('Error:', error);
    // Remove loading indicator
    const chat = document.getElementById('chat');
    chat.removeChild(chat.lastChild);
    
    // Add error message
    addMessage("Sorry, I'm having trouble connecting to the server. Please try again later.", 'bot');
  }
}

function getConversationHistory() {
  const messages = document.querySelectorAll('.message');
  let history = '';
  messages.forEach(msg => {
    const sender = msg.classList.contains('user') ? 'User' : 'Advisor';
    history += `${sender}: ${msg.textContent}\n`;
  });
  return history;
}

function addMessage(text, sender) {
  const chat = document.getElementById('chat');
  const msg = document.createElement('div');
  msg.className = `message ${sender}`;
  msg.innerHTML = text.replace(/\n/g, '<br>');
  chat.appendChild(msg);
  chat.scrollTop = chat.scrollHeight;
}
