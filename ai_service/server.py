import json
import os
from http.server import BaseHTTPRequestHandler, HTTPServer


EMOTION_LEXICON = {
    "overwhelmed": ["overwhelmed", "burnout", "pressure", "burdened", "exhausted", "flooded", "packed", "too much"],
    "anxious": ["anxious", "anxiety", "nervous", "worried", "panic", "afraid", "uneasy", "restless", "scared"],
    "sad": ["sad", "down", "depressed", "hopeless", "lonely", "upset", "crying", "hurt", "heartbroken", "miserable"],
    "stressed": ["stress", "stressed", "tense", "deadline", "frustrated", "irritated", "under pressure", "under stress"],
    "calm": ["calm", "peaceful", "okay", "stable", "fine", "relaxed", "settled", "steady", "balanced"],
    "happy": ["happy", "great", "good", "excited", "joyful", "motivated", "grateful", "cheerful", "better"],
    "tired": ["tired", "sleepy", "drained", "fatigue", "fatigued", "worn out", "low energy", "sleep deprived"],
    "angry": ["angry", "mad", "furious", "annoyed", "resentful", "irritated", "rage", "pissed"],
    "lonely": ["left out", "alone", "isolated", "ignored", "unseen", "abandoned", "disconnected"],
    "confused": ["confused", "blank", "lost", "stuck", "unclear", "unsure", "mixed up"],
    "ashamed": ["ashamed", "embarrassed", "guilty", "regret", "worthless", "disappointed in myself"],
    "focused": ["productive", "focused", "clear minded", "locked in", "on track"],
}

PHRASE_BOOSTS = {
    "overwhelmed": ["cant handle this", "too much for me", "everything at once"],
    "anxious": ["my chest feels tight", "what if", "overthinking", "my heart is racing"],
    "sad": ["feel like crying", "feel empty", "nothing feels good", "i miss"],
    "stressed": ["cant focus", "too many deadlines", "too many assignments"],
    "tired": ["no energy", "burned out", "want to sleep all day", "mentally drained"],
    "lonely": ["no one understands", "feel left out", "nobody cares", "i feel alone"],
    "confused": ["dont know what to do", "my mind is blank", "i am lost"],
    "ashamed": ["i hate myself", "i messed everything up", "i feel like a failure"],
    "happy": ["things are going well", "i feel amazing", "today feels good"],
    "calm": ["i feel at peace", "i am okay now", "i feel settled"],
    "focused": ["i am locked in", "i can finally focus", "i feel clear"],
}

