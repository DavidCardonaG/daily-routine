import { useState, useEffect, useRef, useCallback } from "react";

const ROUTINE = [
  { id:1,  time:"6:00 AM",  period:"morning", icon:"☀️",  activity:"Wake up",        sentence:"I wake up at 6:00 in the morning.",     question:"What do you do at 6:00 AM?",       answer:"Wake up",       color:"#FF9F43", bg:"#FFF3E0" },
  { id:2,  time:"6:15 AM",  period:"morning", icon:"🪥",  activity:"Brush my teeth", sentence:"I brush my teeth at 6:15 AM.",          question:"What do you do after waking up?",  answer:"Brush my teeth",color:"#20BF6B", bg:"#E8F5E9" },
  { id:3,  time:"6:30 AM",  period:"morning", icon:"🚿",  activity:"Take a shower",  sentence:"I take a shower at 6:30 in the morning.",question:"How do you clean up in the morning?",answer:"Take a shower",color:"#45AAF2", bg:"#E3F2FD" },
  { id:4,  time:"6:50 AM",  period:"morning", icon:"👕",  activity:"Get dressed",    sentence:"I get dressed before breakfast.",       question:"What do you do before breakfast?", answer:"Get dressed",   color:"#A55EEA", bg:"#F3E5F5" },
  { id:5,  time:"7:10 AM",  period:"morning", icon:"🥣",  activity:"Eat breakfast",  sentence:"I eat breakfast at 7:10 AM.",           question:"What do you eat in the morning?",  answer:"Breakfast",     color:"#F9CA24", bg:"#FFFDE7" },
  { id:6,  time:"7:30 AM",  period:"morning", icon:"☕",  activity:"Drink coffee",   sentence:"I drink coffee after breakfast.",       question:"What do you drink in the morning?",answer:"Coffee",        color:"#C0392B", bg:"#FFEBEE" },
  { id:7,  time:"8:00 AM",  period:"morning", icon:"🚌",  activity:"Go to school",   sentence:"I go to school at 8:00 AM.",            question:"Where do you go at 8:00 AM?",      answer:"School",        color:"#2BCB96", bg:"#E0F7FA" },
  { id:8,  time:"10:30 AM", period:"morning", icon:"📚",  activity:"Study English",  sentence:"I study English at 10:30 AM.",          question:"What subject do you study?",       answer:"English",       color:"#FC5C65", bg:"#FCE4EC" },
  { id:9,  time:"12:30 PM", period:"afternoon",icon:"🥗", activity:"Have lunch",     sentence:"I have lunch at 12:30 PM.",             question:"What do you do at noon?",          answer:"Have lunch",    color:"#1DD1A1", bg:"#E8F5E9" },
  { id:10, time:"1:00 PM",  period:"afternoon",icon:"😴", activity:"Take a nap",     sentence:"I take a nap after lunch.",             question:"What do you do after lunch?",      answer:"Take a nap",    color:"#778CA3", bg:"#ECEFF1" },
  { id:11, time:"3:30 PM",  period:"afternoon",icon:"⚽", activity:"Play outside",   sentence:"I play outside at 3:30 PM.",            question:"What do you do in the afternoon?", answer:"Play outside",  color:"#FD9644", bg:"#FFF3E0" },
  { id:12, time:"5:00 PM",  period:"afternoon",icon:"📝", activity:"Do homework",    sentence:"I do my homework at 5:00 PM.",          question:"When do you do your homework?",    answer:"5:00 PM",       color:"#6C5CE7", bg:"#EDE7F6" },
  { id:13, time:"7:00 PM",  period:"evening", icon:"🍽️",  activity:"Eat dinner",     sentence:"I eat dinner with my family at 7 PM.", question:"What do you do at 7:00 PM?",       answer:"Eat dinner",    color:"#FD79A8", bg:"#FCE4EC" },
  { id:14, time:"8:00 PM",  period:"evening", icon:"📺",  activity:"Watch TV",       sentence:"I watch TV after dinner.",             question:"What do you do after dinner?",     answer:"Watch TV",      color:"#0984E3", bg:"#E3F2FD" },
  { id:15, time:"9:00 PM",  period:"evening", icon:"🛁",  activity:"Take a bath",    sentence:"I take a bath at 9:00 PM.",            question:"What do you do before bed?",       answer:"Take a bath",   color:"#00CEC9", bg:"#E0F7FA" },
  { id:16, time:"10:00 PM", period:"evening", icon:"😴",  activity:"Go to bed",      sentence:"I go to bed at 10:00 PM.",             question:"When do you go to bed?",           answer:"10:00 PM",      color:"#2D3436", bg:"#ECEFF1" },
];

const PERIODS = {
  morning:   { label:"Morning",   icon:"🌅", color:"#FF9F43" },
  afternoon: { label:"Afternoon", icon:"⛅", color:"#45AAF2" },
  evening:   { label:"Evening",   icon:"🌙", color:"#6C5CE7" },
};

