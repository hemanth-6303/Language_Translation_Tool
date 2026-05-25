const languages = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh-CN", name: "Chinese (Simplified)" },
  { code: "ar", name: "Arabic" },
  { code: "bn", name: "Bengali" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "mr", name: "Marathi" },
  { code: "gu", name: "Gujarati" },
  { code: "kn", name: "Kannada" },
  { code: "ml", name: "Malayalam" },
  { code: "pa", name: "Punjabi" },
  { code: "ur", name: "Urdu" },
];

const form = document.querySelector("#translatorForm");
const sourceLanguage = document.querySelector("#sourceLanguage");
const targetLanguage = document.querySelector("#targetLanguage");
const sourceText = document.querySelector("#sourceText");
const translatedText = document.querySelector("#translatedText");
const statusMessage = document.querySelector("#statusMessage");
const translateButton = document.querySelector("#translateButton");
const swapButton = document.querySelector("#swapButton");
const copyButton = document.querySelector("#copyButton");
const speakButton = document.querySelector("#speakButton");
const characterCount = document.querySelector("#characterCount");

function fillLanguageSelect(selectElement, defaultCode) {
  const fragment = document.createDocumentFragment();

  languages.forEach((language) => {
    const option = document.createElement("option");
    option.value = language.code;
    option.textContent = language.name;
    option.selected = language.code === defaultCode;
    fragment.append(option);
  });

  selectElement.append(fragment);
}

function setLoading(isLoading) {
  translateButton.disabled = isLoading;
  translateButton.textContent = isLoading ? "Translating..." : "Translate";
  statusMessage.textContent = isLoading ? "Contacting translation API..." : "";
}

function setResult(text) {
  translatedText.textContent = text || "Your translation will appear here.";
  copyButton.disabled = !text;
  speakButton.disabled = !text;
}

async function translateText(text, from, to) {
  const params = new URLSearchParams({
    q: text,
    langpair: `${from}|${to}`,
  });

  const response = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`);

  if (!response.ok) {
    throw new Error("The translation service is not responding.");
  }

  const data = await response.json();
  const translated = data?.responseData?.translatedText;

  if (!translated) {
    throw new Error(data?.responseDetails || "No translation was returned.");
  }

  return translated;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = sourceText.value.trim();
  const from = sourceLanguage.value;
  const to = targetLanguage.value;

  if (!text) {
    statusMessage.textContent = "Enter text to translate.";
    sourceText.focus();
    return;
  }

  if (from === to) {
    statusMessage.textContent = "Choose two different languages.";
    targetLanguage.focus();
    return;
  }

  try {
    setLoading(true);
    setResult("");
    const result = await translateText(text, from, to);
    setResult(result);
    statusMessage.textContent = "Translation complete.";
  } catch (error) {
    setResult("");
    statusMessage.textContent = error.message || "Something went wrong while translating.";
  } finally {
    setLoading(false);
  }
});

sourceText.addEventListener("input", () => {
  characterCount.textContent = `${sourceText.value.length} / ${sourceText.maxLength}`;
});

swapButton.addEventListener("click", () => {
  const previousSource = sourceLanguage.value;
  sourceLanguage.value = targetLanguage.value;
  targetLanguage.value = previousSource;

  if (translatedText.textContent && translatedText.textContent !== "Your translation will appear here.") {
    sourceText.value = translatedText.textContent;
    characterCount.textContent = `${sourceText.value.length} / ${sourceText.maxLength}`;
    setResult("");
  }
});

copyButton.addEventListener("click", async () => {
  const text = translatedText.textContent;

  try {
    await navigator.clipboard.writeText(text);
    statusMessage.textContent = "Copied translation.";
  } catch {
    statusMessage.textContent = "Copy is unavailable in this browser.";
  }
});

speakButton.addEventListener("click", () => {
  const text = translatedText.textContent;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = targetLanguage.value;
  window.speechSynthesis.speak(utterance);
});

fillLanguageSelect(sourceLanguage, "en");
fillLanguageSelect(targetLanguage, "hi");