QUESTION_INTENTS = {
    "stress": {
        "patterns": ["how to reduce stress", "handle stress", "manage stress", "stress relief", "too much stress"],
        "reply": "Stress usually gets easier when we make it smaller and more visible. Start by naming the main pressure, then choose one next action instead of trying to solve the whole mountain at once.",
        "suggestion": "Try a 3 step reset: breathe slowly for 60 seconds, write your top 3 worries, then circle the one task you can do in the next 10 minutes.",
        "nextPrompt": "What is the biggest source of stress right now: exams, deadlines, family, relationships, or something else?",
        "emotion": "stressed",
        "sentiment": "negative",
    },
    "anxiety": {
        "patterns": ["how to calm anxiety", "calm my anxiety", "anxiety attack", "panic attack", "stop overthinking", "how to stop worrying", "calm down"],
        "reply": "Anxiety can feel like your brain is trying to protect you by shouting. We can lower the volume first, then think clearly after your body settles.",
        "suggestion": "Use the 5-4-3-2-1 grounding method: notice 5 things you see, 4 you feel, 3 you hear, 2 you smell, and 1 slow breath you can control.",
        "nextPrompt": "What thought keeps repeating the most in your mind right now?",
        "emotion": "anxious",
        "sentiment": "negative",
    },
    "sadness": {
        "patterns": ["what to do when sad", "i feel sad", "feeling low", "how to feel better", "depressed today"],
        "reply": "Feeling low does not mean you are failing. It means something in you needs care, rest, connection, or gentler expectations for a while.",
        "suggestion": "Pick one small caring action: drink water, open a window, send one honest message, or write three lines about what hurts.",
        "nextPrompt": "Do you know what triggered this sadness today, or has it been slowly building?",
        "emotion": "sad",
        "sentiment": "negative",
    },
    "sleep": {
        "patterns": ["cant sleep", "cannot sleep", "sleep problem", "insomnia", "not sleeping", "how to sleep"],
        "reply": "Poor sleep can make emotions feel louder and problems feel heavier. The goal tonight is not perfect sleep; it is giving your body a calmer landing.",
        "suggestion": "Try a 20 minute wind-down: dim the screen, avoid scrolling, stretch lightly, and write tomorrow's first task so your brain can stop rehearsing it.",
        "nextPrompt": "Is your sleep disturbed because of thoughts, phone use, schedule, or physical restlessness?",
        "emotion": "tired",
        "sentiment": "negative",
    },
    "exam": {
        "patterns": ["exam stress", "study stress", "how to study", "exam anxiety", "assignment deadline", "deadline pressure"],
        "reply": "Study pressure feels scarier when everything is floating in your head. A simple plan can turn panic into movement.",
        "suggestion": "Use a 25 minute study sprint: choose one topic, set a timer, keep your phone away, and write one tiny summary after the timer ends.",
        "nextPrompt": "Which subject or task is creating the most pressure right now?",
        "emotion": "stressed",
        "sentiment": "negative",
    },
    "motivation": {
        "patterns": ["no motivation", "motivate me", "i feel lazy", "how to start", "procrastinating", "procrastination"],
        "reply": "Motivation often arrives after starting, not before. We can make the starting line ridiculously small so your brain stops resisting it.",
        "suggestion": "Try the 2 minute rule: work on the task for only 2 minutes. You are allowed to stop after that, but momentum often wakes up once you begin.",
        "nextPrompt": "What is one task you are avoiding right now?",
        "emotion": "confused",
        "sentiment": "negative",
    },
    "loneliness": {
        "patterns": ["i feel lonely", "no one understands", "nobody cares", "feel alone", "left out"],
        "reply": "Loneliness can make you feel invisible, but your need for connection is completely human. You do not have to carry it silently.",
        "suggestion": "Send one low-pressure message to someone safe, like: 'I have been feeling a bit off today. Can we talk for a few minutes?'",
        "nextPrompt": "Do you feel lonely because of a specific person, or more generally disconnected from everyone?",
        "emotion": "lonely",
        "sentiment": "negative",
    },
    "breathing": {
        "patterns": ["breathing exercise", "give me a breathing exercise", "box breathing", "breath exercise", "grounding exercise", "relaxation exercise", "breathing"],
        "reply": "A short breathing exercise can help your body understand that you are not in immediate danger.",
        "suggestion": "Try box breathing: inhale for 4 seconds, hold for 4, exhale for 4, hold for 4. Repeat this 4 times slowly.",
        "nextPrompt": "After one round, does your body feel even slightly calmer, or is the feeling still intense?",
        "emotion": "calm",
        "sentiment": "neutral",
    },
    "identity": {
        "patterns": ["who are you", "what can you do", "how can you help", "are you ai", "what is dr beep"],
        "reply": "I am Dr. Beep, your project chatbot for emotional check-ins. I can analyze your message, detect emotional tone, suggest coping steps, and help you reflect.",
        "suggestion": "Ask me things like 'How do I calm anxiety?', 'I feel stressed about exams', or 'Give me a breathing exercise'.",
        "nextPrompt": "What would you like help with right now?",
        "emotion": "neutral",
        "sentiment": "neutral",
    },
}

