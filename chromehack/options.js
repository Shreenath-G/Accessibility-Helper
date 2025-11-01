document.addEventListener('DOMContentLoaded', () => {
  const saveBtn = document.getElementById('save');
  const languageSelect = document.getElementById('target-language');
  const statusDiv = document.getElementById('status');

  // Load saved language
  chrome.storage.sync.get('targetLanguage', (data) => {
    if (data.targetLanguage) {
      languageSelect.value = data.targetLanguage;
    }
  });

  // Save language
  saveBtn.addEventListener('click', () => {
    const targetLanguage = languageSelect.value;
    chrome.storage.sync.set({ targetLanguage }, () => {
      statusDiv.textContent = 'Options saved.';
      setTimeout(() => {
        statusDiv.textContent = '';
      }, 1500);
    });
  });
});