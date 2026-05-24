import { useState, useRef, useEffect } from "react";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, setDoc } from "firebase/firestore";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyB5JrJcHqGC--CqCNPGx7UH_qEHlVlZEos",
  authDomain: "pecuaria-danielfreire.firebaseapp.com",
  projectId: "pecuaria-danielfreire",
  storageBucket: "pecuaria-danielfreire.firebasestorage.app",
  messagingSenderId: "366825833262",
  appId: "1:366825833262:web:a5e0c5d249d133e1e0b0bf",
  measurementId: "G-W7GNTG0E76"
};

const VAPID_KEY = "BNLeS12NFiOoE-jboQbFngkZ6VoZKiicdTctWjT4hml62QBJFdg_jwRYQ_WNhJevbntR9mbvLVgbckqwyYOnPgM";

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const messaging = getMessaging(firebaseApp);

async function pedirPermissaoNotificacao() {
  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      const token = await getToken(messaging, { vapidKey: VAPID_KEY });
      console.log("FCM Token:", token);
      return token;
    }
  } catch (err) {
    console.log("Erro notificação:", err);
  }
  return null;
}

async function enviarNotificacaoFirebase(titulo, corpo) {
  try {
    await fetch("https://fcm.googleapis.com/v1/projects/pecuaria-danielfreire/messages:send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          notification: { title: titulo, body: corpo },
          topic: "fazenda"
        }
      })
    });
  } catch(e) {}
}

const WHATSAPP_GUSTAVO = "5564996166097";

const animaisIniciais = [
  { id: 1,  brinco: "61",   registro: "",          raca: "Novilha",   dg: "Vazia",  idadeGest: null, obs: "",        bezerro: "", dataDG: "" },
  { id: 2,  brinco: "63",   registro: "PSJ 291",   raca: "Nelore",    dg: "Prenha", idadeGest: 8,    obs: "",        bezerro: "", dataDG: "" },
  { id: 3,  brinco: "64",   registro: "SNL 1762",  raca: "Nelore",    dg: "Prenha", idadeGest: 5,    obs: "",        bezerro: "", dataDG: "" },
  { id: 4,  brinco: "65",   registro: "SNL 2070",  raca: "Nelore",    dg: "Prenha", idadeGest: 7,    obs: "",        bezerro: "", dataDG: "" },
  { id: 5,  brinco: "66",   registro: "CSCF 5384", raca: "Nelore",    dg: "Prenha", idadeGest: 2,    obs: "",        bezerro: "", dataDG: "" },
  { id: 6,  brinco: "67",   registro: "ZSZS 254",  raca: "Nelore",    dg: "Prenha", idadeGest: 6,    obs: "",        bezerro: "", dataDG: "" },
  { id: 7,  brinco: "166",  registro: "",          raca: "Girolanda", dg: "Prenha", idadeGest: 1.5,  obs: "45 dias", bezerro: "", dataDG: "" },
  { id: 8,  brinco: "1849", registro: "",          raca: "Girolanda", dg: "Vazia",  idadeGest: null, obs: "Fibrose", bezerro: "", dataDG: "" },
  { id: 9,  brinco: "1958", registro: "",          raca: "Girolanda", dg: "Prenha", idadeGest: 1.5,  obs: "45 dias", bezerro: "", dataDG: "" },
  { id: 10, brinco: "5579", registro: "CSCC 8186", raca: "Nelore",    dg: "Prenha", idadeGest: 1,    obs: "30 dias", bezerro: "", dataDG: "" },
  { id: 11, brinco: "5645", registro: "CSCC 8261", raca: "Nelore",    dg: "Vazia",  idadeGest: null, obs: "",        bezerro: "", dataDG: "" },
  { id: 12, brinco: "7262", registro: "",          raca: "Girolanda", dg: "Prenha", idadeGest: 9,    obs: "",        bezerro: "", dataDG: "" },
  { id: 13, brinco: "9369", registro: "CSCF 8634", raca: "Nelore",    dg: "Prenha", idadeGest: 3,    obs: "",        bezerro: "", dataDG: "" },
];

const tarefasIniciais = [
  { id: 1, titulo: "Verificar água dos cochos", responsavel: "Gustavo", prioridade: "Alta",  status: "Pendente", data: "2026-04-27", obs: "" },
  { id: 2, titulo: "Olhar o gado da tarde",     responsavel: "Gustavo", prioridade: "Alta",  status: "Pendente", data: "2026-04-27", obs: "" },
  { id: 3, titulo: "Curativo no cavalo",        responsavel: "Gustavo", prioridade: "Media", status: "Pendente", data: "2026-04-27", obs: "" },
];

