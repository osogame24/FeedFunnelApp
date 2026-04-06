import { useState } from "react";

const questions = [
  {
    id: 1, area: "Bio", weight: 15,
    label: "¿Tu bio dice exactamente a quién ayudás y qué resultado lográs?",
    hint: "✅ \"Ayudo a coaches que ya venden a escalar a $20k/mes con Feed Funnel™\" — ❌ \"Emprendedor | Apasionado por el marketing\""
  },
  {
    id: 2, area: "Bio", weight: 10,
    label: "¿Tu bio tiene un CTA con una palabra de activación específica?",
    hint: "✅ \"DM con FUNNEL para una auditoría gratuita\" — ❌ \"Contactame\" o \"Link en bio\""
  },
  {
    id: 3, area: "Bio", weight: 10,
    label: "¿Tu bio menciona tu mecanismo único con nombre propio?",
    hint: "✅ \"Feed Funnel™\", \"Método XYZ\", \"Sistema ABC\" — ❌ \"estrategias de contenido\" o \"marketing digital\""
  },
  {
    id: 4, area: "Foto de perfil", weight: 5,
    label: "¿Tu foto de perfil muestra tu cara claramente, sin selfie con el celular?",
    hint: "✅ Cara centrada, buena iluminación, fondo neutro, sin celular en la mano — ❌ Selfie de espejo, gorra, foto de cuerpo entero"
  },
  {
    id: 5, area: "Nombre SEO", weight: 10,
    label: "¿Tu nombre de perfil incluye palabras clave de tu nicho además de tu nombre?",
    hint: "✅ \"Andrés Zeballos · Contenido que convierte\" — ❌ Solo \"Andrés Zeballos\" sin contexto de nicho"
  },
  {
    id: 6, area: "Feed", weight: 15,
    label: "¿Al menos 3 de tus últimos 9 posts tienen intención comercial clara (BOFU)?",
    hint: "✅ Post que explica tu proceso, caso de estudio, reel con CTA directo al DM — ❌ Solo posts de valor genérico sin llamada a la acción"
  },
  {
    id: 7, area: "Feed", weight: 10,
    label: "¿Las miniaturas de tus reels tienen texto grande y legible en miniatura?",
    hint: "✅ Máximo 4-5 palabras en fuente grande, visible en el feed pequeño — ❌ Texto pequeño, sin texto, o solo tu cara sin contexto"
  },
  {
    id: 8, area: "Destacadas", weight: 10,
    label: "¿Tenés al menos 3 destacadas activas con portadas diseñadas?",
    hint: "✅ Portadas con foto tuya + overlay oscuro + texto (START HERE / MI HISTORIA / CLIENTES) — ❌ Primer frame de la story o círculos sin diseño"
  },
  {
    id: 9, area: "CTA", weight: 10,
    label: "¿Al menos el 40% de tus posts tienen un CTA visible al final del caption?",
    hint: "✅ \"Mandame DM con FUNNEL si querés analizarlo\", \"Guardá este post\" — ❌ Caption que termina sin ninguna instrucción al final"
  },
  {
    id: 10, area: "Conversión", weight: 5,
    label: "¿Recibís DMs calificados de prospectos desde tu contenido cada semana?",
    hint: "✅ Personas que te escriben preguntando por tu servicio después de ver un reel — ❌ Solo comentarios de \"genial\" o \"gracias\" sin intención de compra"
  },
];

const getScoreLevel = (score) => {
  if (score >= 80) return { label: "Perfil Premium", color: "#c9a84c", desc: "Tu perfil está bien estructurado. Hay ajustes finos que pueden mejorarlo aún más." };
  if (score >= 60) return { label: "En construcción", color: "#7b8fa1", desc: "Tenés una base sólida pero el sistema no está completo todavía." };
  if (score >= 40) return { label: "Perfil con fugas", color: "#c97b4c", desc: "Tu perfil pierde leads todos los días. Hay problemas estructurales claros." };
  return { label: "Perfil invisible", color: "#c94c4c", desc: "Tu perfil no está construido para convertir. Necesita restructuración completa." };
};

const CALENDLY = "https://calendly.com/andreszeballos24/agendar-reunion";
const IG_DM = "https://ig.me/m/andres.zeballos.s";

