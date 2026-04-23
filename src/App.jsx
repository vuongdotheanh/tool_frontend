import { useState, useEffect, useRef } from "react";

const STEPS = ["trend", "idea", "script", "prompt"];

const STEP_LABELS = {
  trend: "Phân tích Trend",
  idea: "Lên ý tưởng",
  script: "Viết kịch bản",
  prompt: "Tạo Veo3 Prompts",
};

const PLATFORMS = ["TikTok", "YouTube Shorts", "YouTube"];

const NICHES = [
  "Công nghệ & AI", "Tài chính & Crypto", "Sức khỏe & Fitness",
  "Du lịch", "Ẩm thực", "Giải trí & Drama", "Giáo dục", "Thời trang",
];
const LANGUAGES = ["Tiếng Việt", "English", "中文 (Tiếng Trung)", "日本語 (Tiếng Nhật)", "한국어 (Tiếng Hàn)"];

export default function App() {
  const [platform, setPlatform] = useState("TikTok");
  const [niche, setNiche] = useState("Công nghệ & AI");
  const [language, setLanguage] = useState("Tiếng Việt");

  // Hàm tạo độ trễ (ngủ) cho Frontend
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  async function callClaude(messages, systemPrompt) {
    const maxRetries = 5;
    const waitTime = 15000;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch("https://tool-backend-veo3.onrender.com/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-3-haiku-20240307",
            max_tokens: 4000,
            system: systemPrompt,
            messages,
            tools: [{ type: "web_search_20250305", name: "web_search" }],
          }),
        });

        const data = await response.json();

        if (data.error) {
          throw new Error(typeof data.error === 'string' ? data.error : data.error.message);
        }

        return data.content
          .filter((b) => b.type === "text")
          .map((b) => b.text)
          .join("\n");

      } catch (error) {
        console.warn(`[Lần ${attempt}/${maxRetries}] AI đang bận, đang đợi 15s để thử lại... Lỗi:`, error.message);

        if (attempt === maxRetries) {
          throw new Error("Hệ thống AI đang quá tải nặng. Vui lòng thử lại sau.");
        }

        await delay(waitTime);
      }
    }
  }

  function safeParseJSON(raw) {
    let text = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end !== -1) {
      text = text.slice(start, end + 1);
    }
    return JSON.parse(text);
  }

  function TypingText({ text }) {
    const [displayed, setDisplayed] = useState("");
    const idx = useRef(0);
    useEffect(() => {
      setDisplayed("");
      idx.current = 0;
      if (!text) return;
      const interval = setInterval(() => {
        idx.current++;
        setDisplayed(text.slice(0, idx.current));
        if (idx.current >= text.length) clearInterval(interval);
      }, 8);
      return () => clearInterval(interval);
    }, [text]);
    return <span>{displayed}</span>;
  }

  function StepBar({ current }) {
    return (
      <div style={{ display: "flex", gap: 0, marginBottom: 32 }}>
        {STEPS.map((s, i) => (
          <div key={s} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
            {i > 0 && (
              <div style={{
                position: "absolute", top: 15, right: "50%", left: "-50%", height: 2,
                background: STEPS.indexOf(current) >= i ? "#00ff88" : "#1e2a20",
                transition: "background 0.5s",
              }} />
            )}
            <div style={{
              width: 30, height: 30, borderRadius: "50%", border: "2px solid",
              borderColor: s === current ? "#00ff88" : STEPS.indexOf(current) > i ? "#00ff88" : "#2a3a2a",
              background: STEPS.indexOf(current) > i ? "#00ff88" : s === current ? "#001a08" : "#0a120b",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: STEPS.indexOf(current) > i ? "#001a08" : s === current ? "#00ff88" : "#2a3a2a",
              fontSize: 12, fontWeight: 700, zIndex: 1, transition: "all 0.4s",
              boxShadow: s === current ? "0 0 16px #00ff8866" : "none",
            }}>
              {STEPS.indexOf(current) > i ? "✓" : i + 1}
            </div>
            <span style={{
              marginTop: 6, fontSize: 10, fontFamily: "'Space Mono', monospace",
              color: s === current ? "#00ff88" : STEPS.indexOf(current) > i ? "#4aff9a" : "#2a4a2a",
              letterSpacing: 0.5,
            }}>{STEP_LABELS[s]}</span>
          </div>
        ))}
      </div>
    );
  }

  function Card({ children, glow }) {
    return (
      <div style={{
        background: "linear-gradient(135deg, #0d1a0f 0%, #0a1208 100%)",
        border: `1px solid ${glow ? "#00ff8833" : "#1a2a1a"}`,
        borderRadius: 12, padding: 20, marginBottom: 16,
        boxShadow: glow ? "0 0 24px #00ff8811, inset 0 1px 0 #00ff8822" : "inset 0 1px 0 #1a2a1a",
      }}>
        {children}
      </div>
    );
  }

  function Tag({ children, color = "#00ff88" }) {
    return (
      <span style={{
        display: "inline-block", padding: "3px 10px", borderRadius: 20,
        border: `1px solid ${color}44`, color, fontSize: 11,
        fontFamily: "'Space Mono', monospace", background: `${color}11`, marginRight: 6, marginBottom: 4,
      }}>{children}</span>
    );
  }

  function Loader() {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#00ff88", fontSize: 13, fontFamily: "'Space Mono', monospace" }}>
        <div style={{
          width: 8, height: 8, borderRadius: "50%", background: "#00ff88",
          animation: "pulse 1s infinite",
        }} />
        <style>{`@keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.3;transform:scale(0.7)} }`}</style>
        AI đang xử lý...
      </div>
    );
  }

  const [step, setStep] = useState("trend");
  const [loading, setLoading] = useState(false);
  const [trends, setTrends] = useState(null);
  const [ideas, setIdeas] = useState(null);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [script, setScript] = useState(null);
  const [prompts, setPrompts] = useState(null);
  const [error, setError] = useState(null);

  const [isLocked, setIsLocked] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const startCooldown = () => {
    setIsLocked(true);
    setCountdown(120);

    const timer = setInterval(() => {
      setCountdown((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          setIsLocked(false);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
  };

  async function analyzeTrends() {
    setLoading(true); setError(null);
    try {
      const result = await callClaude(
        [{ role: "user", content: `Hãy search web và phân tích các trend HOT nhất hiện tại (tháng này) trên ${platform} trong lĩnh vực "${niche}" tại thị trường Việt Nam và quốc tế. Toàn bộ kết quả phân tích viết bằng ngôn ngữ: ${language}. Trả về JSON với format: {"trends": [{"title": "...", "reason": "...", "potential": "cao/trung bình/thấp", "keywords": ["...", "..."]}]} - chỉ trả về JSON, không giải thích thêm.` }],
        "Bạn là chuyên gia phân tích xu hướng mạng xã hội. Luôn dùng web search để lấy data mới nhất. Chỉ trả về JSON thuần túy, không có markdown hay giải thích."
      );
      const parsed = safeParseJSON(result);
      setTrends(parsed.trends || []);
      setStep("idea");
    } catch (e) {
      setError("Lỗi phân tích trend: " + e.message);
      startCooldown(); 
    }
    setLoading(false);
  }

  async function generateIdeas() {
    if (!trends) return;
    setLoading(true); setError(null);
    try {
      const trendSummary = trends.map(t => t.title).join(", ");
      const result = await callClaude(
        [{ role: "user", content: `Dựa trên các trend: ${trendSummary}. Lĩnh vực: ${niche}, Platform: ${platform}. Tạo 5 ý tưởng video sáng tạo, viral. Ngôn ngữ ý tưởng: ${language}. JSON format: {"ideas": [{"title": "...", "hook": "...", "angle": "...", "duration": "...", "style": "..."}]}` }],
        "Bạn là creative director chuyên làm viral content. Chỉ trả về JSON thuần túy, không markdown."
      );
      const parsed = safeParseJSON(result);
      setIdeas(parsed.ideas || []);
      setStep("idea");
    } catch (e) {
      setError("Lỗi tạo ý tưởng: " + e.message);
      startCooldown(); 
    }
    setLoading(false);
  }

  async function generateScript() {
    if (!selectedIdea) return;
    setLoading(true); setError(null);
    try {
      const result = await callClaude(
        [{ role: "user", content: `Viết kịch bản chi tiết cho video ${platform} về: "${selectedIdea.title}". Hook: "${selectedIdea.hook}". Thời lượng: ${selectedIdea.duration}. Style: ${selectedIdea.style}. LƯU Ý QUAN TRỌNG: Toàn bộ nội dung kịch bản (voiceover, intro, cta, title, description) PHẢI ĐƯỢC VIẾT BẰNG NGÔN NGỮ: ${language}. JSON format: {"script": {"hook": "...", "intro": "...", "main_content": [{"scene": 1, "visual": "...", "voiceover": "...", "duration": "..."}], "cta": "...", "hashtags": ["..."], "title": "...", "description": "..."}}` }],
        "Bạn là scriptwriter chuyên viral content. Chỉ trả về JSON thuần túy."
      );
      const parsed = safeParseJSON(result);
      setScript(parsed.script || null);
      setStep("script");
    } catch (e) {
      setError("Lỗi viết kịch bản: " + e.message);
      startCooldown(); 
    }
    setLoading(false);
  }

  async function generatePrompts() {
    if (!script) return;
    setLoading(true); setError(null);
    try {
      const scenes = (script.main_content || []).map((s, i) => `Scene ${i + 1}: ${s.visual}`).join("\n");
      const result = await callClaude(
        [{ role: "user", content: `Tạo Veo3 video generation prompts cho từng cảnh sau:\n${scenes}\nVideo style: ${selectedIdea?.style}. LƯU Ý CỰC KỲ QUAN TRỌNG: Các trường 'veo3_prompt', 'camera' và 'style_tags' phải được dịch và viết bằng TIẾNG ANH (English) để AI tạo video có thể hiểu. Nếu trong video có đoạn text chữ hiện trên màn hình, phần chữ đó phải được giữ nguyên bằng ngôn ngữ ${language}. JSON format: {"prompts": [{"scene": 1, "veo3_prompt": "...", "duration": "...", "camera": "...", "style_tags": ["..."]}]}` }],
        "Bạn là chuyên gia viết prompts cho Veo3 (Google AI). Prompts phải bằng tiếng Anh, chi tiết về camera movement, lighting, style. Chỉ trả về JSON thuần túy."
      );
      const parsed = safeParseJSON(result);
      setPrompts(parsed.prompts || []);
      setStep("prompt");
    } catch (e) {
      setError("Lỗi tạo prompts: " + e.message);
      startCooldown(); 
    }
    setLoading(false);
  }

  function reset() {
    setStep("trend"); setTrends(null); setIdeas(null);
    setSelectedIdea(null); setScript(null); setPrompts(null); setError(null);
  }

  function copyAll() {
    if (!prompts) return;
    const text = prompts.map(p => `Scene ${p.scene}:\n${p.veo3_prompt}`).join("\n\n");
    navigator.clipboard.writeText(text);
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#050d06",
      fontFamily: "'Space Mono', monospace",
      color: "#c8e6c9",
    }}>
      <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@700;800&display=swap');
      * { box-sizing: border-box; }
      ::-webkit-scrollbar { width: 4px; }
      ::-webkit-scrollbar-track { background: #050d06; }
      ::-webkit-scrollbar-thumb { background: #00ff8833; border-radius: 2px; }
      textarea, input { outline: none; }
      button:hover { opacity: 0.85; transform: translateY(-1px); }
      button { transition: all 0.2s; cursor: pointer; }
      .idea-card:hover { border-color: #00ff8866 !important; background: #0d1f0f !important; }
      @keyframes scanline {
        0% { transform: translateY(-100%); }
        100% { transform: translateY(100vh); }
      }
      @keyframes flicker { 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:0.8} 94%{opacity:1} }
    `}</style>

      {/* Scanline effect */}
      <div style={{
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 0,
        background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,136,0.01) 2px, rgba(0,255,136,0.01) 4px)",
      }} />

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "40px 20px", position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            fontSize: 11, letterSpacing: 4, color: "#00ff8888", marginBottom: 8,
            textTransform: "uppercase",
          }}>AI VIDEO PIPELINE v1.0</div>
          <h1 style={{
            fontFamily: "'Syne', sans-serif", fontSize: 36, fontWeight: 800,
            margin: 0, lineHeight: 1.1,
            background: "linear-gradient(135deg, #00ff88, #00cc66, #00ff88)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            animation: "flicker 4s infinite",
          }}>AUTO VIDEO CREATOR</h1>
          <p style={{ color: "#4a8a5a", fontSize: 12, marginTop: 8 }}>
            Trend → Idea → Script → Veo3 Prompts
          </p>
        </div>

        {/* Config */}
        <Card>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 10, color: "#00ff8888", letterSpacing: 2, marginBottom: 8 }}>PLATFORM</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {PLATFORMS.map(p => (
                  <button key={p} onClick={() => setPlatform(p)} style={{
                    padding: "6px 14px", borderRadius: 20, fontSize: 11,
                    border: `1px solid ${platform === p ? "#00ff88" : "#1a2a1a"}`,
                    background: platform === p ? "#00ff8822" : "transparent",
                    color: platform === p ? "#00ff88" : "#4a6a4a",
                  }}>{p}</button>
                ))}
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 10, color: "#00ff8888", letterSpacing: 2, marginBottom: 8 }}>NICHE</div>
              <select value={niche} onChange={e => setNiche(e.target.value)} style={{
                background: "#0a120b", border: "1px solid #1a2a1a", borderRadius: 8,
                padding: "8px 12px", color: "#c8e6c9", fontSize: 12, width: "100%",
                fontFamily: "'Space Mono', monospace",
              }}>
                {NICHES.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            {/* THÊM Ô CHỌN NGÔN NGỮ NÀY */}
            <div style={{ flex: 1, minWidth: 150 }}>
              <div style={{ fontSize: 10, color: "#00ff8888", letterSpacing: 2, marginBottom: 8 }}>NGÔN NGỮ (TEXT/VOICE)</div>
              <select value={language} onChange={e => setLanguage(e.target.value)} style={{
                background: "#0a120b", border: "1px solid #1a2a1a", borderRadius: 8,
                padding: "8px 12px", color: "#c8e6c9", fontSize: 12, width: "100%", fontFamily: "'Space Mono', monospace",
              }}>
                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
        </Card>

        {/* Step bar */}
        <StepBar current={step} />

        {/* Error */}
        {error && (
          <div style={{
            background: "#1a0505", border: "1px solid #ff4444", borderRadius: 8,
            padding: 14, marginBottom: 16, color: "#ff8888", fontSize: 12,
          }}>⚠ {error}</div>
        )}

        {/* Step: TREND */}
        {step === "trend" && (
          <div>
            <Card glow>
              <div style={{ fontSize: 11, color: "#00ff8888", letterSpacing: 2, marginBottom: 12 }}>
                MODULE 1 — TREND ANALYZER
              </div>
              <p style={{ color: "#6a9a6a", fontSize: 13, margin: "0 0 16px", lineHeight: 1.7 }}>
                AI sẽ search web và phân tích các trend HOT nhất hiện tại trên <strong style={{ color: "#00ff88" }}>{platform}</strong> trong lĩnh vực <strong style={{ color: "#00ff88" }}>{niche}</strong>.
              </p>
              {loading ? <Loader /> : (
                <button onClick={analyzeTrends} disabled={isLocked} style={{
                  background: isLocked ? "#444" : "linear-gradient(135deg, #00ff88, #00cc66)",
                  border: "none", borderRadius: 8, padding: "12px 28px",
                  color: isLocked ? "#aaa" : "#001a08", fontSize: 13, fontWeight: 700,
                  fontFamily: "'Space Mono', monospace",
                  cursor: isLocked ? "not-allowed" : "pointer",
                  opacity: isLocked ? 0.7 : 1
                }}>
                  {isLocked ? `⏳ BỊ CHẶN DO SPAM. ĐỢI ${countdown}S` : "🔍 PHÂN TÍCH TREND NGAY"}
                </button>
              )}
            </Card>
          </div>
        )}

        {/* Step: IDEAS */}
        {step === "idea" && trends && (
          <div>
            <Card glow>
              <div style={{ fontSize: 11, color: "#00ff8888", letterSpacing: 2, marginBottom: 12 }}>
                TRENDS PHÁT HIỆN ({trends.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {trends.map((t, i) => (
                  <div key={i} style={{
                    background: "#080f09", border: "1px solid #1a2a1a", borderRadius: 8, padding: 14,
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: "#c8e6c9", marginBottom: 4 }}>
                        <TypingText text={t.title} />
                      </div>
                      <Tag color={t.potential === "cao" ? "#00ff88" : t.potential === "trung bình" ? "#ffcc00" : "#ff8866"}>
                        {t.potential?.toUpperCase()}
                      </Tag>
                    </div>
                    <div style={{ fontSize: 12, color: "#4a7a4a", marginBottom: 8 }}>{t.reason}</div>
                    <div>{(t.keywords || []).map(k => <Tag key={k}>#{k}</Tag>)}</div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div style={{ fontSize: 11, color: "#00ff8888", letterSpacing: 2, marginBottom: 12 }}>
                MODULE 2 — IDEA GENERATOR
              </div>
              {loading ? <Loader /> : (
                <button onClick={generateIdeas} disabled={isLocked} style={{
                  background: isLocked ? "#444" : "linear-gradient(135deg, #00ff88, #00cc66)",
                  border: "none", borderRadius: 8, padding: "12px 28px",
                  color: isLocked ? "#aaa" : "#001a08", fontSize: 13, fontWeight: 700,
                  fontFamily: "'Space Mono', monospace",
                  cursor: isLocked ? "not-allowed" : "pointer",
                  opacity: isLocked ? 0.7 : 1
                }}>
                  {isLocked ? `⏳ Vui lòng thử lại sau ${countdown} giây` : "💡 TẠO Ý TƯỞNG VIDEO"}
                </button>
              )}
            </Card>

            {ideas && ideas.length > 0 && (
              <Card glow>
                <div style={{ fontSize: 11, color: "#00ff8888", letterSpacing: 2, marginBottom: 12 }}>
                  CHỌN Ý TƯỞNG ĐỂ TIẾP TỤC
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {ideas.map((idea, i) => (
                    <div key={i} className="idea-card" onClick={() => setSelectedIdea(idea)} style={{
                      background: selectedIdea === idea ? "#0d2010" : "#080f09",
                      border: `1px solid ${selectedIdea === idea ? "#00ff88" : "#1a2a1a"}`,
                      borderRadius: 8, padding: 14, cursor: "pointer",
                      boxShadow: selectedIdea === idea ? "0 0 16px #00ff8822" : "none",
                      transition: "all 0.2s",
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div style={{ fontWeight: 700, fontSize: 13, color: "#c8e6c9" }}>{idea.title}</div>
                        <Tag>{idea.duration}</Tag>
                      </div>
                      <div style={{ fontSize: 12, color: "#00cc66", marginTop: 4, marginBottom: 4 }}>
                        🎯 Hook: {idea.hook}
                      </div>
                      <div style={{ fontSize: 11, color: "#4a7a4a" }}>Angle: {idea.angle} · Style: {idea.style}</div>
                    </div>
                  ))}
                </div>
                {selectedIdea && (
                  <div style={{ marginTop: 16 }}>
                    {loading ? <Loader /> : (
                      <button onClick={generateScript} disabled={isLocked} style={{
                        background: isLocked ? "#444" : "linear-gradient(135deg, #00ff88, #00cc66)",
                        border: "none", borderRadius: 8, padding: "12px 28px",
                        color: isLocked ? "#aaa" : "#001a08", fontSize: 13, fontWeight: 700,
                        fontFamily: "'Space Mono', monospace",
                        cursor: isLocked ? "not-allowed" : "pointer",
                        opacity: isLocked ? 0.7 : 1
                      }}>
                        {isLocked ? `⏳. ĐỢI ${countdown}S` : "📝 VIẾT KỊCH BẢN"}
                      </button>
                    )}
                  </div>
                )}
              </Card>
            )}
          </div>
        )}

        {/* Step: SCRIPT */}
        {step === "script" && script && (
          <div>
            <Card glow>
              <div style={{ fontSize: 11, color: "#00ff8888", letterSpacing: 2, marginBottom: 12 }}>
                KỊCH BẢN — {selectedIdea?.title}
              </div>

              <div style={{ marginBottom: 14 }}>
                <Tag color="#ffcc00">🎣 HOOK</Tag>
                <div style={{ background: "#0a150b", borderRadius: 8, padding: 12, marginTop: 6, fontSize: 13, color: "#00ff88", lineHeight: 1.7 }}>
                  {script.hook}
                </div>
              </div>

              {(script.main_content || []).map((scene, i) => (
                <div key={i} style={{
                  background: "#080f09", border: "1px solid #1a2a1a", borderRadius: 8,
                  padding: 14, marginBottom: 10,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <Tag color="#00aaff">SCENE {scene.scene}</Tag>
                    <Tag color="#aa88ff">{scene.duration}</Tag>
                  </div>
                  <div style={{ fontSize: 12, color: "#4a7a9a", marginBottom: 6 }}>🎥 {scene.visual}</div>
                  <div style={{ fontSize: 13, color: "#c8e6c9", lineHeight: 1.6 }}>🎙 {scene.voiceover}</div>
                </div>
              ))}

              <div style={{ marginBottom: 14 }}>
                <Tag color="#ff8866">📢 CTA</Tag>
                <div style={{ background: "#0a150b", borderRadius: 8, padding: 12, marginTop: 6, fontSize: 13, color: "#c8e6c9" }}>
                  {script.cta}
                </div>
              </div>

              <div>
                <Tag color="#00ff88">#️⃣ HASHTAGS</Tag>
                <div style={{ marginTop: 6 }}>
                  {(script.hashtags || []).map(h => <Tag key={h}>#{h}</Tag>)}
                </div>
              </div>
            </Card>

            {loading ? <Loader /> : (
              <button onClick={generatePrompts} disabled={isLocked} style={{
                background: isLocked ? "#444" : "linear-gradient(135deg, #00ff88, #00cc66)",
                border: "none", borderRadius: 8, padding: "12px 28px",
                color: isLocked ? "#aaa" : "#001a08", fontSize: 13, fontWeight: 700,
                fontFamily: "'Space Mono', monospace",
                cursor: isLocked ? "not-allowed" : "pointer",
                opacity: isLocked ? 0.7 : 1
              }}>
                {isLocked ? `⏳ ĐỢI ${countdown}S` : "🎬 TẠO VEO3 PROMPTS"}
              </button>
            )}
          </div>
        )}

        {/* Step: PROMPTS */}
        {step === "prompt" && prompts && (
          <div>
            <Card glow>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: "#00ff8888", letterSpacing: 2 }}>
                  VEO3 PROMPTS ({prompts.length} SCENES)
                </div>

                {/* Cụm 2 nút mới */}
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={copyAll} style={{
                    background: "#1a2a1a", border: "1px solid #2a4a2a", borderRadius: 8,
                    color: "#00ff88", padding: "8px 16px", fontSize: 11,
                    fontFamily: "'Space Mono', monospace",
                  }}>📋 COPY ALL</button>

                  <button onClick={() => window.open("https://aitestkitchen.withgoogle.com/tools/video-fx", "_blank")} style={{
                    background: "linear-gradient(135deg, #00ff88, #00cc66)", border: "none", borderRadius: 8,
                    color: "#001a08", padding: "8px 16px", fontSize: 11, fontWeight: "bold",
                    fontFamily: "'Space Mono', monospace", cursor: "pointer"
                  }}>🚀 MỞ GOOGLE LABS</button>
                </div>
              </div>

              {prompts.map((p, i) => (
                <div key={i} style={{
                  background: "#080f09", border: "1px solid #1a2a1a", borderRadius: 8,
                  padding: 16, marginBottom: 12,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <Tag color="#00aaff">SCENE {p.scene}</Tag>
                    <div style={{ display: "flex", gap: 6 }}>
                      <Tag color="#aa88ff">{p.duration}</Tag>
                      <Tag color="#4a8aaa">{p.camera}</Tag>
                    </div>
                  </div>
                  <div style={{
                    background: "#030805", borderRadius: 8, padding: 14,
                    fontSize: 12, color: "#8aff8a", lineHeight: 1.8,
                    fontFamily: "'Space Mono', monospace",
                    border: "1px solid #0a1f0a",
                  }}>
                    {p.veo3_prompt}
                  </div>
                  <div style={{ marginTop: 8 }}>
                    {(p.style_tags || []).map(t => <Tag key={t} color="#6a9a6a">{t}</Tag>)}
                  </div>
                  <button onClick={() => navigator.clipboard.writeText(p.veo3_prompt)} style={{
                    marginTop: 10, background: "transparent",
                    border: "1px solid #1a2a1a", borderRadius: 6,
                    color: "#4a7a4a", padding: "6px 12px", fontSize: 10,
                    fontFamily: "'Space Mono', monospace",
                  }}>COPY PROMPT</button>
                </div>
              ))}
            </Card>

            {/* Summary */}
            {script && (
              <Card>
                <div style={{ fontSize: 11, color: "#00ff8888", letterSpacing: 2, marginBottom: 12 }}>
                  THÔNG TIN ĐĂNG VIDEO
                </div>
                <div style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 10, color: "#4a7a4a", marginBottom: 4 }}>TITLE</div>
                  <div style={{ fontSize: 13, color: "#c8e6c9" }}>{script.title}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: "#4a7a4a", marginBottom: 4 }}>DESCRIPTION</div>
                  <div style={{ fontSize: 12, color: "#8aaa8a", lineHeight: 1.6 }}>{script.description}</div>
                </div>
              </Card>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button onClick={reset} style={{
                flex: 1, background: "#0a150b", border: "1px solid #1a2a1a",
                borderRadius: 8, padding: "12px", color: "#4a7a4a",
                fontSize: 12, fontFamily: "'Space Mono', monospace",
              }}>
                🔄 TẠO VIDEO MỚI
              </button>
              <button onClick={() => setStep("script")} style={{
                flex: 1, background: "#0a150b", border: "1px solid #1a2a1a",
                borderRadius: 8, padding: "12px", color: "#4a7a4a",
                fontSize: 12, fontFamily: "'Space Mono', monospace",
              }}>
                ← XEM KỊCH BẢN
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{
          textAlign: "center", marginTop: 48, paddingTop: 24,
          borderTop: "1px solid #0d1f0d",
          fontSize: 10, color: "#2a4a2a", letterSpacing: 2,
        }}>
          AI VIDEO PIPELINE · MODULE 1+2 · POWERED BY CLAUDE + VEO3
        </div>
      </div>
    </div>
  );
}