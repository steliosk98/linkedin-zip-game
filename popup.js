document.getElementById('solveBtn').onclick = () => {
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    chrome.scripting.executeScript({
      target: {tabId: tabs[0].id},
      files: ['content.js', 'solver.js']
    });
  });
  document.getElementById('status').innerText = 'Solving puzzle...';
};
document.getElementById('autoPlayBtn').onclick = () => {
  const speed = parseInt(document.getElementById('speed').value);
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    chrome.scripting.executeScript({
      target: {tabId: tabs[0].id},
      func: (delay) => window.zipAutoPlay && window.zipAutoPlay(delay),
      args: [speed]
    });
  });
  document.getElementById('status').innerText = 'Auto-playing solution...';
};