SUGGESTIONS = {
    "overwhelmed": "Take one small task at a time. A 5 minute reset, water break, and short breathing exercise can help reduce overload.",
    "anxious": "Try box breathing for one minute and write down the specific thought that is making you uneasy. Naming it often reduces intensity.",
    "sad": "Be gentle with yourself today. Consider journaling, reaching out to one trusted person, or stepping outside for a short walk.",
    "stressed": "Pause and reset your pace. A short stretch, a glass of water, and prioritizing your next one task can lower stress quickly.",
    "calm": "You seem fairly steady right now. This is a good moment to reinforce healthy habits like gratitude, sleep, and routine breaks.",
    "happy": "That is wonderful to hear. Try noting what contributed to this feeling so you can repeat the pattern later.",
    "tired": "Your mind may need recovery more than more effort. Try rest, hydration, and reducing one nonessential task today.",
    "angry": "Strong feelings need safe release. Step away briefly, slow your breathing, and write down what boundary or need feels ignored.",
    "lonely": "Connection matters here. If it feels possible, send one honest message to someone safe, even if it is short and simple.",
    "confused": "Try slowing the problem down on paper. Write what is happening, what feels unclear, and the next smallest thing you can decide.",
    "ashamed": "Please speak to yourself more gently than your inner critic wants to. One mistake or rough day does not define your worth.",
    "focused": "That clarity is valuable. Protect it by reducing distractions and using this momentum on your most important next step.",
    "neutral": "Thanks for sharing. If you want, tell me more about what happened today and I can offer a more personal suggestion.",
}

FOLLOW_UPS = {
    "overwhelmed": "What is the single biggest thing making today feel heavy?",
    "anxious": "Do you know what thought or situation is triggering this anxiety the most?",
    "sad": "Would it help to talk about what happened, or would you prefer a small coping step first?",
    "stressed": "Is this stress mostly from studies, work, relationships, or something else?",
    "calm": "What habit is helping you stay steady lately?",
    "happy": "What do you think helped you feel this way today?",
    "tired": "Have you been sleeping poorly, overworking, or feeling emotionally drained?",
    "angry": "Did something specific happen that made you feel unheard or disrespected?",
    "lonely": "Has something changed in your relationships lately, or do you just feel disconnected right now?",
    "confused": "What part feels most unclear right now: the situation, your emotions, or the next decision?",
    "ashamed": "Would it help to talk through what happened without judging yourself so harshly?",
    "focused": "What is helping you feel clear right now, and how can you protect that state?",
    "neutral": "Can you describe your day in one or two sentences?",
}

CRISIS_KEYWORDS = [
    "suicide",
    "kill myself",
    "end my life",
    "self harm",
    "hurt myself",
    "want to die",
    "die",
    "not worth living",
]


def normalize_text(message):
    return (
        message.lower()
        .replace("i'm", "i am")
        .replace("can't", "cant")
        .replace("don't", "dont")
        .replace(".", " ")
        .replace(",", " ")
        .replace("!", " ")
        .replace("?", " ")
    )


def detect_question_intent(message):
    normalized = normalize_text(message)

    for intent in QUESTION_INTENTS.values():
        if any(pattern in normalized for pattern in intent["patterns"]):
            return intent

    return None


def score_emotions(message):
    normalized = normalize_text(message)
    scores = {}

    for emotion, keywords in EMOTION_LEXICON.items():
        scores[emotion] = sum(1 for keyword in keywords if keyword in normalized)

    for emotion, phrases in PHRASE_BOOSTS.items():
        scores[emotion] = scores.get(emotion, 0) + sum(2 for phrase in phrases if phrase in normalized)

    return scores


def classify_emotion(message):
    scores = score_emotions(message)
    ranked = sorted(scores.items(), key=lambda item: item[1], reverse=True)

    if not ranked or ranked[0][1] == 0:
        return {"primary": "neutral", "secondary": None, "scores": scores}

    return {
        "primary": ranked[0][0],
        "secondary": ranked[1][0] if len(ranked) > 1 and ranked[1][1] > 0 else None,
        "scores": scores,
    }