// ─── UTILS ─────────────────────────────────────────────────────────────────────
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const pick = (arr, n) => shuffle(arr).slice(0, n);
const speak = (text) => {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = 0.80; u.pitch = 1.05;
  window.speechSynthesis.speak(u);
};

function ProgressBar({ value, max, color = "#FF9F43" }) {
  return (
    <div style={{ background: "#E8ECF0", borderRadius: 99, height: 8, overflow: "hidden" }}>
      <div style={{
        height: "100%", borderRadius: 99,
        background: color,
        width: `${Math.min(100, (value / max) * 100)}%`,
        transition: "width 0.4s ease",
      }} />
    </div>
  );
}

function ScoreBadge({ score, label = "Score" }) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      background: "#FFF9E6", border: "1.5px solid #F9CA24",
      borderRadius: 99, padding: "5px 14px",
      fontWeight: 800, fontSize: "0.88rem", color: "#E17055",
    }}>
      ⭐ {label}: {score}
    </div>
  );
}

function SpeakBtn({ text, color = "#45AAF2" }) {
  return (
    <button onClick={() => speak(text)} style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "7px 14px", borderRadius: 99,
      background: `${color}18`, border: `1.5px solid ${color}66`,
      color, fontWeight: 700, fontSize: "0.8rem",
      cursor: "pointer", fontFamily: "inherit",
    }}>🔊 Listen</button>
  );
}

function NextBtn({ onClick, label = "Next →", color = "#FF9F43" }) {
  return (
    <button onClick={onClick} style={{
      padding: "13px 32px", background: color, border: "none",
      borderRadius: 14, color: "white", fontWeight: 900,
      fontSize: "1rem", cursor: "pointer", fontFamily: "inherit",
      boxShadow: `0 4px 16px ${color}55`,
    }}>{label}</button>
  );
}

