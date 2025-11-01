chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action) {
    // Get the current active tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length === 0) {
        chrome.runtime.sendMessage({ error: "No active tab found." });
        return;
      }
      const tabId = tabs[0].id;

      // Inject a script to get the selected text
      chrome.scripting.executeScript({
        target: { tabId: tabId },
        function: getSelectedText,
      }, (injectionResults) => {
        if (chrome.runtime.lastError) {
          chrome.runtime.sendMessage({ error: chrome.runtime.lastError.message });
          return;
        }
        if (!injectionResults || injectionResults.length === 0) {
          chrome.runtime.sendMessage({ error: "Could not get selected text." });
          return;
        }

        const selectedText = injectionResults[0].result;
        if (selectedText) {
          processText(request.action, selectedText);
        } else {
          chrome.runtime.sendMessage({ error: "No text selected." });
        }
      });
    });
  }
  return true; // To indicate that we will respond asynchronously
});

function getSelectedText() {
  return window.getSelection().toString();
}

async function processText(action, text) {
  try {
    const availability = await chrome.ai.canCreateGenericSession();
    if (availability !== "readily") {
      chrome.runtime.sendMessage({ error: "AI is not available." });
      return;
    }

    let result;
    switch (action) {
      case 'simplify':
        const rewriter = await chrome.ai.createTextRewriter();
        result = await rewriter.rewrite(text, { tone: 'simpler' });
        break;
      case 'summarize':
        const summarizer = await chrome.ai.createTextSummarizer();
        result = await summarizer.summarize(text);
        break;
      case 'translate':
        const { targetLanguage = 'es' } = await chrome.storage.sync.get('targetLanguage');
        const translator = await chrome.ai.createTranslator('en', targetLanguage);
        result = await translator.translate(text);
        break;
      default:
        chrome.runtime.sendMessage({ error: "Unknown action." });
        return;
    }
    chrome.runtime.sendMessage({ data: result });
  } catch (e) {
    chrome.runtime.sendMessage({ error: e.message });
  }
}