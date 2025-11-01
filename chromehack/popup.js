document.addEventListener('DOMContentLoaded', () => {
  const simplifyBtn = document.getElementById('simplify');
  const summarizeBtn = document.getElementById('summarize');
  const translateBtn = document.getElementById('translate');
  const resultDiv = document.getElementById('result');
  const loader = document.querySelector('.loader');

  function handleAction(action) {
    resultDiv.textContent = '';
    loader.style.display = 'block';
    chrome.runtime.sendMessage({ action });
  }

  simplifyBtn.addEventListener('click', () => handleAction('simplify'));
  summarizeBtn.addEventListener('click', () => handleAction('summarize'));
  translateBtn.addEventListener('click', () => handleAction('translate'));

  // Listen for results from the background script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (sender.tab) {
        return; // Ignore messages from content scripts
    }
    loader.style.display = 'none';
    if (message.data) {
      resultDiv.textContent = message.data;
    }
    if (message.error) {
        resultDiv.textContent = `Error: ${message.error}`;
    }
  });
});