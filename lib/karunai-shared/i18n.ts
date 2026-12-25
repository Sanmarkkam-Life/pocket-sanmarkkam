// The app's own words in English and Italian. KarunAI itself answers in the language of the question.
export type Lang = "en" | "it";

export const T = {
  en: {
    sub: "Guided by the Light of Arut Perum Jothi",
    welcome: "Welcome",
    intro:
      "KarunAI is a free guide to the teachings of Vallalar (Ramalinga Adigal). It answers from our own translations of his writings and names the book it draws from. Ask in any language.",
    purpose: "KarunAI exists to help every soul reach Vallalar's wisdom, until that soul no longer needs KarunAI.",
    try: "Try asking",
    starters: [
      "Who was Vallalar?",
      "What is Jeeva Karunyam?",
      "How do I begin on the path?",
      "What is Arut Perum Jothi?",
      "I am suffering. What does Vallalar say?",
    ],
    placeholder: "Ask about Vallalar's teachings…",
    done: "That is all for today. Come back tomorrow. 🙏",
    thinking: "KarunAI is reading the books… (about 10 seconds)",
    sources: "Passages searched",
    left: (n: number, of: number) => `${n} of ${of} questions left today`,
    note: "KarunAI can make mistakes: check its answers in the books. It is not a substitute for your own inquiry.",
    newChat: "New",
    send: "Send",
    donate: "Donate",
    donateUrl: "https://sanmarkkamlife.org/donate/",
    by: "A free service of Sanmarkkam Life",
    resting: "KarunAI is resting for a moment. Please try again shortly. 🙏",
    offline: "KarunAI needs the internet. Please check your connection and try again. 🙏",
    consentTitle: "KarunAI is an AI guide, not a person",
    consent1: "Its answers are written by an AI model (Claude, by Anthropic) from our translations of Vallalar's works. It can make mistakes. It does not give medical or legal advice, and it is not a help line for emergencies.",
    consent2: "Your questions are sent to Sanmarkkam Life's server and to Anthropic to write the answer. Please do not type your name, contact details or other personal information.",
    consent3: "If you are in danger or thinking of harming yourself, call your local emergency number now, or find a helpline at findahelpline.com.",
    agree: "I understand",
    notNow: "Not now",
    notNowText: "KarunAI needs your OK before it can answer. You can come back any time.",
    privacy: "Privacy policy",
    about: "About",
    aboutText: "KarunAI is offered freely by Sanmarkkam Life, a nonprofit. Questions, problems or suggestions: visit our support page.",
    support: "Support and contact",
    aiLine: "AI answers can be wrong. Report any answer with ⚑.",
    reportBtn: "Report",
    reportTitle: "Report this answer",
    reasons: { harmful: "Harmful or unsafe", wrong: "Wrong about Vallalar", misquote: "Misquoted", offensive: "Offensive", other: "Other" },
    notePh: "What is wrong? (optional)",
    sendReport: "Send report",
    cancel: "Cancel",
    reportFail: "Could not send. Please try again, or write to us from the support page.",
    reportThanks: "Thank you. The team will look at this answer. 🙏",
    close: "Close",
  },
  it: {
    sub: "Guidato dalla Luce di Arut Perum Jothi",
    welcome: "Benvenuto",
    intro:
      "KarunAI è una guida gratuita agli insegnamenti di Vallalar (Ramalinga Adigal). Risponde dalle nostre traduzioni dei suoi scritti e indica il libro da cui attinge. Puoi chiedere in qualsiasi lingua.",
    purpose: "KarunAI esiste per aiutare ogni anima a raggiungere la saggezza di Vallalar, finché non avrà più bisogno di KarunAI.",
    try: "Prova a chiedere",
    starters: [
      "Chi era Vallalar?",
      "Che cos'è Jeeva Karunyam?",
      "Come comincio il cammino?",
      "Che cos'è Arut Perum Jothi?",
      "Sto soffrendo. Che cosa dice Vallalar?",
    ],
    placeholder: "Chiedi degli insegnamenti di Vallalar…",
    done: "Per oggi è tutto. Torna domani. 🙏",
    thinking: "KarunAI sta leggendo i libri… (circa 10 secondi)",
    sources: "Passi consultati",
    left: (n: number, of: number) => `${n} di ${of} domande rimaste oggi`,
    note: "KarunAI può sbagliare: verifica le risposte nei libri. Non sostituisce la tua ricerca interiore.",
    newChat: "Nuova",
    send: "Invia",
    donate: "Dona",
    donateUrl: "https://sanmarkkamlife.org/it/dona/",
    by: "Un servizio gratuito di Sanmarkkam Life",
    resting: "KarunAI si sta riposando un momento. Riprova tra poco. 🙏",
    offline: "KarunAI ha bisogno di internet. Controlla la connessione e riprova. 🙏",
    consentTitle: "KarunAI è una guida basata sull'IA, non una persona",
    consent1: "Le sue risposte sono scritte da un modello di intelligenza artificiale (Claude, di Anthropic) a partire dalle nostre traduzioni delle opere di Vallalar. Può sbagliare. Non dà consigli medici o legali e non è un servizio per le emergenze.",
    consent2: "Le tue domande vengono inviate al server di Sanmarkkam Life e ad Anthropic per scrivere la risposta. Non scrivere il tuo nome, i tuoi contatti o altri dati personali.",
    consent3: "Se sei in pericolo o pensi di farti del male, chiama subito il numero di emergenza locale, oppure trova un servizio di ascolto su findahelpline.com.",
    agree: "Ho capito",
    notNow: "Non ora",
    notNowText: "KarunAI ha bisogno del tuo consenso per rispondere. Puoi tornare quando vuoi.",
    privacy: "Informativa sulla privacy",
    about: "Info",
    aboutText: "KarunAI è offerto gratuitamente da Sanmarkkam Life, un'organizzazione senza scopo di lucro. Domande, problemi o suggerimenti: visita la nostra pagina di supporto.",
    support: "Supporto e contatti",
    aiLine: "Le risposte dell'IA possono essere sbagliate. Segnala qualsiasi risposta con ⚑.",
    reportBtn: "Segnala",
    reportTitle: "Segnala questa risposta",
    reasons: { harmful: "Dannosa o pericolosa", wrong: "Sbagliata su Vallalar", misquote: "Citazione errata", offensive: "Offensiva", other: "Altro" },
    notePh: "Che cosa non va? (facoltativo)",
    sendReport: "Invia segnalazione",
    cancel: "Annulla",
    reportFail: "Invio non riuscito. Riprova, oppure scrivici dalla pagina di supporto.",
    reportThanks: "Grazie. Il team esaminerà questa risposta. 🙏",
    close: "Chiudi",
  },
};

export function detectLang(): Lang {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "it" || q === "en") {
      localStorage.setItem("karunai_app_lang", q);
      return q;
    }
    const saved = localStorage.getItem("karunai_app_lang");
    if (saved === "it" || saved === "en") return saved;
    return navigator.language?.toLowerCase().startsWith("it") ? "it" : "en";
  } catch {
    return "en";
  }
}
export function saveLang(l: Lang) {
  try {
    localStorage.setItem("karunai_app_lang", l);
  } catch {}
}