def classify_sentiment(emotion):
    if emotion in ["happy", "calm", "focused"]:
        return "positive"
    if emotion in ["anxious", "sad", "stressed", "overwhelmed", "tired", "angry", "lonely", "confused", "ashamed"]:
        return "negative"
    return "neutral"


def detect_risk(message):
    normalized = normalize_text(message)
    flags = []

    if any(keyword in normalized for keyword in CRISIS_KEYWORDS):
        flags.append("crisis_language")
    if "alone" in normalized or "nobody" in normalized or "isolated" in normalized:
        flags.append("isolation")
    if "cannot sleep" in normalized or "cant sleep" in normalized or "no sleep" in normalized:
        flags.append("sleep_disruption")
    if "worthless" in normalized or "failure" in normalized:
        flags.append("self_worth_drop")

    risk_level = "high" if "crisis_language" in flags else "moderate" if len(flags) >= 2 else "low"
    return {"riskLevel": risk_level, "flags": flags}


def analyze_message(message, recent_entries=None):
    recent_entries = recent_entries or []
    question_intent = detect_question_intent(message)
    emotion_data = classify_emotion(message)
    emotion = question_intent["emotion"] if question_intent else emotion_data["primary"]
    sentiment = question_intent["sentiment"] if question_intent else classify_sentiment(emotion)
    suggestion = question_intent["suggestion"] if question_intent else SUGGESTIONS.get(emotion, SUGGESTIONS["neutral"])
    next_prompt = question_intent["nextPrompt"] if question_intent else FOLLOW_UPS.get(emotion, FOLLOW_UPS["neutral"])
    risk = detect_risk(message)
    recent_emotion = recent_entries[0].get("emotion") if recent_entries else None
    repeated_pattern = bool(recent_emotion and recent_emotion == emotion)

    if risk["riskLevel"] == "high":
        reply = "I am really glad you said that out loud. Your safety matters most right now, and it would be best to reach a trusted person or emergency support immediately."
    elif question_intent:
        reply = question_intent["reply"]
    elif repeated_pattern:
        reply = f"Dr. Beep notices this feeling has shown up again as {emotion}. That usually means it deserves gentle attention, not just willpower."
    elif sentiment == "negative":
        reply = f"I am hearing signs of {emotion}. You are not alone, and we can take this one step at a time."
    elif sentiment == "positive":
        reply = f"It sounds like you are feeling {emotion}. That is a strong place to build from."
    else:
        reply = "I am here with you. Tell me a little more so I can understand your mood better."

    return {
        "sentiment": sentiment,
        "emotion": emotion,
        "secondaryEmotion": emotion_data["secondary"],
        "suggestion": suggestion,
        "reply": reply,
        "nextPrompt": next_prompt,
        "riskLevel": risk["riskLevel"],
        "flags": risk["flags"],
        "repeatedPattern": repeated_pattern,
        "source": "python-ai-service",
    }


class Handler(BaseHTTPRequestHandler):
    def _send(self, status_code, payload):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode("utf-8"))

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        if self.path == "/health":
            self._send(200, {"status": "ok", "service": "python-ai-service"})
            return
        self._send(404, {"error": "Not found"})

    def do_POST(self):
        if self.path != "/analyze":
            self._send(404, {"error": "Not found"})
            return

        content_length = int(self.headers.get("Content-Length", 0))
        raw_body = self.rfile.read(content_length).decode("utf-8")
        data = json.loads(raw_body or "{}")
        message = data.get("message", "")
        recent_entries = data.get("recentEntries", [])

        if not message.strip():
            self._send(400, {"error": "message is required"})
            return

        self._send(200, analyze_message(message, recent_entries))


if __name__ == "__main__":
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8001"))
    server = HTTPServer((host, port), Handler)
    print(f"Python AI service running on http://{host}:{port}")
    server.serve_forever()
