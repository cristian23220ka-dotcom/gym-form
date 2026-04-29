// @ts-nocheck
import { useState } from "react";

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx65AJ81TPpsBKxJIN7uBPYyM4l-g5QjojF_5D0a-AGHanFuiydddH4REqu1_y6EIjZ/exec";

const sections = [
  {
    number: "01", title: "El Negocio", emoji: "🏢",
    questions: [
      { id: "nombre", type: "short", label: "¿Cuál es el nombre del gym?" },
      { id: "ubicacion", type: "short", label: "¿En qué ciudad y colonia están ubicados?" },
      { id: "tiempo", type: "short", label: "¿Cuánto tiempo llevan abiertos?" },
      { id: "miembros", type: "short", label: "¿Cuántos miembros activos tienen aproximadamente?" },
    ],
  },
  {
    number: "02", title: "Sus Clientes", emoji: "👥",
    questions: [
      { id: "edad", type: "radio", label: "¿A qué tipo de persona le venden más?", options: ["Jóvenes (18-25 años)", "Adultos (26-40 años)", "Adultos mayores (40+)", "Mixto"] },
      { id: "objetivo", type: "radio", label: "¿Cuál es el objetivo principal de sus clientes?", options: ["Bajar de peso", "Ganar músculo", "Mejorar salud", "Deporte / rendimiento", "Todos"] },
      { id: "precio", type: "short", label: "¿Cuánto cobra la membresía mensual?" },
      { id: "servicios", type: "checkbox", label: "¿Qué servicios ofrecen?", options: ["Acceso libre a máquinas", "Clases grupales", "Entrenador personal", "Nutrición / Asesoría", "Regaderas / vestidores", "Estacionamiento"] },
    ],
  },
  {
    number: "03", title: "Situación Actual", emoji: "📊",
    questions: [
      { id: "web", type: "radio", label: "¿Tienen página web actualmente?", options: ["Sí, funciona bien", "Sí, pero está desactualizada", "No tenemos"] },
      { id: "url", type: "short", label: "Si tienen página web, ¿cuál es la dirección? (opcional)" },
      { id: "whatsapp", type: "radio", label: "¿Tienen WhatsApp Business activo?", options: ["Sí y lo usamos seguido", "Sí pero poco", "No tenemos"] },
      { id: "canales", type: "checkbox", label: "¿Cómo les llegan los clientes nuevos?", options: ["Recomendaciones (boca en boca)", "Instagram / Facebook", "Google", "Flyers o publicidad física", "No sabemos exactamente"] },
      { id: "mensajes", type: "short", label: "¿Cuántos mensajes o consultas reciben por semana aprox?" },
      { id: "preguntas_freq", type: "long", label: "¿Qué preguntas les hace la gente con más frecuencia?" },
    ],
  },
  {
    number: "04", title: "Sus Metas", emoji: "🎯",
    questions: [
      { id: "metas", type: "checkbox", label: "¿Qué les gustaría mejorar?", options: ["Conseguir más clientes nuevos", "Que menos miembros se vayan", "Ahorrar tiempo respondiendo mensajes", "Tener presencia profesional en internet", "Mejorar comunicación con miembros"] },
      { id: "meta_num", type: "short", label: "¿Cuántos miembros nuevos quisieran atraer por mes?" },
      { id: "intentos", type: "radio", label: "¿Han intentado algo digital antes para crecer?", options: ["Sí y funcionó bien", "Sí pero no funcionó", "No hemos intentado nada"] },
      { id: "extra", type: "long", label: "¿Algo específico que quieran lograr? (opcional)" },
    ],
  },
  {
    number: "05", title: "Recursos", emoji: "🛠️",
    questions: [
      { id: "fotos", type: "radio", label: "¿Tienen fotos o videos del gym?", options: ["Sí, varias y de buena calidad", "Sí, pero pocas o de baja calidad", "No tenemos"] },
      { id: "logo", type: "radio", label: "¿Tienen logo del gym?", options: ["Sí, en buena resolución", "Sí, pero no en buena calidad", "No tenemos logo"] },
      { id: "quien", type: "radio", label: "¿Quién respondería los mensajes del día a día?", options: ["El dueño / yo mismo", "Un empleado o recepcionista", "Nadie, por eso quiero automatizarlo"] },
      { id: "contacto", type: "short", label: "Tu nombre y número de WhatsApp para mantenernos en contacto" },
    ],
  },
];