const RACAS = ["Girolanda", "Nelore", "Novilha", "Girolando", "Outra"];
const RESPONSAVEIS = ["Gustavo", "Daniel", "Outro"];
const PRIORIDADES = ["Alta", "Media", "Baixa"];

const C = {
  bg: "#F5F0E8", card: "#FFFDF7", borda: "#E8DFC8",
  text: "#2C1810", muted: "#8B7355",
  verde: "#2D6A4F", verdeClaro: "#52B788",
  vermelho: "#C0392B", amarelo: "#D4A017", azul: "#1A5276",
};

function calcularParto(meses) {
  if (!meses) return null;
  const rest = 9 - parseFloat(meses);
  if (rest <= 0) return "Parto iminente!";
  if (rest < 1) return `${Math.round(rest * 30)} dias`;
  return `${rest.toFixed(1)} meses`;
}

function enviarWhatsApp(t) {
  const prio = t.prioridade === "Alta" ? "🔴 Alta" : t.prioridade === "Media" ? "🟡 Média" : "🟢 Baixa";
  const msg = `Olá, Gustavo! Tudo bem? 😊

Seu gestor coordenou uma nova tarefa para você executar:

✅ *${t.titulo}*
${t.data ? "📅 Data: " + t.data + "\n" : ""}⚠️ Prioridade: ${prio}${t.obs ? "\n📝 Obs: " + t.obs : ""}

Por favor, confirme o recebimento e execute assim que possível. Contamos com você! 💪

_Att, Daniel Freire — Fazenda_`;
  window.open(`https://wa.me/${WHATSAPP_GUSTAVO}?text=${encodeURIComponent(msg)}`, "_blank");
}

const inputStyle = { width: "100%", padding: "10px 12px", borderRadius: 10, border: `1.5px solid ${C.borda}`, background: C.card, fontSize: 14, color: C.text, outline: "none", boxSizing: "border-box", fontFamily: "Georgia, serif" };
const labelStyle = { fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4, display: "block" };

function Campo({ label, value, onChange, type = "text", opcoes }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={labelStyle}>{label}</label>
      {opcoes ? (
        <select value={value} onChange={e => onChange(e.target.value)} style={inputStyle}>
          {opcoes.map(o => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} style={inputStyle} />
      )}
    </div>
  );
}

