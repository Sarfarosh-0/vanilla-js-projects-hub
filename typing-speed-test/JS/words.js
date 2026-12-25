(function (root) {
  "use strict";

  const app = (root.TypingTest = root.TypingTest || {});

  const COMMON_WORDS = [
    "the", "be", "to", "of", "and", "a", "in", "that", "have", "it",
    "for", "not", "on", "with", "he", "as", "you", "do", "at", "this",
    "but", "his", "by", "from", "they", "we", "say", "her", "she", "or",
    "an", "will", "my", "one", "all", "would", "there", "their", "what", "so",
    "up", "out", "if", "about", "who", "get", "which", "go", "me", "when",
    "make", "can", "like", "time", "no", "just", "him", "know", "take", "people",
    "into", "year", "your", "good", "some", "could", "them", "see", "other", "than",
    "then", "now", "look", "only", "come", "its", "over", "think", "also", "back",
    "after", "use", "two", "how", "our", "work", "first", "well", "way", "even",
    "new", "want", "because", "any", "these", "give", "day", "most", "us", "is",
    "are", "was", "were", "been", "being", "had", "has", "did", "does", "done",
    "more", "very", "much", "many", "such", "long", "great", "little", "own", "old",
    "right", "big", "high", "small", "large", "next", "early", "young", "few", "public",
    "same", "able", "still", "last", "never", "always", "often", "around", "near", "far",
    "hand", "place", "world", "house", "room", "door", "window", "table", "chair", "book",
    "page", "line", "word", "letter", "name", "story", "note", "paper", "pen", "desk",
    "light", "dark", "night", "morning", "evening", "week", "month", "hour", "minute", "second",
    "water", "fire", "earth", "wind", "rain", "snow", "cloud", "sun", "moon", "star",
    "tree", "leaf", "river", "ocean", "mountain", "valley", "road", "path", "bridge", "city",
    "town", "street", "garden", "park", "field", "stone", "sand", "glass", "metal", "wood",
    "sound", "voice", "music", "song", "quiet", "clear", "bright", "warm", "cool", "cold",
    "fast", "slow", "quick", "steady", "calm", "sharp", "soft", "hard", "deep", "wide",
    "open", "close", "start", "begin", "stop", "keep", "hold", "turn", "move", "walk",
    "run", "jump", "stand", "sit", "wait", "watch", "listen", "speak", "talk", "read",
    "write", "learn", "study", "teach", "build", "create", "design", "plan", "check", "test",
    "find", "search", "solve", "fix", "help", "share", "send", "bring", "carry", "leave",
    "reach", "grow", "change", "follow", "lead", "play", "win", "try", "hope", "feel",
    "smile", "laugh", "dream", "focus", "memory", "skill", "speed", "rhythm", "craft", "habit",
    "simple", "clean", "modern", "classic", "direct", "honest", "patient", "ready", "true", "real"
  ];

  const QUOTES = [
    {
      text: "The happiness of your life depends upon the quality of your thoughts.",
      author: "Marcus Aurelius"
    },
    {
      text: "We suffer more often in imagination than in reality.",
      author: "Seneca"
    },
    {
      text: "Excellence is never an accident. It is always the result of high intention and skillful execution.",
      author: "Aristotle"
    },
    {
      text: "It does not matter how slowly you go as long as you do not stop.",
      author: "Confucius"
    },
    {
      text: "An investment in knowledge always pays the best interest.",
      author: "Benjamin Franklin"
    },
    {
      text: "Tell me and I forget. Teach me and I remember. Involve me and I learn.",
      author: "Benjamin Franklin"
    },
    {
      text: "Beware; for I am fearless, and therefore powerful.",
      author: "Mary Shelley"
    },
    {
      text: "There is no charm equal to tenderness of heart.",
      author: "Jane Austen"
    },
    {
      text: "That brain of mine is something more than merely mortal, as time will show.",
      author: "Ada Lovelace"
    },
    {
      text: "A man who dares to waste one hour of time has not discovered the value of life.",
      author: "Charles Darwin"
    },
    {
      text: "Do not go where the path may lead, go instead where there is no path and leave a trail.",
      author: "Ralph Waldo Emerson"
    },
    {
      text: "Success usually comes to those who are too busy to be looking for it.",
      author: "Henry David Thoreau"
    },
    {
      text: "Hope is the thing with feathers that perches in the soul and sings the tune without the words.",
      author: "Emily Dickinson"
    },
    {
      text: "Always bear in mind that your own resolution to succeed is more important than any other.",
      author: "Abraham Lincoln"
    },
    {
      text: "Without a struggle, there can be no progress.",
      author: "Frederick Douglass"
    },
    {
      text: "The present is theirs; the future, for which I really worked, is mine.",
      author: "Nikola Tesla"
    },
    {
      text: "Nothing in life is to be feared, it is only to be understood. Now is the time to understand more, so that we may fear less.",
      author: "Marie Curie"
    },
    {
      text: "Simplicity is the ultimate sophistication.",
      author: "Leonardo da Vinci"
    },
    {
      text: "The beginning is the most important part of the work.",
      author: "Plato"
    },
    {
      text: "He who is not a good servant will not be a good master.",
      author: "Plato"
    },
    {
      text: "No man is free who is not master of himself.",
      author: "Epictetus"
    },
    {
      text: "The secret of getting ahead is getting started. Break complex tasks into small manageable steps and start on the first one.",
      author: "Mark Twain"
    },
    {
      text: "Keep your face always toward the sunshine, and shadows will fall behind you.",
      author: "Walt Whitman"
    },
    {
      text: "The journey of a thousand miles begins with a single step.",
      author: "Lao Tzu"
    },
    {
      text: "In the midst of chaos, there is also opportunity.",
      author: "Sun Tzu"
    }
  ];

  const PUNCTUATION_MARKS = [",", ",", ",", ".", ".", ";", ":", "?", "!"];
  const SENTENCE_ENDERS = new Set([".", "?", "!"]);

  function randomInt(max) {
    return Math.floor(Math.random() * max);
  }

  function capitalizeWord(word) {
    if (!word) return word;
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  function pickRandomWord(prevWord) {
    let candidate = COMMON_WORDS[randomInt(COMMON_WORDS.length)];
    let guard = 0;
    while (candidate === prevWord && guard < 5) {
      candidate = COMMON_WORDS[randomInt(COMMON_WORDS.length)];
      guard++;
    }
    return candidate;
  }

  function generateNumberToken() {
    const roll = Math.random();
    if (roll < 0.35) {
      return String(randomInt(90) + 10);
    }
    if (roll < 0.75) {
      return String(randomInt(900) + 100);
    }
    return String(1980 + randomInt(50));
  }

  function generateWords(count, difficulty, state) {
    const safeCount = Math.max(1, Number(count) || 25);
    const diff = difficulty === "medium" || difficulty === "hard" ? difficulty : "easy";
    const genState = state
      ? {
          prevWord: state.prevWord || "",
          capitalizeNext: Boolean(state.capitalizeNext),
          wordsSincePunct: Number(state.wordsSincePunct) || 0
        }
      : {
          prevWord: "",
          capitalizeNext: diff !== "easy",
          wordsSincePunct: 0
        };

    const output = [];

    for (let i = 0; i < safeCount; i++) {
      let token;
      const isNumber = diff === "hard" && Math.random() < 0.18;

      if (isNumber) {
        token = generateNumberToken();
        genState.prevWord = token;
        genState.capitalizeNext = false;
      } else {
        const base = pickRandomWord(genState.prevWord);
        genState.prevWord = base;
        token = base;

        if (diff !== "easy") {
          if (genState.capitalizeNext || Math.random() < 0.16) {
            token = capitalizeWord(token);
            genState.capitalizeNext = false;
          }
        }
      }

      genState.wordsSincePunct++;

      if (diff !== "easy" && genState.wordsSincePunct >= 3 && Math.random() < 0.28) {
        const mark = PUNCTUATION_MARKS[randomInt(PUNCTUATION_MARKS.length)];
        token += mark;
        genState.wordsSincePunct = 0;
        if (SENTENCE_ENDERS.has(mark)) {
          genState.capitalizeNext = true;
        }
      }

      output.push(token);
    }

    return {
      words: output,
      state: genState
    };
  }

  function pickQuote(excludeIndex) {
    let index = randomInt(QUOTES.length);
    if (QUOTES.length > 1 && index === excludeIndex) {
      index = (index + 1 + randomInt(QUOTES.length - 1)) % QUOTES.length;
    }
    const chosen = QUOTES[index];
    return {
      index: index,
      words: chosen.text.trim().split(/\s+/),
      author: chosen.author,
      text: chosen.text
    };
  }

  app.words = {
    COMMON_WORDS: COMMON_WORDS,
    QUOTES: QUOTES,
    generateWords: generateWords,
    pickQuote: pickQuote
  };
})(typeof window !== "undefined" ? window : globalThis);