const optionalIds = ["url", "extra"];
const allQuestions = sections.flatMap(s => s.questions);
const totalRequired = allQuestions.filter(q => !optionalIds.includes(q.id)).length;

export default function GymForm() {
  const [answers, setAnswers] = useState({});
  const [currentSection, setCurrentSection] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const updateAnswer = (id, value) => setAnswers(prev => ({ ...prev, [id]: value }));
  const toggleCheckbox = (id, option) => {
    setAnswers(prev => {
      const current = prev[id] || [];
      return { ...prev, [id]: current.includes(option) ? current.filter(o => o !== option) : [...current, option] };
    });
  };

  const sectionComplete = (si) =>
    sections[si].questions.every(q => {
      if (optionalIds.includes(q.id)) return true;
      const ans = answers[q.id];
      if (q.type === "checkbox") return ans && ans.length > 0;
      return ans && ans.trim && ans.trim() !== "";
    });

  const answeredCount = allQuestions.filter(q => {
    if (optionalIds.includes(q.id)) return false;
    const ans = answers[q.id];
    if (q.type === "checkbox") return ans && ans.length > 0;
    return ans && ans.trim && ans.trim() !== "";
  }).length;

  const progress = Math.round((answeredCount / totalRequired) * 100);
  const getVal = (id) => { const a = answers[id]; return Array.isArray(a) ? a.join(", ") : (a || "—"); };

  const downloadCSV = () => {
    const headers = ["Fecha", ...allQuestions.map(q => `"${q.label}"`)];
    const vals = [new Date().toLocaleString("es-MX"), ...allQuestions.map(q => `"${getVal(q.id).replace(/"/g, '""')}"`)]
    const csv = "\uFEFF" + headers.join(",") + "\n" + vals.join(",");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = `gym-${(answers.nombre || "cliente").replace(/\s/g, "-")}.csv`;
    a.click();
  };

  const copyText = () => {
    let t = `RESPUESTAS — ${answers.nombre || "Gym"}\nFecha: ${new Date().toLocaleString("es-MX")}\n\n`;
    sections.forEach(s => { t += `=== ${s.title} ===\n`; s.questions.forEach(q => { t += `• ${q.label}\n  → ${getVal(q.id)}\n\n`; }); });
    navigator.clipboard.writeText(t);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const submitForm = () => {
    try {
      const p = { fecha: new Date().toLocaleString("es-MX") };
      allQuestions.forEach(q => { p[q.id] = getVal(q.id); });
      fetch(APPS_SCRIPT_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
    } catch (e) {}
    setSubmitted(true);
  };

  const S = { root: { minHeight: "100vh", background: "#0A0A0A", fontFamily: "'Courier New', monospace", color: "#F5F5F5" } };

  if (submitted) return (
    <div style={S.root}>
      <div style={{ background: "#FF4D00", padding: "28px 20px", textAlign: "center" }}>
        <div style={{ fontSize: 48 }}>💪</div>
        <h2 style={{ margin: "8px 0 4px", fontWeight: 900, fontSize: 20 }}>¡Formulario completado!</h2>
        <p style={{ margin: 0, fontSize: 12, opacity: 0.85 }}>Usa los botones para guardar las respuestas</p>
      </div>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "20px 20px 60px" }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <button onClick={downloadCSV} style={{ flex: 1, background: "#FF4D00", color: "white", border: "none", borderRadius: 8, padding: "14px 8px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>⬇ Descargar CSV</button>
          <button onClick={copyText} style={{ flex: 1, background: copied ? "#1A3A1A" : "#1A1A1A", color: copied ? "#4ADE80" : "#AAA", border: "1px solid " + (copied ? "#4ADE80" : "#333"), borderRadius: 8, padding: "14px 8px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
            {copied ? "✓ Copiado!" : "📋 Copiar texto"}
          </button>
        </div>
        <div style={{ background: "#111", border: "1px solid #1A2A1A", borderRadius: 10, padding: "14px 16px", marginBottom: 16, fontSize: 12, lineHeight: 1.9 }}>
          <div style={{ color: "#4ADE80", fontWeight: 700, marginBottom: 6 }}>📊 Para importar a Google Sheets:</div>
          <div style={{ color: "#AAA" }}>1. Descarga el CSV arriba</div>
          <div style={{ color: "#AAA" }}>2. Abre tu Google Sheet</div>
          <div style={{ color: "#AAA" }}>3. <strong style={{ color: "#DDD" }}>Archivo → Importar → Subir el CSV</strong></div>
          <div style={{ color: "#AAA" }}>4. ¡Listo, aparecen todas las respuestas! ✅</div>
        </div>
        {sections.map((s, si) => (
          <div key={si} style={{ background: "#111", border: "1px solid #1E1E1E", borderRadius: 10, marginBottom: 10, overflow: "hidden" }}>
            <div style={{ background: "#1A1A1A", padding: "10px 16px", display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ color: "#FF4D00", fontWeight: 900, fontSize: 12 }}>{s.number}</span>
              <span style={{ fontWeight: 700, fontSize: 13 }}>{s.emoji} {s.title}</span>
            </div>
            {s.questions.map((q, qi) => (
              <div key={qi} style={{ padding: "10px 16px", borderBottom: qi < s.questions.length - 1 ? "1px solid #161616" : "none" }}>
                <div style={{ color: "#555", fontSize: 10, marginBottom: 2 }}>{q.label}</div>
                <div style={{ color: "#EEE", fontSize: 13 }}>{getVal(q.id)}</div>
              </div>
            ))}
          </div>
        ))}
        <button onClick={() => setSubmitted(false)} style={{ width: "100%", background: "transparent", color: "#444", border: "1px solid #222", borderRadius: 8, padding: "12px", fontSize: 12, cursor: "pointer", fontFamily: "inherit", marginTop: 8 }}>← Editar respuestas</button>
      </div>
    </div>
  );

  const section = sections[currentSection];
  return (
    <div style={S.root}>
      <div style={{ background: "#FF4D00", padding: "24px 20px 20px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -30, right: -30, width: 160, height: 160, borderRadius: "50%", background: "rgba(0,0,0,0.1)" }} />
        <div style={{ maxWidth: 640, margin: "0 auto", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 10, letterSpacing: 3, opacity: 0.8, marginBottom: 4, textTransform: "uppercase" }}>Cuéntanos sobre tu Gym</div>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>💪 Formulario de Inicio</h1>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 22, fontWeight: 900 }}>{progress}%</div>
              <div style={{ fontSize: 10, opacity: 0.8 }}>completado</div>
            </div>
          </div>
          <div style={{ marginTop: 14, background: "rgba(0,0,0,0.2)", borderRadius: 4, height: 6 }}>
            <div style={{ background: "white", borderRadius: 4, height: 6, width: `${progress}%`, transition: "width 0.4s ease" }} />
          </div>
        </div>
      </div>
      <div style={{ background: "#111", borderBottom: "1px solid #1A1A1A", overflowX: "auto" }}>
        <div style={{ display: "flex", maxWidth: 640, margin: "0 auto", padding: "0 20px" }}>
          {sections.map((s, si) => (
            <button key={si} onClick={() => setCurrentSection(si)} style={{ background: "none", border: "none", borderBottom: currentSection === si ? "2px solid #FF4D00" : "2px solid transparent", color: currentSection === si ? "#FF4D00" : sectionComplete(si) ? "#4ADE80" : "#555", padding: "12px 10px", fontSize: 11, cursor: "pointer", fontFamily: "inherit", fontWeight: currentSection === si ? 700 : 400, whiteSpace: "nowrap", transition: "all 0.2s" }}>
              {sectionComplete(si) && currentSection !== si ? "✓ " : ""}{s.emoji} {s.title}
            </button>
          ))}
        </div>
      </div>
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "24px 20px 100px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <span style={{ color: "#FF4D00", fontWeight: 900, fontSize: 28 }}>{section.number}</span>
          <div>
            <div style={{ fontWeight: 900, fontSize: 16 }}>{section.emoji} {section.title}</div>
            <div style={{ color: "#555", fontSize: 11 }}>{section.questions.length} preguntas</div>
          </div>
        </div>
        {section.questions.map((q) => (
          <div key={q.id} style={{ background: "#111", border: "1px solid #1E1E1E", borderRadius: 10, padding: "18px", marginBottom: 12 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 12, lineHeight: 1.4, color: "#EEE" }}>
              {!optionalIds.includes(q.id) && <span style={{ color: "#FF4D00" }}>* </span>}{q.label}
            </label>
            {q.type === "short" && <input value={answers[q.id] || ""} onChange={e => updateAnswer(q.id, e.target.value)} placeholder="Tu respuesta..." style={{ width: "100%", background: "#0A0A0A", border: "1px solid " + (answers[q.id] ? "#FF4D00" : "#333"), borderRadius: 6, padding: "10px 12px", color: "#F5F5F5", fontSize: 13, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />}
            {q.type === "long" && <textarea value={answers[q.id] || ""} onChange={e => updateAnswer(q.id, e.target.value)} placeholder="Tu respuesta..." rows={3} style={{ width: "100%", background: "#0A0A0A", border: "1px solid " + (answers[q.id] ? "#FF4D00" : "#333"), borderRadius: 6, padding: "10px 12px", color: "#F5F5F5", fontSize: 13, fontFamily: "inherit", outline: "none", resize: "vertical", boxSizing: "border-box" }} />}
            {q.type === "radio" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {q.options.map(opt => (
                  <div key={opt} onClick={() => updateAnswer(q.id, opt)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 6, border: "1px solid " + (answers[q.id] === opt ? "#FF4D00" : "#222"), background: answers[q.id] === opt ? "#1A0A00" : "#0A0A0A", cursor: "pointer", fontSize: 13 }}>
                    <div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid " + (answers[q.id] === opt ? "#FF4D00" : "#444"), background: answers[q.id] === opt ? "#FF4D00" : "transparent", flexShrink: 0 }} />{opt}
                  </div>
                ))}
              </div>
            )}
            {q.type === "checkbox" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {q.options.map(opt => {
                  const checked = (answers[q.id] || []).includes(opt);
                  return (
                    <div key={opt} onClick={() => toggleCheckbox(q.id, opt)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 6, border: "1px solid " + (checked ? "#FF4D00" : "#222"), background: checked ? "#1A0A00" : "#0A0A0A", cursor: "pointer", fontSize: 13 }}>
                      <div style={{ width: 16, height: 16, borderRadius: 4, border: "2px solid " + (checked ? "#FF4D00" : "#444"), background: checked ? "#FF4D00" : "transparent", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {checked && <span style={{ color: "white", fontSize: 10, fontWeight: 900 }}>✓</span>}
                      </div>{opt}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          {currentSection > 0 && <button onClick={() => setCurrentSection(currentSection - 1)} style={{ flex: 1, background: "transparent", color: "#777", border: "1px solid #333", borderRadius: 8, padding: "14px", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>← Anterior</button>}
          {currentSection < sections.length - 1
            ? <button onClick={() => setCurrentSection(currentSection + 1)} style={{ flex: 2, background: sectionComplete(currentSection) ? "#FF4D00" : "#222", color: sectionComplete(currentSection) ? "white" : "#555", border: "none", borderRadius: 8, padding: "14px", fontSize: 13, fontWeight: 700, cursor: sectionComplete(currentSection) ? "pointer" : "not-allowed", fontFamily: "inherit", transition: "all 0.2s" }}>Siguiente →</button>
            : <button onClick={submitForm} disabled={progress < 70} style={{ flex: 2, background: progress >= 70 ? "#FF4D00" : "#222", color: progress >= 70 ? "white" : "#555", border: "none", borderRadius: 8, padding: "14px", fontSize: 13, fontWeight: 700, cursor: progress >= 70 ? "pointer" : "not-allowed", fontFamily: "inherit" }}>
                {progress >= 70 ? "✓ Ver mis respuestas" : `Faltan respuestas (${progress}%)`}
              </button>
          }
        </div>
      </div>
    </div>
  );
}

