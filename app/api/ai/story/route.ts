import { NextRequest, NextResponse } from 'next/server';
import { generateJson } from '../../../../lib/openai';
import { checkAndIncrementUsage } from '../../../../lib/aiUsage';
import { clampText, invalidId, isValidId, usageResponse } from '../../../../lib/aiRoute';
import { getAiContext } from '../../../../lib/aiEventContext';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!isValidId(body.weddingId)) return invalidId();
    const withEnglish = body.withEnglish === true;

    const result = await checkAndIncrementUsage(body.weddingId, 'storyGenerate', async (ctx) => {
      // Spec 39 — XV: el mensaje de la quinceañera en primera persona ("Unas palabras de…").
      if (ctx.eventType !== 'wedding') {
        const ai = getAiContext(ctx.eventType);
        const base = `Eres un redactor experto en textos para invitaciones de ${ai.eventNoun} en México. Escribes el mensaje de bienvenida de la invitación en la voz de ${ai.voice}${ctx.honoree ? ` (se llama ${ctx.honoree})` : ''}: cálido, natural y propio de su edad, nunca genérico ni cursi en exceso. 2 o 3 párrafos cortos, separados por una línea en blanco, sin encabezados, sin markdown y sin firmar al final.`;
        const sys = withEnglish
          ? `${base} Respondes siempre con un objeto JSON con las claves "es" y "en", cada una con el mensaje en ese idioma. El texto en inglés es una adaptación natural del mismo contenido, no una traducción literal.`
          : `${base} Respondes siempre con un objeto JSON con la clave "es" con el mensaje.`;
        const usr = `Sobre ella: ${clampText(body.howMet) || 'no especificado'}\nA quién quiere agradecer o un recuerdo especial: ${clampText(body.anecdote) || 'no especificado'}\nTono deseado: ${clampText(body.tone, 200) || 'emotivo y cercano'}\n\nEscribe el mensaje de la quinceañera para su invitación.`;
        const out = await generateJson<{ es?: string; en?: string }>(sys, usr);
        if (!out.es || (withEnglish && !out.en)) throw new Error('Respuesta de OpenAI incompleta');
        return withEnglish ? { es: out.es, en: out.en as string } : { es: out.es };
      }
      const systemPrompt = withEnglish
        ? 'Eres un redactor experto en textos para invitaciones de boda. Escribes en tono cálido y natural, nunca genérico ni cursi en exceso. Respondes siempre con un objeto JSON con las claves "es" y "en", cada una con la Historia de Amor de la pareja en ese idioma (2 a 4 párrafos cortos, sin encabezados ni markdown). El texto en inglés es una adaptación natural del mismo contenido, no una traducción literal.'
        : 'Eres un redactor experto en textos para invitaciones de boda. Escribes en tono cálido y natural, nunca genérico ni cursi en exceso. Respondes siempre con un objeto JSON con la clave "es" con la Historia de Amor de la pareja (2 a 4 párrafos cortos, sin encabezados ni markdown).';
      const userPrompt = `Cómo se conocieron: ${clampText(body.howMet) || 'no especificado'}\nAnécdota o momento especial: ${clampText(body.anecdote) || 'no especificado'}\nTono deseado: ${clampText(body.tone, 200) || 'cálido y cercano'}\n\nEscribe la Historia de Amor para la invitación de boda.`;

      const json = await generateJson<{ es?: string; en?: string }>(systemPrompt, userPrompt);
      if (!json.es || (withEnglish && !json.en)) throw new Error('Respuesta de OpenAI incompleta');
      return withEnglish ? { es: json.es, en: json.en as string } : { es: json.es };
    });

    return usageResponse(result);
  } catch (error) {
    console.error('Error en /api/ai/story:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