function Flashcards() {
  const [filter, setFilter] = useState("all");
  const [flipped, setFlipped] = useState({});
  const [known, setKnown] = useState(new Set());

  const list = filter === "all" ? ROUTINE : ROUTINE.filter(r => r.period === filter);

  return (
    <div style={gS.wrap}>
      <div style={gS.header}>
        <h2 style={gS.gameTitle}>📖 Flashcards</h2>
        <p style={gS.gameSub}>Tap a card to flip it and see the full sentence. Mark it as "Got it!" when you know it.</p>
      </div>

      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:20 }}>
        {[["all","🕐 All Day"],["morning","🌅 Morning"],["afternoon","⛅ Afternoon"],["evening","🌙 Evening"]].map(([k,l])=>(
          <button key={k} onClick={()=>setFilter(k)} style={{
            padding:"7px 16px", borderRadius:99, fontFamily:"inherit", fontWeight:700,
            fontSize:"0.82rem", cursor:"pointer",
            background: filter===k ? "#FF9F43" : "white",
            border: `1.5px solid ${filter===k ? "#FF9F43" : "#E0E0E0"}`,
            color: filter===k ? "white" : "#555",
          }}>{l}</button>
        ))}
        <div style={{ marginLeft:"auto", fontSize:"0.82rem", color:"#888", alignSelf:"center" }}>
          ✅ {known.size} / {list.length} known
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:14 }}>
        {list.map(r => {
          const isFlipped = flipped[r.id];
          const isKnown = known.has(r.id);
          return (
            <div key={r.id} onClick={()=>setFlipped(p=>({...p,[r.id]:!p[r.id]}))}
              style={{
                background: isKnown ? "#F0FFF4" : isFlipped ? r.bg : "white",
                border: `2px solid ${isKnown ? "#2BCB96" : isFlipped ? r.color : "#E8ECF0"}`,
                borderRadius:18, padding:"20px 18px", cursor:"pointer",
                transition:"all 0.25s", minHeight:140,
                boxShadow: isFlipped ? `0 6px 24px ${r.color}22` : "0 2px 8px rgba(0,0,0,0.06)",
                position:"relative",
              }}>
              <div style={{ fontSize:"0.7rem", fontWeight:800, color:isFlipped?r.color:"#AAB2BD",
                letterSpacing:"0.1em", textTransform:"uppercase" }}>{r.time}</div>
              <div style={{ fontSize:"2.4rem", margin:"6px 0 4px" }}>{r.icon}</div>
              <div style={{ fontWeight:800, fontSize:"1rem", color:isKnown?"#2BCB96":isFlipped?r.color:"#2D3436" }}>
                {r.activity}
              </div>

              {isFlipped && (
                <div style={{ marginTop:12 }}>
                  <div style={{
                    background:"white", borderRadius:10, padding:"10px 12px",
                    fontSize:"0.88rem", color:"#2D3436", lineHeight:1.5, fontStyle:"italic",
                    border:`1px solid ${r.color}44`,
                  }}>"{r.sentence}"</div>
                  <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>
                    <SpeakBtn text={r.sentence} color={r.color} />
                    <button onClick={e=>{e.stopPropagation();setKnown(p=>{const s=new Set(p);s.has(r.id)?s.delete(r.id):s.add(r.id);return s;})}}
                      style={{
                        padding:"7px 14px", borderRadius:99, fontFamily:"inherit", fontWeight:700,
                        fontSize:"0.8rem", cursor:"pointer",
                        background:isKnown?"#2BCB96":"white",
                        border:`1.5px solid ${isKnown?"#2BCB96":"#E0E0E0"}`,
                        color:isKnown?"white":"#555",
                      }}>{isKnown?"✅ Known":"Mark known"}</button>
                  </div>
                </div>
              )}
              {!isFlipped && (
                <div style={{ position:"absolute", bottom:12, right:14, fontSize:"0.72rem", color:"#CCC" }}>
                  tap to flip
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function buildMCQ(ri) {
  const r = ROUTINE[ri];
  const wrongs = pick(ROUTINE.filter((_,i)=>i!==ri),3).map(x=>x.activity);
  return { ...r, options: shuffle([r.activity, ...wrongs]) };
}

function MultiChoice() {
  const order = useRef(shuffle(ROUTINE.map((_,i)=>i)));
  const [qi, setQi] = useState(0);
  const [q, setQ] = useState(()=>buildMCQ(order.current[0]));
  const [ans, setAns] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const total = ROUTINE.length;

  const choose = (opt) => {
    if (ans) return;
    setAns(opt);
    if (opt === q.activity) { setScore(s=>s+1); speak(q.sentence); }
  };

  const next = () => {
    const ni = qi+1;
    if (ni >= total) { setDone(true); return; }
    setQi(ni); setQ(buildMCQ(order.current[ni])); setAns(null);
  };

  const reset = () => {
    order.current = shuffle(ROUTINE.map((_,i)=>i));
    setQi(0); setQ(buildMCQ(order.current[0])); setAns(null); setScore(0); setDone(false);
  };

  if (done) return (
    <div style={gS.wrap}>
      <div style={{ ...gS.card, textAlign:"center", padding:48 }}>
        <div style={{fontSize:"4rem"}}>{score>=14?"🏆":score>=10?"🎉":"💪"}</div>
        <div style={{fontWeight:900,fontSize:"2rem",color:"#FF9F43",marginTop:10}}>
          {score>=14?"Perfect!":score>=10?"Well done!":"Keep practicing!"}
        </div>
        <div style={{color:"#888",margin:"8px 0 24px",fontSize:"1rem"}}>
          You got <strong>{score}</strong> out of <strong>{total}</strong> correct
        </div>
        <NextBtn onClick={reset} label="Play Again 🔄" />
      </div>
    </div>
  );

  return (
    <div style={gS.wrap}>
      <div style={gS.header}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <h2 style={gS.gameTitle}>🧠 What's happening?</h2>
          <ScoreBadge score={score} />
        </div>
        <ProgressBar value={qi+1} max={total} color="#FC5C65" />
        <div style={{color:"#888",fontSize:"0.8rem",marginTop:4}}>{qi+1} of {total}</div>
      </div>

      <div style={gS.card}>
        <div style={{textAlign:"center",fontSize:"4rem",marginBottom:8}}>{q.icon}</div>
        <p style={{textAlign:"center",fontWeight:900,fontSize:"1.1rem",color:"#2D3436",marginBottom:4}}>
          {q.time}
        </p>
        <p style={{textAlign:"center",color:"#888",fontSize:"0.9rem",marginBottom:24,fontStyle:"italic"}}>
          "{q.sentence.replace(q.activity.toLowerCase(),"___").replace(q.activity,"___")}"
        </p>
        <p style={{textAlign:"center",fontWeight:700,color:"#555",marginBottom:16}}>
          Which activity is this?
        </p>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {q.options.map(opt=>{
            let bg="white", border="#E8ECF0", col="#2D3436";
            if (ans) {
              if (opt===q.activity) { bg="#F0FFF4"; border="#2BCB96"; col="#2BCB96"; }
              else if (opt===ans)   { bg="#FFF0F0"; border="#FC5C65"; col="#FC5C65"; }
            }
            return (
              <button key={opt} onClick={()=>choose(opt)} style={{
                padding:"14px 10px", background:bg, border:`2px solid ${border}`,
                borderRadius:14, color:col, fontWeight:800, fontSize:"0.88rem",
                cursor:ans?"default":"pointer", fontFamily:"inherit",
                transition:"all 0.18s", lineHeight:1.3,
              }}>{opt}</button>
            );
          })}
        </div>

        {ans && (
          <div style={{marginTop:18}}>
            <p style={{fontWeight:800,color:ans===q.activity?"#2BCB96":"#FC5C65",marginBottom:6}}>
              {ans===q.activity?"✅ Correct!":"❌ The answer is: "+q.activity}
            </p>
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              <SpeakBtn text={q.sentence} color={q.color} />
              <NextBtn onClick={next} label={qi+1<total?"Next →":"See Results"} color={q.color} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SortDay() {
  const ROUND_SIZE = 6;
  const [items, setItems] = useState(()=>{
    const sel = pick(ROUTINE, ROUND_SIZE);
    const sorted = [...sel].sort((a,b)=>a.id-b.id);
    return { shuffled: shuffle(sel), correct: sorted };
  });
  const [order, setOrder] = useState(()=>items.shuffled.map(r=>r.id));
  const [checked, setChecked] = useState(false);
  const [dragging, setDragging] = useState(null);
  const [score, setScore] = useState(0);
  const [rounds, setRounds] = useState(0);

  const newRound = () => {
    const sel = pick(ROUTINE, ROUND_SIZE);
    const sorted = [...sel].sort((a,b)=>a.id-b.id);
    setItems({ shuffled: shuffle(sel), correct: sorted });
    setOrder(shuffle(sel).map(r=>r.id));
    setChecked(false); setDragging(null);
    setRounds(r=>r+1);
  };

  const moveUp = (idx) => {
    if (idx===0) return;
    const o=[...order]; [o[idx-1],o[idx]]=[o[idx],o[idx-1]]; setOrder(o);
  };
  const moveDown = (idx) => {
    if (idx===order.length-1) return;
    const o=[...order]; [o[idx],o[idx+1]]=[o[idx+1],o[idx]]; setOrder(o);
  };

  const check = () => {
    setChecked(true);
    const correct = order.join(",") === items.correct.map(r=>r.id).join(",");
    if (correct) setScore(s=>s+1);
  };

  const correctIds = items.correct.map(r=>r.id);
  const allCorrect = checked && order.join(",")===correctIds.join(",");

  return (
    <div style={gS.wrap}>
      <div style={gS.header}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
          <h2 style={gS.gameTitle}>⏰ Sort the Day</h2>
          <ScoreBadge score={score} label="Rounds won" />
        </div>
        <p style={gS.gameSub}>Put these activities in the correct time order. Use the arrows to move them.</p>
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:20}}>
        {order.map((id,idx)=>{
          const r = ROUTINE.find(x=>x.id===id);
          let bg="white", border="#E8ECF0";
          if (checked) {
            if (correctIds[idx]===id) { bg="#F0FFF4"; border="#2BCB96"; }
            else                      { bg="#FFF0F0"; border="#FC5C65"; }
          }
          return (
            <div key={id} style={{
              display:"flex",alignItems:"center",gap:12,
              background:bg, border:`2px solid ${border}`,
              borderRadius:14, padding:"12px 16px",
              transition:"all 0.2s",
            }}>
              <span style={{fontSize:"1.6rem"}}>{r.icon}</span>
              <span style={{fontWeight:800,fontSize:"0.95rem",flex:1,color:"#2D3436"}}>{r.activity}</span>
              {checked && correctIds[idx]===id && <span style={{color:"#2BCB96",fontWeight:900}}>✓</span>}
              {checked && correctIds[idx]!==id && (
                <span style={{fontSize:"0.75rem",color:"#FC5C65",fontWeight:700}}>
                  #{items.correct.findIndex(x=>x.id===id)+1}
                </span>
              )}
              {!checked && (
                <div style={{display:"flex",flexDirection:"column",gap:3}}>
                  <button onClick={()=>moveUp(idx)} style={arrowBtn} disabled={idx===0}>▲</button>
                  <button onClick={()=>moveDown(idx)} style={arrowBtn} disabled={idx===order.length-1}>▼</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!checked ? (
        <button onClick={check} style={{
          padding:"13px 32px",background:"#6C5CE7",border:"none",borderRadius:14,
          color:"white",fontWeight:900,fontSize:"1rem",cursor:"pointer",fontFamily:"inherit",
          boxShadow:"0 4px 16px #6C5CE755",
        }}>Check Order ✓</button>
      ) : (
        <div>
          <p style={{fontWeight:800,fontSize:"1rem",color:allCorrect?"#2BCB96":"#FC5C65",marginBottom:14}}>
            {allCorrect?"🎉 Perfect order!":"📋 Here's the correct order:"}
          </p>
          {!allCorrect && (
            <div style={{marginBottom:14,display:"flex",flexDirection:"column",gap:6}}>
              {items.correct.map((r,i)=>(
                <div key={r.id} style={{
                  display:"flex",alignItems:"center",gap:10,
                  background:"#F8F9FA",borderRadius:10,padding:"8px 14px",
                  fontSize:"0.88rem",
                }}>
                  <span style={{fontWeight:900,color:"#6C5CE7",width:22}}>{i+1}.</span>
                  <span>{r.icon}</span>
                  <span style={{fontWeight:700}}>{r.activity}</span>
                  <span style={{color:"#888",marginLeft:"auto"}}>{r.time}</span>
                </div>
              ))}
            </div>
          )}
          <NextBtn onClick={newRound} label="New Round →" color="#6C5CE7" />
        </div>
      )}
    </div>
  );
}

const arrowBtn = {
  width:24, height:22, background:"#F0F2F5", border:"1px solid #E0E0E0",
  borderRadius:6, cursor:"pointer", fontSize:"0.7rem", padding:0,
  display:"flex", alignItems:"center", justifyContent:"center",
};

function WordScramble() {
  const [ri, setRi] = useState(()=>Math.floor(Math.random()*ROUTINE.length));
  const r = ROUTINE[ri];
  const [bank, setBank] = useState(()=>shuffle(r.sentence.replace(/\./g,"").split(" ")));
  const [chosen, setChosen] = useState([]);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const newRound = useCallback((idx)=>{
    const rr = ROUTINE[idx%ROUTINE.length];
    setBank(shuffle(rr.sentence.replace(/\./g,"").split(" ")));
    setChosen([]); setResult(null);
  },[]);

  const addWord=(w,i)=>{
    if (result!==null) return;
    setChosen(c=>[...c,w]);
    setBank(b=>b.filter((_,ii)=>ii!==i));
  };
  const removeWord=(w,i)=>{
    if (result!==null) return;
    setChosen(c=>c.filter((_,ii)=>ii!==i));
    setBank(b=>[...b,w]);
  };

  const check=()=>{
    const attempt = chosen.join(" ")+".";
    const ok = attempt===r.sentence;
    setResult(ok);
    if (ok) { setScore(s=>s+1); setStreak(s=>s+1); speak(r.sentence); }
    else setStreak(0);
  };

  const next=()=>{
    const ni=(ri+1)%ROUTINE.length;
    setRi(ni); newRound(ni);
  };

  const reset=()=>{ setBank(shuffle(r.sentence.replace(/\./g,"").split(" "))); setChosen([]); setResult(null); };

  return (
    <div style={gS.wrap}>
      <div style={gS.header}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
          <h2 style={gS.gameTitle}>🔤 Build the Sentence</h2>
          <div style={{display:"flex",gap:8}}>
            <ScoreBadge score={score} />
            {streak>=2&&<div style={{...gS.badge,background:"#FFF9E6",border:"1.5px solid #F9CA24",color:"#E17055"}}>🔥 {streak}</div>}
          </div>
        </div>
        <p style={gS.gameSub}>Tap words to build the sentence. Tap them again to remove.</p>
      </div>

      <div style={gS.card}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
          <span style={{fontSize:"2.8rem"}}>{r.icon}</span>
          <div>
            <div style={{fontWeight:900,fontSize:"1.1rem"}}>{r.activity}</div>
            <div style={{color:"#888",fontSize:"0.82rem"}}>{r.time}</div>
          </div>
        </div>

        <div style={{
          minHeight:52, background:"#F8F9FA", border:`2px dashed ${result===true?"#2BCB96":result===false?"#FC5C65":"#D0D6DE"}`,
          borderRadius:12, padding:"10px 14px", display:"flex", flexWrap:"wrap", gap:8,
          alignItems:"center", marginBottom:16, transition:"border 0.2s",
        }}>
          {chosen.length===0 && <span style={{color:"#CCC",fontSize:"0.85rem"}}>Tap words below to build the sentence...</span>}
          {chosen.map((w,i)=>(
            <button key={i} onClick={()=>removeWord(w,i)} style={{
              padding:"7px 14px", borderRadius:8, fontFamily:"inherit", fontWeight:800,
              fontSize:"0.9rem", cursor:result!==null?"default":"pointer",
              background:result===true?"#F0FFF4":result===false?"#FFF0F0":"#E3F2FD",
              border:`1.5px solid ${result===true?"#2BCB96":result===false?"#FC5C65":"#45AAF2"}`,
              color:result===true?"#2BCB96":result===false?"#FC5C65":"#1A73E8",
            }}>{w}</button>
          ))}
        </div>

        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:20}}>
          {bank.map((w,i)=>(
            <button key={i} onClick={()=>addWord(w,i)} style={{
              padding:"8px 16px", background:"white", border:"1.5px solid #E0E0E0",
              borderRadius:8, color:"#2D3436", fontWeight:700, fontSize:"0.9rem",
              cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s",
              boxShadow:"0 2px 6px rgba(0,0,0,0.06)",
            }}>{w}</button>
          ))}
        </div>

        {result===null ? (
          <div style={{display:"flex",gap:10}}>
            <NextBtn onClick={check} label="Check ✓" color={r.color} />
            <button onClick={reset} style={{
              padding:"13px 20px",background:"#F0F2F5",border:"1.5px solid #E0E0E0",
              borderRadius:14,color:"#555",fontWeight:700,cursor:"pointer",fontFamily:"inherit",
            }}>Reset</button>
          </div>
        ) : (
          <div>
            <p style={{fontWeight:800,color:result?"#2BCB96":"#FC5C65",marginBottom:6}}>
              {result?"✅ Excellent!":
                <>❌ Correct sentence: <br/><span style={{fontStyle:"italic"}}>"{r.sentence}"</span></>
              }
            </p>
            <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:10}}>
              <NextBtn onClick={next} label="Next →" color={r.color} />
              <SpeakBtn text={r.sentence} color={r.color} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MatchTime() {
  const N=8;
  function newRound() {
    const sel=pick(ROUTINE,N);
    return {
      left:shuffle(sel.map(r=>({id:r.id,label:`${r.icon} ${r.activity}`}))),
      right:shuffle(sel.map(r=>({id:r.id,label:r.time}))),
      sel,
    };
  }
  const [round,setRound]=useState(newRound);
  const [selL,setSelL]=useState(null);
  const [selR,setSelR]=useState(null);
  const [matched,setMatched]=useState([]);
  const [wrong,setWrong]=useState(null);
  const [time,setTime]=useState(90);
  const [started,setStarted]=useState(false);
  const [done,setDone]=useState(false);
  const [bonus,setBonus]=useState(0);

  useEffect(()=>{
    if (!started||done) return;
    if (time<=0){setDone(true);return;}
    const t=setTimeout(()=>setTime(s=>s-1),1000);
    return ()=>clearTimeout(t);
  },[started,time,done]);

  useEffect(()=>{
    if (matched.length===N){setDone(true);setBonus(time);}
  },[matched]);

  const tap=(side,id)=>{
    if (!started) setStarted(true);
    if (matched.includes(id)) return;
    if (side==="L") {
      setSelL(selL===id?null:id);
      if (selR!==null) {
        if (selR===id){setMatched(m=>[...m,id]);setSelL(null);setSelR(null);speak(ROUTINE.find(r=>r.id===id).activity);}
        else{setWrong({L:id,R:selR});setTimeout(()=>{setWrong(null);setSelL(null);setSelR(null);},700);}
      }
    } else {
      setSelR(selR===id?null:id);
      if (selL!==null) {
        if (selL===id){setMatched(m=>[...m,id]);setSelL(null);setSelR(null);speak(ROUTINE.find(r=>r.id===id).activity);}
        else{setWrong({L:selL,R:id});setTimeout(()=>{setWrong(null);setSelL(null);setSelR(null);},700);}
      }
    }
  };

  const reset=()=>{setRound(newRound());setSelL(null);setSelR(null);setMatched([]);setWrong(null);setTime(90);setStarted(false);setDone(false);setBonus(0);};

  const tc=time>50?"#2BCB96":time>20?"#F9CA24":"#FC5C65";

  if (done) return (
    <div style={gS.wrap}>
      <div style={{...gS.card,textAlign:"center",padding:48}}>
        <div style={{fontSize:"4rem"}}>{matched.length===N?"🏆":"⏰"}</div>
        <div style={{fontWeight:900,fontSize:"2rem",color:"#45AAF2",marginTop:12}}>
          {matched.length===N?"All matched!":"Time's up!"}
        </div>
        <div style={{color:"#888",margin:"8px 0 6px"}}>
          Matched: <strong>{matched.length}</strong> / {N}
        </div>
        {bonus>0&&<div style={{color:"#F9CA24",fontWeight:800,marginBottom:6}}>⚡ +{bonus}s bonus!</div>}
        <div style={{marginTop:20}}><NextBtn onClick={reset} label="Play Again 🔄" color="#45AAF2" /></div>
      </div>
    </div>
  );

  const cardStyle=(side,id)=>{
    const isMat=matched.includes(id);
    const isSel=(side==="L"?selL:selR)===id;
    const isWrong=wrong&&(side==="L"?wrong.L===id:wrong.R===id);
    return {
      padding:"11px 10px", borderRadius:12, textAlign:"center",
      cursor:isMat?"default":"pointer", transition:"all 0.18s",
      fontWeight:700, fontSize:"0.82rem", lineHeight:1.3,
      minHeight:52, display:"flex", alignItems:"center", justifyContent:"center",
      background:isMat?"#F0FFF4":isWrong?"#FFF0F0":isSel?"#E8F4FF":"white",
      border:`2px solid ${isMat?"#2BCB96":isWrong?"#FC5C65":isSel?"#45AAF2":"#E8ECF0"}`,
      color:isMat?"#2BCB96":isWrong?"#FC5C65":isSel?"#45AAF2":"#2D3436",
      opacity:isMat?0.6:1,
    };
  };

  return (
    <div style={gS.wrap}>
      <div style={gS.header}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
          <h2 style={gS.gameTitle}>🕐 Match the Time</h2>
          <div style={{
            padding:"7px 18px",background:`${tc}18`,border:`1.5px solid ${tc}55`,
            borderRadius:99,color:tc,fontWeight:900,fontSize:"1.05rem",
          }}>{time}s</div>
        </div>
        <ProgressBar value={matched.length} max={N} color="#45AAF2" />
        <p style={{...gS.gameSub,marginTop:6}}>{matched.length}/{N} matched · Connect activity to its time.</p>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {round.left.map(item=>(
            <div key={item.id} style={cardStyle("L",item.id)} onClick={()=>tap("L",item.id)}>{item.label}</div>
          ))}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {round.right.map(item=>(
            <div key={item.id} style={cardStyle("R",item.id)} onClick={()=>tap("R",item.id)}>{item.label}</div>
          ))}
        </div>
      </div>

      {!started&&(
        <div style={{textAlign:"center",marginTop:16,color:"#888",fontSize:"0.85rem",
          padding:"10px",background:"#F8F9FA",borderRadius:10,border:"1px solid #E8ECF0"}}>
          ⏱ Tap any card to start the timer!
        </div>
      )}
    </div>
  );
}

function PictureStory() {
  const STORY_SIZE = 5;
  function makeStory() {
    const start = Math.floor(Math.random()*(ROUTINE.length-STORY_SIZE));
    const seq = ROUTINE.slice(start, start+STORY_SIZE);
    const blankIdx = Math.floor(Math.random()*STORY_SIZE);
    const opts = shuffle([seq[blankIdx].activity, ...pick(ROUTINE.filter(r=>!seq.includes(r)),3).map(r=>r.activity)]);
    return { seq, blankIdx, opts, blank: seq[blankIdx] };
  }

  const [story,setStory]=useState(makeStory);
  const [picked,setPicked]=useState(null);
  const [score,setScore]=useState(0);
  const [round,setRound]=useState(1);

  const choose=(opt)=>{
    if (picked) return;
    setPicked(opt);
    if (opt===story.blank.activity){setScore(s=>s+1);speak(story.blank.sentence);}
  };

  const next=()=>{setStory(makeStory());setPicked(null);setRound(r=>r+1);};

  return (
    <div style={gS.wrap}>
      <div style={gS.header}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
          <h2 style={gS.gameTitle}>📅 Picture Story</h2>
          <ScoreBadge score={score} />
        </div>
        <p style={gS.gameSub}>Look at the daily routine story. What is the missing activity?</p>
      </div>

      <div style={gS.card}>
        {/* Timeline */}
        <div style={{display:"flex",flexDirection:"column",gap:0,marginBottom:20,position:"relative"}}>
          {story.seq.map((r,i)=>{
            const isBlank=i===story.blankIdx;
            return (
              <div key={r.id} style={{display:"flex",gap:0,alignItems:"stretch"}}>
                {/* Line */}
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",width:32,flexShrink:0}}>
                  <div style={{
                    width:14,height:14,borderRadius:"50%",flexShrink:0,marginTop:12,
                    background:isBlank?(picked?story.blank.color:"#E8ECF0"):r.color,
                    border:`2px solid ${isBlank?(picked?story.blank.color:"#CCC"):r.color}`,
                    boxShadow:isBlank&&!picked?`0 0 0 4px #F0F2F5`:"none",
                    transition:"all 0.3s",
                  }}/>
                  {i<story.seq.length-1&&<div style={{width:2,flex:1,background:"#E8ECF0",minHeight:12}}/>}
                </div>

                {/* Card */}
                <div style={{
                  flex:1,margin:"4px 0 4px 8px",padding:"12px 16px",borderRadius:12,
                  background:isBlank?(picked?`${story.blank.color}18`:"#F8F9FA"):`${r.color}10`,
                  border:`1.5px solid ${isBlank?(picked?story.blank.color:"#DDD"):r.color+"44"}`,
                  transition:"all 0.3s",
                }}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:"1.6rem"}}>{isBlank&&!picked?"❓":r.icon}</span>
                    <div>
                      <div style={{fontWeight:800,fontSize:"0.95rem",
                        color:isBlank&&!picked?"#888":isBlank&&picked?story.blank.color:r.color}}>
                        {isBlank&&!picked?"??? What is this activity?":r.activity}
                      </div>
                      <div style={{fontSize:"0.78rem",color:"#888"}}>{r.time}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Choices */}
        {!picked ? (
          <>
            <p style={{fontWeight:700,color:"#555",marginBottom:12,fontSize:"0.9rem"}}>
              What is the missing activity?
            </p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {story.opts.map(opt=>(
                <button key={opt} onClick={()=>choose(opt)} style={{
                  padding:"12px 10px", background:"white", border:"1.5px solid #E8ECF0",
                  borderRadius:12, fontWeight:700, fontSize:"0.88rem",
                  cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",
                  color:"#2D3436",
                }}>{opt}</button>
              ))}
            </div>
          </>
        ) : (
          <div>
            <p style={{fontWeight:800,fontSize:"1rem",marginBottom:8,
              color:picked===story.blank.activity?"#2BCB96":"#FC5C65"}}>
              {picked===story.blank.activity
                ?"✅ Correct! It's "+story.blank.activity+"."
                :"❌ The answer is: "+story.blank.activity}
            </p>
            <p style={{color:"#888",fontSize:"0.85rem",fontStyle:"italic",marginBottom:14}}>
              "{story.blank.sentence}"
            </p>
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              <NextBtn onClick={next} label="Next Story →" color={story.blank.color} />
              <SpeakBtn text={story.blank.sentence} color={story.blank.color} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const gS = {
  wrap:  { maxWidth:860, margin:"0 auto", padding:"24px 18px" },
  card:  { background:"white", borderRadius:20, padding:26, boxShadow:"0 2px 16px rgba(0,0,0,0.07)", border:"1px solid #F0F2F5" },
  header:{ marginBottom:20 },
  gameTitle:{ fontWeight:900, fontSize:"1.3rem", margin:"0 0 4px", color:"#2D3436" },
  gameSub:  { color:"#888", fontSize:"0.88rem", margin:0 },
  badge:    { display:"inline-flex", alignItems:"center", gap:6, padding:"5px 14px", borderRadius:99, fontWeight:800, fontSize:"0.82rem" },
};

const TABS = [
  { key:"cards",   label:"📖 Cards",         color:"#FF9F43" },
  { key:"quiz",    label:"🧠 Quiz",           color:"#FC5C65" },
  { key:"sort",    label:"⏰ Sort the Day",   color:"#6C5CE7" },
  { key:"scramble",label:"🔤 Build Sentence", color:"#20BF6B" },
  { key:"match",   label:"🕐 Match Time",     color:"#45AAF2" },
  { key:"story",   label:"📅 Story",          color:"#FD79A8" },
];

export default function App() {
  const [tab, setTab] = useState("cards");
  const active = TABS.find(t=>t.key===tab);

  return (
    <div style={{ minHeight:"100vh", background:"#F4F6FB", fontFamily:"'Nunito','Segoe UI',sans-serif", color:"#2D3436" }}>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet" />
      <style>{`*{box-sizing:border-box;} button:focus{outline:none;} ::-webkit-scrollbar{height:4px;background:#F4F6FB;} ::-webkit-scrollbar-thumb{background:#DDD;border-radius:4px;}`}</style>

      <div style={{
        background:"white", borderBottom:"1px solid #E8ECF0",
        padding:"22px 24px 0", position:"sticky", top:0, zIndex:100,
        boxShadow:"0 2px 12px rgba(0,0,0,0.05)",
      }}>
        <div style={{maxWidth:860,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}>
            <div style={{
              width:42,height:42,borderRadius:12,
              background:`linear-gradient(135deg, #FF9F43, #FC5C65)`,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:"1.3rem",flexShrink:0,
            }}>🌅</div>
            <div>
              <h1 style={{margin:0,fontWeight:900,fontSize:"1.4rem",letterSpacing:"-0.01em"}}>
                Daily Routine
              </h1>
              <div style={{display:"flex",gap:8,marginTop:2,flexWrap:"wrap"}}>
                <span style={{
                  background:"#E8F5E9",border:"1px solid #A5D6A7",borderRadius:99,
                  padding:"2px 10px",fontSize:"0.7rem",fontWeight:800,color:"#2BCB96",
                }}>A1 Level</span>
                <span style={{
                  background:"#E3F2FD",border:"1px solid #90CAF9",borderRadius:99,
                  padding:"2px 10px",fontSize:"0.7rem",fontWeight:800,color:"#45AAF2",
                }}>16 activities</span>
                <span style={{
                  background:"#FFF3E0",border:"1px solid #FFCC80",borderRadius:99,
                  padding:"2px 10px",fontSize:"0.7rem",fontWeight:800,color:"#FF9F43",
                }}>6 games</span>
              </div>
            </div>
          </div>

          <div style={{display:"flex",gap:0,overflowX:"auto",scrollbarWidth:"none",paddingBottom:1}}>
            {TABS.map(t=>(
              <button key={t.key} onClick={()=>setTab(t.key)} style={{
                padding:"10px 16px", background:"none", border:"none",
                borderBottom:`3px solid ${tab===t.key?t.color:"transparent"}`,
                color:tab===t.key?t.color:"#888",
                fontWeight:tab===t.key?900:600, fontSize:"0.82rem",
                cursor:"pointer", whiteSpace:"nowrap", fontFamily:"inherit",
                transition:"all 0.18s", marginBottom:-1,
              }}>{t.label}</button>
            ))}
          </div>
        </div>
      </div>

      {tab==="cards"    && <Flashcards   key="cards"    />}
      {tab==="quiz"     && <MultiChoice  key="quiz"     />}
      {tab==="sort"     && <SortDay      key="sort"     />}
      {tab==="scramble" && <WordScramble key="scramble" />}
      {tab==="match"    && <MatchTime    key="match"    />}
      {tab==="story"    && <PictureStory key="story"    />}
    </div>
  );
}