export default function App() {
  const [step, setStep] = useState("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [diagnosis, setDiagnosis] = useState("");
  const [username, setUsername] = useState("");

  const score = Object.entries(answers).reduce((acc, [id, val]) => {
    if (val === true) {
      const q = questions.find(q => q.id === parseInt(id));
      return acc + (q?.weight || 0);
    }
    return acc;
  }, 0);

  const level = getScoreLevel(score);

  const handleAnswer = async (val) => {
    const newAnswers = { ...answers, [questions[current].id]: val };
    setAnswers(newAnswers);
    if (current < questions.length - 1) {
      setCurrent(current + 1);
    } else {
      setStep("loading");
      await generateDiagnosis(newAnswers);
    }
  };

  const generateDiagnosis = async (finalAnswers) => {
    const failedAreas = questions
      .filter(q => finalAnswers[q.id] === false)
      .map(q => `- ${q.area}: ${q.label}`);

    const finalScore = Object.entries(finalAnswers).reduce((acc, [id, val]) => {
      if (val === true) {
        const q = questions.find(q => q.id === parseInt(id));
        return acc + (q?.weight || 0);
      }
      return acc;
    }, 0);

    const prompt = `Sos un experto en el método Feed Funnel™ — un sistema que convierte perfiles de Instagram en embudos de ventas silenciosos para coaches y consultores.

Un coach/consultor analizó su perfil y obtuvo un score de ${finalScore}/100.

Áreas donde falló (respondió NO):
${failedAreas.length > 0 ? failedAreas.join('\n') : "Ninguna — perfil en excelente estado"}

Generá un diagnóstico profesional, directo y específico en español rioplatense (usando "vos"). Debe:
1. Empezar con una frase de diagnóstico general (1 oración)
2. Explicar los 2-3 problemas más críticos con su impacto real en ventas
3. Dar las 3 prioridades de acción en orden
4. Cerrar conectando con el Feed Funnel™ como la solución

Máximo 200 palabras. Tono: directo, sin suavizar.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }]
        })
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "Error al generar el diagnóstico.";
      setDiagnosis(text);
    } catch {
      setDiagnosis("No se pudo conectar. Revisá tu conexión e intentá de nuevo.");
    }
    setStep("result");
  };

  const reset = () => { setStep("intro"); setCurrent(0); setAnswers({}); setDiagnosis(""); setUsername(""); };
  const progress = (current / questions.length) * 100;

  const BtnPrimary = ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" style={{
      display: "block", background: "#c9a84c", color: "#0a0a0a",
      padding: "15px 28px", borderRadius: 6, textDecoration: "none",
      fontSize: 14, fontWeight: "bold", letterSpacing: "0.05em",
      fontFamily: "inherit", textAlign: "center", marginBottom: 10,
    }}>{children}</a>
  );

  const BtnSecondary = ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" style={{
      display: "block", background: "transparent", color: "#c9a84c",
      padding: "14px 28px", borderRadius: 6, textDecoration: "none",
      fontSize: 14, fontWeight: "bold", letterSpacing: "0.05em",
      fontFamily: "inherit", textAlign: "center", marginBottom: 10,
      border: "1px solid #2a2010",
    }}>{children}</a>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#f0ede8", fontFamily: "'Georgia','Times New Roman',serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>

      {/* INTRO */}
      {step === "intro" && (
        <div style={{ maxWidth: 540, width: "100%", textAlign: "center" }}>
          <div style={{ fontSize: 11, letterSpacing: "0.3em", color: "#c9a84c", marginBottom: 16, textTransform: "uppercase" }}>Feed Funnel™ Analyzer</div>
          <h1 style={{ fontSize: 34, fontWeight: "normal", lineHeight: 1.2, margin: "0 0 16px", color: "#f0ede8" }}>¿Tu perfil convierte o solo acumula vistas?</h1>
          <p style={{ color: "#888", fontSize: 15, lineHeight: 1.7, margin: "0 0 8px" }}>10 preguntas · 60 segundos · Diagnóstico con IA y score del 0 al 100.</p>
          <p style={{ color: "#555", fontSize: 13, lineHeight: 1.6, margin: "0 0 32px" }}>Cada pregunta incluye ejemplos concretos de qué evaluar.</p>
          <input placeholder="Tu usuario de Instagram (opcional)" value={username} onChange={e => setUsername(e.target.value.replace("@", ""))}
            style={{ width: "100%", background: "#111", border: "1px solid #2a2a2a", borderRadius: 8, padding: "14px 16px", color: "#f0ede8", fontSize: 15, marginBottom: 16, boxSizing: "border-box", fontFamily: "inherit", outline: "none" }} />
          <button onClick={() => setStep("questions")}
            style={{ width: "100%", background: "#c9a84c", color: "#0a0a0a", border: "none", borderRadius: 8, padding: "16px", fontSize: 15, fontWeight: "bold", cursor: "pointer", letterSpacing: "0.05em", fontFamily: "inherit" }}>
            Analizar mi perfil →
          </button>
          <p style={{ color: "#444", fontSize: 12, marginTop: 20 }}>Sin registro · Sin datos personales · Solo el diagnóstico</p>
        </div>
      )}

      {/* QUESTIONS */}
      {step === "questions" && (
        <div style={{ maxWidth: 600, width: "100%" }}>
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 12 }}>
              <span style={{ color: "#c9a84c", letterSpacing: "0.2em", fontSize: 10, textTransform: "uppercase" }}>{questions[current].area}</span>
              <span style={{ color: "#555" }}>{current + 1} / {questions.length}</span>
            </div>
            <div style={{ height: 2, background: "#1a1a1a", borderRadius: 2 }}>
              <div style={{ height: "100%", width: `${progress}%`, background: "#c9a84c", borderRadius: 2, transition: "width 0.3s" }} />
            </div>
          </div>

          <p style={{ fontSize: 21, lineHeight: 1.5, fontWeight: "normal", margin: "0 0 16px", color: "#f0ede8" }}>{questions[current].label}</p>

          <div style={{ background: "#0f0f0f", border: "1px solid #1a1a1a", borderLeft: "2px solid #c9a84c", borderRadius: 6, padding: "12px 16px", marginBottom: 32 }}>
            <p style={{ fontSize: 12, color: "#777", margin: 0, lineHeight: 1.7, fontStyle: "italic" }}>{questions[current].hint}</p>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            {[true, false].map(val => (
              <button key={String(val)} onClick={() => handleAnswer(val)}
                style={{ flex: 1, background: "transparent", border: "1px solid #2a2a2a", borderRadius: 8, padding: "18px", color: "#f0ede8", fontSize: 15, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
                onMouseEnter={e => { e.currentTarget.style.background = val ? "#0f1f0f" : "#1f0f0f"; e.currentTarget.style.borderColor = val ? "#3a7a3a" : "#7a3a3a"; e.currentTarget.style.color = val ? "#7dc77d" : "#c77d7d"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "#2a2a2a"; e.currentTarget.style.color = "#f0ede8"; }}>
                {val ? "✓ Sí" : "✗ No"}
              </button>
            ))}
          </div>

          {current > 0 && <div style={{ marginTop: 28, textAlign: "center", color: "#444", fontSize: 13 }}>Score parcial: <span style={{ color: "#c9a84c" }}>{score} pts</span></div>}
        </div>
      )}

      {/* LOADING */}
      {step === "loading" && (
        <div style={{ textAlign: "center", maxWidth: 400 }}>
          <div style={{ width: 48, height: 48, border: "2px solid #1a1a1a", borderTop: "2px solid #c9a84c", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 24px" }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ color: "#888", fontSize: 15, lineHeight: 1.7 }}>Analizando tu perfil con Feed Funnel™ IA...</p>
          <p style={{ color: "#444", fontSize: 13, marginTop: 8 }}>Calculando dónde estás perdiendo leads.</p>
        </div>
      )}

      {/* RESULT */}
      {step === "result" && (
        <div style={{ maxWidth: 620, width: "100%" }}>

          {/* Score */}
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={{ fontSize: 11, letterSpacing: "0.3em", color: "#555", marginBottom: 16, textTransform: "uppercase" }}>
              Feed Funnel™ Score{username && <span style={{ color: "#c9a84c" }}> · @{username}</span>}
            </div>
            <div style={{ fontSize: 80, fontWeight: "normal", color: level.color, lineHeight: 1, marginBottom: 12 }}>{score}</div>
            <div style={{ fontSize: 13, color: "#555", marginBottom: 8 }}>de 100 puntos</div>
            <div style={{ fontSize: 18, color: level.color, marginBottom: 10 }}>{level.label}</div>
            <p style={{ color: "#888", fontSize: 14, lineHeight: 1.6, margin: 0 }}>{level.desc}</p>
          </div>

          {/* Score bar */}
          <div style={{ marginBottom: 40 }}>
            <div style={{ height: 4, background: "#1a1a1a", borderRadius: 4, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${score}%`, background: level.color, borderRadius: 4, transition: "width 1s ease" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 10, color: "#444" }}>
              <span>Invisible</span><span>Con fugas</span><span>En construcción</span><span>Premium</span>
            </div>
          </div>

          {/* Breakdown */}
          <div style={{ marginBottom: 40 }}>
            <div style={{ fontSize: 11, letterSpacing: "0.2em", color: "#555", marginBottom: 16, textTransform: "uppercase" }}>Desglose por área</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {questions.map(q => (
                <div key={q.id} style={{ padding: "12px 14px", background: "#0f0f0f", borderRadius: 6, border: `1px solid ${answers[q.id] ? "#1a2a1a" : "#2a1a1a"}` }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <span style={{ fontSize: 13, flexShrink: 0, marginTop: 2 }}>{answers[q.id] ? "✓" : "✗"}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 10, color: "#555", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 3 }}>{q.area}</div>
                      <div style={{ fontSize: 12, color: answers[q.id] ? "#7dc77d" : "#c77d7d", lineHeight: 1.4, marginBottom: !answers[q.id] ? 8 : 0 }}>{q.label}</div>
                      {!answers[q.id] && <div style={{ fontSize: 11, color: "#555", fontStyle: "italic", lineHeight: 1.6 }}>{q.hint}</div>}
                    </div>
                    <span style={{ fontSize: 11, color: answers[q.id] ? "#7dc77d" : "#333", flexShrink: 0, marginLeft: 8 }}>{answers[q.id] ? `+${q.weight}` : "0"}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Diagnosis */}
          {diagnosis && (
            <div style={{ marginBottom: 40 }}>
              <div style={{ fontSize: 11, letterSpacing: "0.2em", color: "#555", marginBottom: 16, textTransform: "uppercase" }}>Diagnóstico Feed Funnel™ IA</div>
              <div style={{ background: "#0f0f0f", border: "1px solid #1e1e1e", borderLeft: "2px solid #c9a84c", borderRadius: 8, padding: "24px", fontSize: 14, color: "#bbb", lineHeight: 1.8 }}>
                {diagnosis.split('\n').filter(l => l.trim()).map((line, i) => <p key={i} style={{ margin: "0 0 12px", lineHeight: 1.7 }}>{line}</p>)}
              </div>
            </div>
          )}

          {/* CTA */}
          <div style={{ background: "#0f0f0f", border: "1px solid #2a2010", borderRadius: 8, padding: "28px", textAlign: "center", marginBottom: 24 }}>
            <div style={{ fontSize: 11, letterSpacing: "0.2em", color: "#c9a84c", marginBottom: 8, textTransform: "uppercase" }}>Siguiente paso</div>
            <p style={{ fontSize: 15, color: "#f0ede8", lineHeight: 1.6, margin: "0 0 24px" }}>
              Elegí cómo querés continuar con tu análisis:
            </p>

            {/* Botón principal — Calendly */}
            <BtnPrimary href={CALENDLY}>
              Agendar llamada gratuita →
            </BtnPrimary>
            <p style={{ fontSize: 11, color: "#555", margin: "0 0 20px", fontStyle: "italic" }}>
              30 minutos · Sin costo · Analizamos tu perfil juntos
            </p>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ flex: 1, height: 1, background: "#1a1a1a" }} />
              <span style={{ fontSize: 11, color: "#444" }}>o si preferís</span>
              <div style={{ flex: 1, height: 1, background: "#1a1a1a" }} />
            </div>

            {/* Botón secundario — Instagram DM */}
            <BtnSecondary href={IG_DM}>
              Escribirme por Instagram con FUNNEL
            </BtnSecondary>
            <p style={{ fontSize: 11, color: "#555", margin: "0", fontStyle: "italic" }}>
              @andres.zeballos.s · Feed Funnel™
            </p>
          </div>

          <div style={{ textAlign: "center" }}>
            <button onClick={reset} style={{ background: "transparent", border: "none", color: "#444", fontSize: 13, cursor: "pointer", textDecoration: "underline", fontFamily: "inherit" }}>
              Hacer el análisis de nuevo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
