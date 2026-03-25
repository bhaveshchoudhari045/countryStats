// background.js — Opens Geopolitica as a full-screen tab when the extension icon is clicked
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({
    url: chrome.runtime.getURL('popup.html'),
    active: true,
  });
});
