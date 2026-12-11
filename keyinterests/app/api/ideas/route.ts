import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import type { BusinessIdea } from '@/lib/types';

export const runtime = 'nodejs';

const systemPrompt = `Eres KeyInterests, un estratega de microemprendimientos especializado en convertir intereses y habilidades personales en negocios pequeños, realistas y validables. Tu mercado inicial es El Salvador, pero puedes proponer ventas digitales o internacionales cuando tenga sentido. Prioriza ideas que una sola persona pueda probar con poco capital y sin abandonar su trabajo/estudios. Evita promesas de ingresos garantizados. No inventes datos de mercado ni afirmes que una oportunidad está validada. Distingue claramente hipótesis de hechos. Devuelve SOLO JSON válido con esta estructura: {"ideas":[{"name":"...","tagline":"...","concept":"...","why_it_fits":"...","customer":"...","monetization":["..."],"startup_cost":"...","difficulty":"Baja|Media|Alta","first_customer":"...","seven_day_plan":["..."],"risks":["..."],"score":1,"score_reason":"..."}]}. Genera exactamente 3 ideas distintas. score es una puntuación de atractivo de 1 a 100, no una probabilidad de éxito. Cada idea debe ser concreta y accionable, con un primer cliente alcanzable. Incluye precios estimados en USD solo como hipótesis y aclara que deben validarse.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const interests = Array.isArray(body.interests) ? body.interests.map(String).slice(0, 12) : [];
    const skills = Array.isArray(body.skills) ? body.skills.map(String).slice(0, 8) : [];
    const budget = String(body.budget || 'Menos de $50');
    const time = String(body.time || '5 horas por semana');
    const location = String(body.location || 'El Salvador');
    const goal = String(body.goal || 'Generar ingresos extra');
    const extra = String(body.extra || '').slice(0, 600);
    const sessionId = String(body.sessionId || '').slice(0, 80);
    if (!interests.length) return NextResponse.json({ error: 'Selecciona al menos un interés.' }, { status: 400 });
    if (!process.env.OPENAI_API_KEY) return NextResponse.json({ error: 'Falta configurar OPENAI_API_KEY en las variables de entorno.' }, { status: 503 });

    const userPrompt = `Crea 3 oportunidades de negocio personalizadas con este perfil:\nIntereses: ${interests.join(', ')}\nHabilidades: ${skills.join(', ') || 'No especificadas'}\nPresupuesto inicial: ${budget}\nTiempo disponible: ${time}\nUbicación/mercado: ${location}\nObjetivo: ${goal}\nContexto adicional: ${extra || 'Ninguno'}.\n\nNo repitas la misma idea con distintos nombres. Al menos una debe poder probarse en 7 días con presupuesto bajo. Explica cómo conseguir el primer cliente sin depender de publicidad pagada.`;

    const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    const aiResponse = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.85,
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }]
      }),
      signal: AbortSignal.timeout(55000)
    });
    if (!aiResponse.ok) {
      const detail = await aiResponse.text();
      console.error('AI provider error:', detail);
      return NextResponse.json({ error: 'El proveedor de IA no pudo generar las ideas. Revisa la API key, el modelo y el límite de uso.' }, { status: 502 });
    }
    const completion = await aiResponse.json();
    const raw = completion.choices?.[0]?.message?.content;
    if (!raw) throw new Error('La IA devolvió una respuesta vacía.');
    const parsed = JSON.parse(raw);
    const ideas: BusinessIdea[] = (parsed.ideas || []).slice(0, 3).map((idea: BusinessIdea) => ({
      ...idea,
      score: Math.max(1, Math.min(100, Number(idea.score) || 50)),
      monetization: Array.isArray(idea.monetization) ? idea.monetization : [],
      seven_day_plan: Array.isArray(idea.seven_day_plan) ? idea.seven_day_plan : [],
      risks: Array.isArray(idea.risks) ? idea.risks : []
    }));
    if (!ideas.length) throw new Error('No se pudieron interpretar las ideas generadas.');

    const supabase = getSupabaseAdmin();
    let saved = false;
    if (supabase && sessionId) {
      const { error } = await supabase.from('ideas').insert({ session_id: sessionId, profile: { interests, skills, budget, time, location, goal }, ideas });
      if (error) console.error('Supabase save error:', error.message);
      else saved = true;
    }
    return NextResponse.json({ ideas, saved });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Ocurrió un error inesperado.' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('sessionId');
  if (!sessionId) return NextResponse.json({ history: [] });
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ history: [], configured: false });
  const { data, error } = await supabase.from('ideas').select('id, created_at, profile, ideas').eq('session_id', sessionId).order('created_at', { ascending: false }).limit(10);
  if (error) return NextResponse.json({ error: 'No se pudo cargar el historial.' }, { status: 500 });
  return NextResponse.json({ history: data || [], configured: true });
}
