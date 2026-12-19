import Alexa from 'ask-sdk-core';
import { askGemini } from './gemini.js';
import { systemPrompt } from './config.js';
import { toSpeech } from './speech.js';

/**
 * Alexa only passes the words AFTER the carrier phrase in the {query} slot, so each carrier
 * phrase has its own intent and we add the phrase back. Keep in sync with interaction-model.json.
 */
export const QUERY_INTENT_PREFIXES = {
  AskIntent: '',
  TellMeIntent: 'Tell me',
  ExplainIntent: 'Explain',
  WhatIsIntent: 'What is',
  WhatAreIntent: 'What are',
  WhoIsIntent: 'Who is',
  WhereIsIntent: 'Where is',
  WhenIntent: 'When',
  WhyIntent: 'Why',
  HowDoIIntent: 'How do I',
  HowDoesIntent: 'How does',
  HowManyIntent: 'How many',
  CanYouIntent: 'Can you',
};

const MAX_HISTORY_MESSAGES = 6;
const PROGRESSIVE_DELAY_MS = 1800;

const ERROR_SPEECH = {
  key: 'Sorry, Gemini rejected the API key. Check the GEMINI_API_KEY setting in Vercel.',
  quota: 'Sorry, the free Gemini limit has been reached. Try again in a minute, or tomorrow.',
  model: "Sorry, Gemini doesn't recognise the model name. Check the GEMINI_MODEL setting in Vercel, or delete it to use the default.",
  timeout: 'Sorry, Gemini took too long to answer. Try a shorter question.',
};

function getLocale(h) {
  return h.requestEnvelope.request.locale || 'en-US';
}

async function sendProgressive(h, text) {
  try {
    await h.serviceClientFactory.getDirectiveServiceClient().enqueue({
      header: { requestId: h.requestEnvelope.request.requestId },
      directive: { type: 'VoicePlayer.Speak', speech: text },
    });
  } catch {
    // best effort only
  }
}

export function buildSkill(cfg, { fetchImpl } = {}) {
  const LaunchHandler = {
    canHandle: (h) => Alexa.getRequestType(h.requestEnvelope) === 'LaunchRequest',
    handle(h) {
      h.attributesManager.setSessionAttributes({ conversation: true, history: [] });
      return h.responseBuilder
        .speak('Gemini here. What would you like to know?')
        .reprompt('What would you like to ask?')
        .getResponse();
    },
  };

  const QueryHandler = {
    canHandle: (h) =>
      Alexa.getRequestType(h.requestEnvelope) === 'IntentRequest' &&
      Alexa.getIntentName(h.requestEnvelope) in QUERY_INTENT_PREFIXES,
    async handle(h) {
      const intent = h.requestEnvelope.request.intent;
      const slotText = intent.slots?.query?.value?.trim();
      if (!slotText) {
        return h.responseBuilder
          .speak("Sorry, I didn't catch the question. What would you like to ask?")
          .reprompt('What would you like to ask?')
          .getResponse();
      }
      const question = `${QUERY_INTENT_PREFIXES[intent.name]} ${slotText}`.trim();

      const attrs = h.attributesManager.getSessionAttributes();
      const history = Array.isArray(attrs.history) ? attrs.history : [];
      history.push({ role: 'user', content: question });

      const timer = setTimeout(() => void sendProgressive(h, 'One moment.'), PROGRESSIVE_DELAY_MS);
      let answer;
      try {
        answer = await askGemini(
          history.slice(-MAX_HISTORY_MESSAGES),
          { ...cfg, system: systemPrompt(getLocale(h)) },
          fetchImpl,
        );
      } catch (err) {
        console.error('[gemini]', err.message);
        return h.responseBuilder
          .speak(ERROR_SPEECH[err.kind] || "Sorry, I couldn't reach Gemini just now.")
          .withShouldEndSession(true)
          .getResponse();
      } finally {
        clearTimeout(timer);
      }

      history.push({ role: 'assistant', content: answer });
      attrs.history = history.slice(-MAX_HISTORY_MESSAGES);
      h.attributesManager.setSessionAttributes(attrs);

      const builder = h.responseBuilder.speak(toSpeech(answer, cfg.maxSpeechChars));
      // After "Alexa, open Gemini" keep listening for follow-ups; one-shot questions end the session.
      if (attrs.conversation) builder.reprompt('Anything else?');
      else builder.withShouldEndSession(true);
      return builder.getResponse();
    },
  };

  const HelpHandler = {
    canHandle: (h) =>
      Alexa.getRequestType(h.requestEnvelope) === 'IntentRequest' && Alexa.getIntentName(h.requestEnvelope) === 'AMAZON.HelpIntent',
    handle: (h) =>
      h.responseBuilder
        .speak('Say, ask Gemini, followed by your question. For example: ask Gemini to explain quantum computing like I'm 10.')
        .reprompt('What would you like to ask?')
        .getResponse(),
  };

  const StopHandler = {
    canHandle: (h) =>
      Alexa.getRequestType(h.requestEnvelope) === 'IntentRequest' &&
      ['AMAZON.StopIntent', 'AMAZON.CancelIntent', 'AMAZON.NavigateHomeIntent'].includes(Alexa.getIntentName(h.requestEnvelope)),
    handle: (h) => h.responseBuilder.speak('Goodbye.').withShouldEndSession(true).getResponse(),
  };

  const FallbackHandler = {
    canHandle: (h) =>
      Alexa.getRequestType(h.requestEnvelope) === 'IntentRequest' && Alexa.getIntentName(h.requestEnvelope) === 'AMAZON.FallbackIntent',
    handle: (h) =>
      h.responseBuilder
        .speak("Sorry, I didn't catch that. Try starting with ask, what, who, how or why.")
        .reprompt('What would you like to ask?')
        .getResponse(),
  };

  const SessionEndedHandler = {
    canHandle: (h) => Alexa.getRequestType(h.requestEnvelope) === 'SessionEndedRequest',
    handle: (h) => h.responseBuilder.getResponse(),
  };

  const ErrorHandler = {
    canHandle: () => true,
    handle(h, error) {
      console.error('[skill error]', error.message);
      return h.responseBuilder.speak('Sorry, something went wrong.').withShouldEndSession(true).getResponse();
    },
  };

  const builder = Alexa.SkillBuilders.custom()
    .addRequestHandlers(LaunchHandler, QueryHandler, HelpHandler, StopHandler, FallbackHandler, SessionEndedHandler)
    .addErrorHandlers(ErrorHandler)
    .withApiClient(new Alexa.DefaultApiClient());
  // Only answer requests from YOUR skill (the SDK rejects any other skill ID).
  if (cfg.skillId) builder.withSkillId(cfg.skillId);
  return builder.create();
}
