(function () {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  let recognition = null;
  let isRecording = false;
  let onStatusChange = null;
  let onFinalText = null;
  let onInterimText = null;

  function isSupported() {
    return !!SpeechRecognition;
  }

  function stop() {
    if (recognition && isRecording) {
      isRecording = false;
      try {
        recognition.stop();
      } catch (_) {
        // Ignore stop errors if already stopped
      }
    }
    if (onStatusChange) onStatusChange(false, "");
  }

  function start({ lang = "en-IN", onTranscript, onInterim, onStatus }) {
    if (!SpeechRecognition) {
      if (onStatus) onStatus(false, "Voice dictation is not supported in this browser. Try Chrome or Edge.");
      return false;
    }
    if (isRecording) {
      stop();
      return false;
    }

    onFinalText = onTranscript;
    onInterimText = onInterim;
    onStatusChange = onStatus;

    recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      isRecording = true;
      if (onStatusChange) onStatusChange(true, "Listening… speak naturally");
    };

    recognition.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalChunk += res[0].transcript;
        } else {
          interim += res[0].transcript;
        }
      }
      if (finalChunk && onFinalText) onFinalText(finalChunk.trim());
      if (onInterimText) onInterimText(interim.trim());
    };

    recognition.onerror = (event) => {
      isRecording = false;
      const msg =
        event.error === "not-allowed"
          ? "Microphone access denied. Please allow mic permission in your browser."
          : `Voice error: ${event.error}`;
      if (onStatusChange) onStatusChange(false, msg);
    };

    recognition.onend = () => {
      const wasRecording = isRecording;
      isRecording = false;
      if (onInterimText) onInterimText("");
      if (wasRecording && onStatusChange) {
        onStatusChange(false, "Dictation stopped.");
      }
    };

    try {
      recognition.start();
      return true;
    } catch (_) {
      isRecording = false;
      if (onStatusChange) onStatusChange(false, "Could not start microphone.");
      return false;
    }
  }

  window.APP_SPEECH = {
    isSupported,
    isRecording: () => isRecording,
    start,
    stop
  };
})();