export default function PecuariaDF() {
  const [aba, setAba] = useState("pecuaria");
  const [animais, setAnimais] = useState([]);
  const [tarefas, setTarefas] = useState([]);
  const [filtro, setFiltro] = useState("Todos");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [tfForm, setTfForm] = useState({ titulo: "", responsavel: "Gustavo", prioridade: "Alta", data: "", obs: "" });
  const [toast, setToast] = useState(null);
  const [notifPermissao, setNotifPermissao] = useState("default");

  // Firestore real-time listeners
  useEffect(() => {
    const unsubAnimais = onSnapshot(collection(db, "animais"), (snap) => {
      if (snap.empty) {
        // Initialize with default data
        animaisIniciais.forEach(a => setDoc(doc(db, "animais", String(a.id)), a));
      } else {
        setAnimais(snap.docs.map(d => ({ ...d.data(), firestoreId: d.id })));
      }
    });
    const unsubTarefas = onSnapshot(collection(db, "tarefas"), (snap) => {
      if (snap.empty) {
        tarefasIniciais.forEach(t => setDoc(doc(db, "tarefas", String(t.id)), t));
      } else {
        setTarefas(snap.docs.map(d => ({ ...d.data(), firestoreId: d.id })));
      }
    });
    return () => { unsubAnimais(); unsubTarefas(); };
  }, []);

  useEffect(() => {
    if ("Notification" in window) {
      setNotifPermissao(Notification.permission);
    }
    onMessage(messaging, (payload) => {
      showToast(`🔔 ${payload.notification?.title}: ${payload.notification?.body}`);
    });
  }, []);

  async function pedirPermissaoNotificacao() {
    try {
      const permission = await Notification.requestPermission();
      setNotifPermissao(permission);
      if (permission === "granted") {
        const token = await getToken(messaging, { vapidKey: VAPID_KEY });
        console.log("FCM Token:", token);
        showToast("✅ Notificações ativadas!");
      } else {
        showToast("❌ Permissão negada para notificações");
      }
    } catch (err) {
      showToast("❌ Erro ao ativar notificações");
    }
  }
  const [notifAtiva, setNotifAtiva] = useState(false);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "granted") {
      setNotifAtiva(true);
    }
    onMessage(messaging, (payload) => {
      showToast("🔔 " + payload.notification.title);
    });
  }, []);

  async function ativarNotificacoes() {
    const token = await pedirPermissaoNotificacao();
    if (token) {
      setNotifAtiva(true);
      showToast("🔔 Notificações ativadas!");
      localStorage.setItem("fcmToken", token);
    } else {
      showToast("❌ Permissão negada");
    }
  }
  const [gravando, setGravando] = useState(false);
  const [confirmarEnvio, setConfirmarEnvio] = useState(null); // tarefa a confirmar antes de enviar
  const [transcricao, setTranscricao] = useState("");
  const recognitionRef = useRef(null);

  function iniciarGravacao() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { showToast("❌ Seu navegador não suporta gravação de voz"); return; }
    const rec = new SpeechRecognition();
    rec.lang = "pt-BR";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onstart = () => setGravando(true);
    rec.onresult = (e) => {
      const texto = e.results[0][0].transcript;
      setTranscricao(texto);
      setTfForm(f => ({ ...f, titulo: texto }));
      setGravando(false);
      setModal("tarefa");
      showToast("✅ Áudio transcrito!");
    };
    rec.onerror = () => { setGravando(false); showToast("❌ Erro na gravação. Tente novamente."); };
    rec.onend = () => setGravando(false);
    recognitionRef.current = rec;
    rec.start();
  }

  function pararGravacao() {
    if (recognitionRef.current) { recognitionRef.current.stop(); setGravando(false); }
  }

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(null), 2800); }

  // Firestore real-time listeners
  useEffect(() => {
    const unsubAnimais = onSnapshot(collection(db, "animais"), (snap) => {
      if (snap.empty) {
        // Initialize with default data
        animaisIniciais.forEach(a => setDoc(doc(db, "animais", String(a.id)), a));
      } else {
        setAnimais(snap.docs.map(d => ({ ...d.data(), firestoreId: d.id })));
      }
    });
    const unsubTarefas = onSnapshot(collection(db, "tarefas"), (snap) => {
      if (snap.empty) {
        tarefasIniciais.forEach(t => setDoc(doc(db, "tarefas", String(t.id)), t));
      } else {
        setTarefas(snap.docs.map(d => ({ ...d.data(), firestoreId: d.id })));
      }
    });
    return () => { unsubAnimais(); unsubTarefas(); };
  }, []);

  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
          getToken(messaging, { vapidKey: VAPID_KEY })
            .then(token => {
              if (token) {
                localStorage.setItem("fcm_token", token);
                console.log("FCM Token:", token);
              }
            })
            .catch(err => console.log("Erro FCM:", err));
        }
      });
    }
    onMessage(messaging, (payload) => {
      showToast(`🔔 ${payload.notification?.title}: ${payload.notification?.body}`);
    });
  }, []);

  // Firestore real-time listeners
  useEffect(() => {
    const unsubAnimais = onSnapshot(collection(db, "animais"), (snap) => {
      if (snap.empty) {
        // Initialize with default data
        animaisIniciais.forEach(a => setDoc(doc(db, "animais", String(a.id)), a));
      } else {
        setAnimais(snap.docs.map(d => ({ ...d.data(), firestoreId: d.id })));
      }
    });
    const unsubTarefas = onSnapshot(collection(db, "tarefas"), (snap) => {
      if (snap.empty) {
        tarefasIniciais.forEach(t => setDoc(doc(db, "tarefas", String(t.id)), t));
      } else {
        setTarefas(snap.docs.map(d => ({ ...d.data(), firestoreId: d.id })));
      }
    });
    return () => { unsubAnimais(); unsubTarefas(); };
  }, []);

  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
          getToken(messaging, { vapidKey: VAPID_KEY })
            .then(token => {
              if (token) console.log("FCM Token:", token);
            })
            .catch(err => console.log("Erro token:", err));
        }
      });
      onMessage(messaging, payload => {
        showToast(`🔔 ${payload.notification?.title}: ${payload.notification?.body}`);
      });
    }
  }, []);

  function setF(key, val) { setForm(f => ({ ...f, [key]: val })); }
  function setT(key, val) { setTfForm(f => ({ ...f, [key]: val })); }

  function abrirEditar(a) { setForm({ ...a }); setModal("animal"); }
  function abrirNovo() { setForm({ brinco: "", registro: "", raca: "Girolanda", dg: "Vazia", idadeGest: "", obs: "", bezerro: "", dataDG: "" }); setModal("novoAnimal"); }

  async function salvarAnimal() {
    try {
      if (modal === "animal" && form.firestoreId) {
        await updateDoc(doc(db, "animais", form.firestoreId), { ...form });
      } else {
        const newId = Date.now();
        await setDoc(doc(db, "animais", String(newId)), { ...form, id: newId });
      }
      setModal(null);
      showToast("✅ Animal salvo!");
    } catch (e) { showToast("❌ Erro ao salvar"); }
  }

  async function registrarParto() {
    try {
      const atualizado = {
        ...form,
        dg: "Com Bezerro",
        idadeGest: null,
        obs: `Parto: ${form.dataParto || "sem data"} | ${form.sexoBezerro || ""} Brinco:${form.brincoBezerro || "-"} ${form.pesoBezerro ? form.pesoBezerro + "kg" : ""} ${form.idadeBezerro ? form.idadeBezerro + " meses" : ""}`.trim(),
      };
      if (form.firestoreId) await updateDoc(doc(db, "animais", form.firestoreId), atualizado);
      setModal(null);
      showToast("🐮 Parto registrado!");
    } catch (e) { showToast("❌ Erro ao registrar parto"); }
  }

  function criarTarefaRapida() {
    setTfForm({ titulo: `Medicação — Brinco ${form.brinco}`, responsavel: "Gustavo", prioridade: "Alta", data: "", obs: `${form.raca} Brinco ${form.brinco}` });
    setModal("tarefa");
  }

  async function salvarTarefa(enviar = false) {
    if (!tfForm.titulo.trim()) return;
    try {
      const nova = { ...tfForm, id: Date.now(), status: "Pendente" };
      await setDoc(doc(db, "tarefas", String(nova.id)), nova);
      setTfForm({ titulo: "", responsavel: "Gustavo", prioridade: "Alta", data: "", obs: "" });
      if (enviar) {
        setConfirmarEnvio(nova);
        setModal("confirmar");
      } else {
        setModal(null);
        showToast("✅ Tarefa criada!");
      }
    } catch (e) { showToast("❌ Erro ao criar tarefa"); }
  }

  async function toggleTarefa(id) {
    const t = tarefas.find(x => x.id === id);
    if (t && t.firestoreId) {
      await updateDoc(doc(db, "tarefas", t.firestoreId), { status: t.status === "Feito" ? "Pendente" : "Feito" });
    }
  }
  async function deletarTarefa(id) {
    const t = tarefas.find(x => x.id === id);
    if (t && t.firestoreId) {
      await deleteDoc(doc(db, "tarefas", t.firestoreId));
      showToast("🗑️ Removida");
    }
  }

  const animaisFiltrados = animais.filter(a => filtro === "Todos" || a.dg === filtro);
  const pendentes = tarefas.filter(t => t.status === "Pendente").length;
  const feitas = tarefas.filter(t => t.status === "Feito").length;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "Georgia, 'Times New Roman', serif", color: C.text, maxWidth: 480, margin: "0 auto" }}>

      {/* TOAST */}
      {toast && (
        <div style={{ position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)", background: C.verde, color: "#fff", padding: "10px 22px", borderRadius: 12, fontSize: 13, fontWeight: 700, zIndex: 999, boxShadow: "0 4px 20px rgba(0,0,0,0.25)", whiteSpace: "nowrap" }}>
          {toast}
        </div>
      )}

      {/* MODAL */}
      {modal && (
        <div onClick={e => { if (e.target === e.currentTarget) setModal(null); }}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 500, display: "flex", alignItems: "flex-end" }}>
          <div style={{ background: C.card, borderRadius: "20px 20px 0 0", padding: "24px 20px 40px", width: "100%", maxWidth: 480, maxHeight: "88vh", overflowY: "auto" }}>

            {/* MODAL: ANIMAL (editar ou novo) */}
            {(modal === "animal" || modal === "novoAnimal") && (
              <>
                <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 18 }}>
                  {modal === "novoAnimal" ? "🐄 Novo Animal" : `✏️ Brinco ${form.brinco}`}
                </div>
                <Campo label="Nº Brinco" value={form.brinco || ""} onChange={v => setF("brinco", v)} />
                <Campo label="Registro" value={form.registro || ""} onChange={v => setF("registro", v)} />
                <Campo label="Raça" value={form.raca || "Girolanda"} onChange={v => setF("raca", v)} opcoes={RACAS} />
                <Campo label="Diagnóstico (DG)" value={form.dg || "Vazia"} onChange={v => setF("dg", v)} opcoes={["Prenha", "Vazia", "Com Bezerro"]} />
                {form.dg === "Prenha" && <Campo label="Idade da Gestação (meses)" value={form.idadeGest || ""} onChange={v => setF("idadeGest", v)} type="number" />}
                <Campo label="Data do DG" value={form.dataDG || ""} onChange={v => setF("dataDG", v)} type="date" />
                <Campo label="Bezerro (brinco/info)" value={form.bezerro || ""} onChange={v => setF("bezerro", v)} />
                <Campo label="Observações" value={form.obs || ""} onChange={v => setF("obs", v)} />

                <button onClick={salvarAnimal} style={{ width: "100%", background: C.verde, color: "#fff", border: "none", borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 4 }}>
                  Salvar
                </button>

                {modal === "animal" && (
                  <>
                    <div style={{ height: 1, background: C.borda, margin: "16px 0" }} />
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Ações Rápidas</div>
                    <button onClick={criarTarefaRapida} style={{ width: "100%", background: C.azul, color: "#fff", border: "none", borderRadius: 12, padding: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", marginBottom: 8 }}>
                      💊 Criar tarefa de medicação
                    </button>
                    {form.dg === "Prenha" && (
                      <button onClick={() => setModal("parto")} style={{ width: "100%", background: C.amarelo, color: "#fff", border: "none", borderRadius: 12, padding: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                        🐮 Registrar parto
                      </button>
                    )}
                  </>
                )}
              </>
            )}

            {/* MODAL: PARTO */}
            {modal === "parto" && (
              <>
                <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 18 }}>🐮 Registrar Parto — Brinco {form.brinco}</div>
                <Campo label="Data do Parto" value={form.dataParto || ""} onChange={v => setF("dataParto", v)} type="date" />
                <Campo label="Brinco do Bezerro" value={form.brincoBezerro || ""} onChange={v => setF("brincoBezerro", v)} />
                <Campo label="Sexo do Bezerro" value={form.sexoBezerro || "Macho"} onChange={v => setF("sexoBezerro", v)} opcoes={["Macho", "Fêmea"]} />
                <Campo label="Peso ao nascer (kg)" value={form.pesoBezerro || ""} onChange={v => setF("pesoBezerro", v)} type="number" />
                <Campo label="Idade atual do bezerro (meses)" value={form.idadeBezerro || ""} onChange={v => setF("idadeBezerro", v)} type="number" />
                <Campo label="Observações" value={form.obsParto || ""} onChange={v => setF("obsParto", v)} />
                <button onClick={registrarParto} style={{ width: "100%", background: C.amarelo, color: "#fff", border: "none", borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 4 }}>
                  ✅ Confirmar Parto
                </button>
              </>
            )}

            {/* MODAL: TAREFA */}
            {modal === "tarefa" && (
              <>
                <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 18 }}>📋 Nova Tarefa</div>
                <Campo label="Descrição" value={tfForm.titulo} onChange={v => setT("titulo", v)} />
                <Campo label="Responsável" value={tfForm.responsavel} onChange={v => setT("responsavel", v)} opcoes={RESPONSAVEIS} />
                <Campo label="Prioridade" value={tfForm.prioridade} onChange={v => setT("prioridade", v)} opcoes={PRIORIDADES} />
                <Campo label="Data prevista" value={tfForm.data} onChange={v => setT("data", v)} type="date" />
                <Campo label="Observações" value={tfForm.obs} onChange={v => setT("obs", v)} />
                <button onClick={() => salvarTarefa(false)} style={{ width: "100%", background: C.azul, color: "#fff", border: "none", borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 4 }}>
                  Criar Tarefa
                </button>
                <button onClick={() => salvarTarefa(true)} style={{ width: "100%", background: "#25D366", color: "#fff", border: "none", borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  📲 Criar e Enviar no WhatsApp
                </button>
              </>
            )}

            {/* MODAL: VOZ */}
            {modal === "voz" && (
              <>
                <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>🎤 Tarefa por Voz</div>
                <div style={{ fontSize: 13, color: C.muted, marginBottom: 16, lineHeight: 1.6 }}>
                  Clique no campo abaixo e use o <b>microfone do teclado</b> do seu celular para falar a tarefa. No iPhone toque no 🎤 do teclado.
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={labelStyle}>Fale ou digite a tarefa</label>
                  <textarea
                    ref={micInputRef}
                    value={tfForm.titulo}
                    onChange={e => setTfForm(f => ({ ...f, titulo: e.target.value }))}
                    placeholder="Ex: Gustavo, fazer curativo no cavalo amanhã cedo..."
                    rows={4}
                    style={{ ...inputStyle, resize: "none", lineHeight: 1.6 }}
                  />
                </div>
                <Campo label="Responsável" value={tfForm.responsavel} onChange={v => setT("responsavel", v)} opcoes={RESPONSAVEIS} />
                <Campo label="Prioridade" value={tfForm.prioridade} onChange={v => setT("prioridade", v)} opcoes={PRIORIDADES} />
                <Campo label="Data prevista" value={tfForm.data} onChange={v => setT("data", v)} type="date" />
                <button onClick={() => salvarTarefa(true)} style={{ width: "100%", background: "#25D366", color: "#fff", border: "none", borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 4 }}>
                  📲 Criar e Enviar no WhatsApp
                </button>
                <button onClick={() => salvarTarefa(false)} style={{ width: "100%", background: C.azul, color: "#fff", border: "none", borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 8 }}>
                  Criar sem enviar
                </button>
              </>
            )}

            {/* MODAL: CONFIRMAR ENVIO */}
            {modal === "confirmar" && confirmarEnvio && (
              <>
                <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>📲 Confirmar antes de enviar</div>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 18 }}>Revise o texto abaixo antes de mandar pro Gustavo:</div>

                <div style={{ background: "#F0F7F4", border: `1.5px solid ${C.verdeClaro}`, borderRadius: 12, padding: 14, marginBottom: 16, fontSize: 13, color: C.text, lineHeight: 1.7 }}>
                  <div>👋 <b>Olá, Gustavo! Tudo bem?</b></div>
                  <div style={{ marginTop: 6 }}>Seu gestor coordenou uma nova tarefa para você executar:</div>
                  <div style={{ marginTop: 8 }}>✅ <b>{confirmarEnvio.titulo}</b></div>
                  {confirmarEnvio.data && <div>📅 Data: {confirmarEnvio.data}</div>}
                  <div>⚠️ Prioridade: {confirmarEnvio.prioridade}</div>
                  {confirmarEnvio.obs && <div>📝 {confirmarEnvio.obs}</div>}
                  <div style={{ marginTop: 8, color: C.muted, fontSize: 12 }}>Por favor, confirme o recebimento e execute assim que possível. Contamos com você! 💪</div>
                  <div style={{ marginTop: 4, color: C.muted, fontSize: 12 }}>Att, Daniel Freire — Fazenda</div>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={labelStyle}>Corrigir título da tarefa</label>
                  <input value={confirmarEnvio.titulo} onChange={e => setConfirmarEnvio(c => ({ ...c, titulo: e.target.value }))} style={inputStyle} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={labelStyle}>Corrigir observação</label>
                  <input value={confirmarEnvio.obs || ""} onChange={e => setConfirmarEnvio(c => ({ ...c, obs: e.target.value }))} style={inputStyle} />
                </div>

                <button onClick={() => { enviarWhatsApp(confirmarEnvio); setModal(null); showToast("📲 Enviado pro Gustavo!"); }} style={{ width: "100%", background: "#25D366", color: "#fff", border: "none", borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", marginBottom: 8 }}>
                  📲 Enviar no WhatsApp
                </button>
                <button onClick={() => setModal(null)} style={{ width: "100%", background: "none", border: `1.5px solid ${C.borda}`, borderRadius: 12, padding: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", color: C.muted }}>
                  Cancelar
                </button>
              </>
            )}

          </div>
        </div>
      )}

      {/* HEADER */}
      <div style={{ background: C.verde, padding: "20px 20px 16px" }}>
        <div style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.6)" }}>Fazenda · Gestão Rural</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: "#fff", marginTop: 2 }}>Daniel Freire</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 2 }}>Pecuária & Demandas</div>
          <button onClick={ativarNotificacoes} title={notifAtiva ? "Notificações ativas" : "Ativar notificações"} style={{
            background: notifAtiva ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.3)", borderRadius: 10,
            color: "#fff", padding: "6px 10px", cursor: "pointer", fontSize: 16,
          }}>{notifAtiva ? "🔔" : "🔕"}</button>
        </div>
      </div>

      {/* ABAS */}
      <div style={{ display: "flex", background: "#fff", borderBottom: `2px solid ${C.borda}` }}>
        {[{ id: "pecuaria", label: "🐄 Pecuária" }, { id: "tarefas", label: "✅ Tarefas" }].map(tab => (
          <button key={tab.id} onClick={() => setAba(tab.id)} style={{
            flex: 1, padding: "14px 0", border: "none", background: "none", cursor: "pointer",
            fontSize: 14, fontWeight: 700, fontFamily: "Georgia, serif",
            color: aba === tab.id ? C.verde : C.muted,
            borderBottom: aba === tab.id ? `3px solid ${C.verde}` : "3px solid transparent",
          }}>{tab.label}</button>
        ))}
      </div>

      <div style={{ padding: "16px 16px 80px" }}>

        {/* ABA PECUÁRIA */}
        {aba === "pecuaria" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
              {[
                { label: "Prenhes", valor: animais.filter(a => a.dg === "Prenha").length, cor: C.verde },
                { label: "Vazias", valor: animais.filter(a => a.dg === "Vazia").length, cor: C.vermelho },
                { label: "C/ Bezerro", valor: animais.filter(a => a.dg === "Com Bezerro").length, cor: C.azul },
              ].map(item => (
                <div key={item.label} style={{ background: C.card, border: `1.5px solid ${C.borda}`, borderRadius: 14, padding: "12px 8px", textAlign: "center" }}>
                  <div style={{ fontSize: 26, fontWeight: 700, color: item.cor }}>{item.valor}</div>
                  <div style={{ fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginTop: 2 }}>{item.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              {["Todos", "Prenha", "Vazia", "Com Bezerro"].map(f => (
                <button key={f} onClick={() => setFiltro(f)} style={{
                  padding: "6px 12px", borderRadius: 20,
                  border: `1.5px solid ${filtro === f ? C.verde : C.borda}`,
                  background: filtro === f ? C.verde : C.card,
                  color: filtro === f ? "#fff" : C.muted,
                  fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "Georgia, serif",
                }}>{f}</button>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {animaisFiltrados.map(a => {
                const parto = a.dg === "Prenha" ? calcularParto(a.idadeGest) : null;
                const cor = a.dg === "Prenha" ? C.verde : a.dg === "Vazia" ? C.vermelho : C.azul;
                return (
                  <div key={a.id} onClick={() => abrirEditar(a)} style={{
                    background: C.card, border: `1.5px solid ${C.borda}`,
                    borderLeft: `4px solid ${cor}`, borderRadius: 14, padding: "14px 16px", cursor: "pointer",
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700 }}>
                          Brinco {a.brinco}
                          {a.registro ? <span style={{ fontSize: 12, color: C.muted, marginLeft: 8 }}>{a.registro}</span> : null}
                        </div>
                        <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{a.raca}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ background: cor + "20", color: cor, borderRadius: 8, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>{a.dg}</div>
                        {parto && <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Parto: {parto}</div>}
                      </div>
                    </div>
                    {(a.obs || a.bezerro || a.dataDG) && (
                      <div style={{ marginTop: 8, paddingTop: 8, borderTop: `1px solid ${C.borda}`, display: "flex", gap: 10, flexWrap: "wrap" }}>
                        {a.dataDG && <span style={{ fontSize: 11, color: C.muted }}>📅 DG: {a.dataDG}</span>}
                        {a.bezerro && <span style={{ fontSize: 11, color: C.azul }}>🐮 {a.bezerro}</span>}
                        {a.obs && <span style={{ fontSize: 11, color: C.muted }}>📝 {a.obs}</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button onClick={abrirNovo} style={{
              position: "fixed", bottom: 80, right: 20, width: 56, height: 56,
              borderRadius: "50%", background: C.verde, color: "#fff", border: "none",
              fontSize: 28, cursor: "pointer", boxShadow: "0 4px 16px rgba(45,106,79,0.4)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>+</button>
          </>
        )}

        {/* ABA TAREFAS */}
        {aba === "tarefas" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
              {[
                { label: "Pendentes", valor: pendentes, cor: C.vermelho },
                { label: "Concluídas", valor: feitas, cor: C.verde },
              ].map(item => (
                <div key={item.label} style={{ background: C.card, border: `1.5px solid ${C.borda}`, borderRadius: 14, padding: 14, textAlign: "center" }}>
                  <div style={{ fontSize: 28, fontWeight: 700, color: item.cor }}>{item.valor}</div>
                  <div style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginTop: 2 }}>{item.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {tarefas.length === 0 && (
                <div style={{ textAlign: "center", color: C.muted, padding: "40px 0" }}>Nenhuma tarefa. Crie uma! 👇</div>
              )}
              {tarefas.map(t => {
                const feito = t.status === "Feito";
                const corPrio = t.prioridade === "Alta" ? C.vermelho : t.prioridade === "Media" ? C.amarelo : C.verde;
                return (
                  <div key={t.id} style={{
                    background: feito ? "#F0F7F4" : C.card,
                    border: `1.5px solid ${feito ? C.verdeClaro : C.borda}`,
                    borderLeft: `4px solid ${feito ? C.verdeClaro : corPrio}`,
                    borderRadius: 14, padding: "14px 16px", opacity: feito ? 0.8 : 1,
                  }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                      <button onClick={() => toggleTarefa(t.id)} style={{
                        width: 26, height: 26, borderRadius: "50%", flexShrink: 0, marginTop: 2,
                        border: `2px solid ${feito ? C.verdeClaro : C.borda}`,
                        background: feito ? C.verdeClaro : "transparent",
                        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 13, color: "#fff",
                      }}>{feito ? "✓" : ""}</button>

                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 15, fontWeight: 700, textDecoration: feito ? "line-through" : "none" }}>{t.titulo}</div>
                        <div style={{ display: "flex", gap: 10, marginTop: 5, flexWrap: "wrap", alignItems: "center" }}>
                          <span style={{ fontSize: 11, color: C.muted }}>👤 {t.responsavel}</span>
                          {t.data && <span style={{ fontSize: 11, color: C.muted }}>📅 {t.data}</span>}
                          <span style={{ fontSize: 11, fontWeight: 700, color: corPrio }}>● {t.prioridade}</span>
                        </div>
                        {t.obs && <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>📝 {t.obs}</div>}
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        <button onClick={() => { setConfirmarEnvio(t); setModal("confirmar"); }} style={{ background: "#25D366", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, color: "#fff", padding: "4px 8px", fontWeight: 700 }}>📲</button>
                        <button onClick={() => deletarTarefa(t.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: C.muted, padding: "2px 4px" }}>🗑️</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button onClick={() => { setTfForm({ titulo: "", responsavel: "Gustavo", prioridade: "Alta", data: "", obs: "" }); setModal("tarefa"); }} style={{
              position: "fixed", bottom: 80, right: 20, width: 56, height: 56,
              borderRadius: "50%", background: C.azul, color: "#fff", border: "none",
              fontSize: 28, cursor: "pointer", boxShadow: "0 4px 16px rgba(26,82,118,0.4)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>+</button>

            <button onClick={iniciarGravacao} style={{
                position: "fixed", bottom: 80, right: 86, width: 56, height: 56,
                borderRadius: "50%", background: "#25D366",
                color: "#fff", border: "none", fontSize: 24, cursor: "pointer",
                boxShadow: "0 4px 16px rgba(37,211,102,0.4)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>🎤</button>
          </>
        )}
      </div>

      {/* BARRA INFERIOR */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 480, background: "#fff", borderTop: `1.5px solid ${C.borda}`, display: "flex",
      }}>
        {[{ id: "pecuaria", icon: "🐄", label: "Pecuária" }, { id: "tarefas", icon: "✅", label: "Tarefas" }].map(tab => (
          <button key={tab.id} onClick={() => setAba(tab.id)} style={{
            flex: 1, padding: "12px 0 10px", border: "none", background: "none", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
          }}>
            <div style={{ fontSize: 22 }}>{tab.icon}</div>
            <div style={{ fontSize: 11, fontWeight: 700, fontFamily: "Georgia, serif", color: aba === tab.id ? C.verde : C.muted }}>{tab.label}</div>
            {aba === tab.id && <div style={{ width: 20, height: 3, background: C.verde, borderRadius: 2 }} />}
          </button>
        ))}
      </div>
    </div>
  );
}
