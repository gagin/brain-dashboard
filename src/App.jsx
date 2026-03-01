import { useState, useEffect, useRef } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ReferenceLine, ResponsiveContainer } from "recharts";

// ─── Colors ───────────────────────────────────────────────────────────────────
const COLORS = {
  dopamine:   "#f97316",
  serotonin:  "#22d3ee",
  endorphins: "#a855f7",
  oxytocin:   "#ec4899",
  happiness:  "#fbbf24",
  bg:      "#080c14",
  surface: "#0e1520",
  card:    "#0b1220",
  border:  "#1a2535",
  text:    "#c8d6e8",
  muted:   "#4a6080",
};

// ─── Translations: UI strings ─────────────────────────────────────────────────
const STRINGS = {
  en: {
    subtitle:       "NEUROCHEMICAL OPTIMIZATION PROTOCOL™",
    title:          "Brain Dashboard",
    tagline:        "middle-age human · staycation · fully free schedule",
    scrollHint:     "← SCROLL TIMELINE — CLICK ANY BLOCK →",
    whyLabel:       "WHY IT WORKS",
    guideBtn:       (open) => open ? "▲ WHAT DO THESE CHEMICALS ACTUALLY DO?" : "▼ WHAT DO THESE CHEMICALS ACTUALLY DO?",
    happiness:      "HAPPINESS",
    potential:      "POTENTIAL",
    graphTitle:     "HAPPINESS POTENTIAL ACROSS THE DAY",
    graphSubtitle:  "serotonin 30% · oxytocin 30% · dopamine 25% · endorphins 15% — click graph to jump to activity",
    thriving: "✦ thriving", good: "◎ good", okay: "◌ okay", rough: "○ rough",
    refLineThriving: "thriving", refLineOkay: "okay",
    deltaLabels: { "2":"fast charge", "1":"charging", "0":"holding", "-1":"depleting", "-2":"draining" },
    legend: ["⬆⬆ fast charge","⬆ charge","→ hold","⬇ deplete","⬇⬇ drain"],
    disclaimer: "⚠ Not medical advice. Your neurotransmitters did not consent to being optimized.",
    min: "min",
  },
  ru: {
    subtitle:       "ПРОТОКОЛ НЕЙРОХИМИЧЕСКОЙ ОПТИМИЗАЦИИ™",
    title:          "Панель Мозга",
    tagline:        "человек средних лет · отпуск дома · полная свобода",
    scrollHint:     "← ПРОКРУТИ ВРЕМЕННУЮ ШКАЛУ — НАЖМИ НА БЛОК →",
    whyLabel:       "ПОЧЕМУ ЭТО РАБОТАЕТ",
    guideBtn:       (open) => open ? "▲ ЧТО ВООБЩЕ ЭТИ ВЕЩЕСТВА ДЕЛАЮТ?" : "▼ ЧТО ВООБЩЕ ЭТИ ВЕЩЕСТВА ДЕЛАЮТ?",
    happiness:      "СЧАСТЬЕ",
    potential:      "ПОТЕНЦИАЛ",
    graphTitle:     "ПОТЕНЦИАЛ СЧАСТЬЯ В ТЕЧЕНИЕ ДНЯ",
    graphSubtitle:  "серотонин 30% · окситоцин 30% · дофамин 25% · эндорфины 15% — нажми на график",
    thriving: "✦ процветание", good: "◎ хорошо", okay: "◌ норм", rough: "○ тяжело",
    refLineThriving: "отлично", refLineOkay: "норм",
    deltaLabels: { "2":"быстрая зарядка", "1":"заряжается", "0":"стабильно", "-1":"снижается", "-2":"истощается" },
    legend: ["⬆⬆ быстрая зарядка","⬆ заряжается","→ стабильно","⬇ снижается","⬇⬇ истощается"],
    disclaimer: "⚠ Не является медицинским советом. Твои нейротрансмиттеры не давали согласия на оптимизацию.",
    min: "мин",
  },
};

// ─── NT Meta (bilingual) ──────────────────────────────────────────────────────
const NT_META_LANG = {
  en: {
    dopamine: {
      label:"Dopamine", emoji:"🔴", color:COLORS.dopamine,
      tagline:"The Reward Predictor",
      desc:"Fires when you expect something good — not when you get it. The buzz before opening a gift, the pull to check your phone, the drive to finish a project.",
      examples:["Starting a creative challenge","Cold shower anticipation","First sip of coffee"],
      warning:"Burns out fast with constant spikes. Doom-scrolling spends it on junk and leaves nothing for real rewards.",
    },
    serotonin: {
      label:"Serotonin", emoji:"🟢", color:COLORS.serotonin,
      tagline:"The Contentment Baseline",
      desc:"The quiet feeling that everything is OK right now. Not excitement — more like sitting in warm sunlight with nothing urgent to do. Builds slowly over hours, not minutes.",
      examples:["Walking outside after lunch","Talking with someone you trust","Running at your own pace — no race"],
      warning:"Needs sunlight, rhythm, and social safety. Stress hormones actively destroy it.",
    },
    endorphins: {
      label:"Endorphins", emoji:"🟣", color:COLORS.endorphins,
      tagline:"The Pain Mask",
      desc:"Your body's natural painkiller, released when you push hard physically. That floaty euphoria after a tough run? Endorphins. Short-lived (~30 min) but powerful.",
      examples:["Last 5 min of a HIIT set","A long belly laugh","Spicy food burn that somehow feels good"],
      warning:"Requires genuine intensity. A gentle stroll does nothing. You have to earn it.",
    },
    oxytocin: {
      label:"Oxytocin", emoji:"🩷", color:COLORS.oxytocin,
      tagline:"The Trust Signal",
      desc:"Released during warmth and genuine connection. Tells your nervous system 'you are safe with these people.' Melts cortisol, amplifies serotonin, and is available all day.",
      examples:["A real hug held for 20+ seconds","Eye contact with someone you like","Petting a dog"],
      warning:"Killed by feeling judged or threatened. Can't be hacked — requires real safety.",
    },
  },
  ru: {
    dopamine: {
      label:"Дофамин", emoji:"🔴", color:COLORS.dopamine,
      tagline:"Предсказатель Награды",
      desc:"Выделяется, когда ты ожидаешь что-то хорошее — не когда получаешь. Предвкушение перед открытием подарка, желание проверить телефон, тяга довести проект до конца.",
      examples:["Начало творческого вызова","Предвкушение холодного душа","Первый глоток кофе"],
      warning:"Быстро выгорает при постоянных всплесках. Бесконечная лента тратит его впустую, не оставляя ничего на настоящие радости.",
    },
    serotonin: {
      label:"Серотонин", emoji:"🟢", color:COLORS.serotonin,
      tagline:"Базовая Удовлетворённость",
      desc:"Тихое ощущение, что всё в порядке прямо сейчас. Не возбуждение — скорее как сидеть на тёплом солнце без срочных дел. Накапливается медленно — часами, а не минутами.",
      examples:["Прогулка после обеда","Разговор с человеком, которому доверяешь","Бег в своём темпе — без гонки"],
      warning:"Нуждается в солнечном свете, ритме и ощущении социальной безопасности. Гормоны стресса его активно разрушают.",
    },
    endorphins: {
      label:"Эндорфины", emoji:"🟣", color:COLORS.endorphins,
      tagline:"Маска Боли",
      desc:"Природное обезболивающее твоего тела — выделяется при интенсивной физической нагрузке. Та парящая эйфория после тяжёлой пробежки? Это они. Действуют недолго (~30 мин), но мощно.",
      examples:["Последние 5 минут HIIT-тренировки","Долгий смех до слёз","Острая еда, от которой почему-то хорошо"],
      warning:"Требуют настоящей интенсивности. Лёгкая прогулка не даёт ничего. Их нужно заслужить.",
    },
    oxytocin: {
      label:"Окситоцин", emoji:"🩷", color:COLORS.oxytocin,
      tagline:"Сигнал Доверия",
      desc:"Выделяется при тепле и настоящем контакте. Говорит нервной системе: «с этими людьми ты в безопасности». Растворяет кортизол, усиливает серотонин и доступен в течение всего дня.",
      examples:["Настоящие объятия дольше 20 секунд","Зрительный контакт с симпатичным человеком","Поглаживание собаки"],
      warning:"Убивается ощущением осуждения или угрозы. Его не взломать — нужна настоящая безопасность.",
    },
  },
};

// ─── Day themes (bilingual) ───────────────────────────────────────────────────
const DAY_THEMES_LANG = {
  en: {
    Monday:    { label:"The Benchmark",           emoji:"📊", color:"#3b82f6" },
    Tuesday:   { label:"The Long Slow Burn",      emoji:"🌊", color:"#22d3ee" },
    Wednesday: { label:"The Viking Rises",        emoji:"⚔️", color:"#a855f7" },
    Thursday:  { label:"The Golden Retriever",    emoji:"🐕", color:"#ec4899" },
    Friday:    { label:"The Chaos Day",           emoji:"🎲", color:"#f97316" },
    Saturday:  { label:"The Compound Interest",   emoji:"💰", color:"#fbbf24" },
    Sunday:    { label:"The Scheduled Boring Day",emoji:"🪑", color:"#6b7280" },
  },
  ru: {
    Monday:    { label:"Эталонный день",          emoji:"📊", color:"#3b82f6" },
    Tuesday:   { label:"Медленное горение",       emoji:"🌊", color:"#22d3ee" },
    Wednesday: { label:"Восстание Викинга",       emoji:"⚔️", color:"#a855f7" },
    Thursday:  { label:"День Золотистого Ретривера", emoji:"🐕", color:"#ec4899" },
    Friday:    { label:"День Хаоса",              emoji:"🎲", color:"#f97316" },
    Saturday:  { label:"Сложные Проценты",        emoji:"💰", color:"#fbbf24" },
    Sunday:    { label:"Запланированная Скука",   emoji:"🪑", color:"#6b7280" },
  },
};

// ─── Day labels (bilingual short names for buttons) ───────────────────────────
const DAY_SHORT = {
  en: { Monday:"MON", Tuesday:"TUE", Wednesday:"WED", Thursday:"THU", Friday:"FRI", Saturday:"SAT", Sunday:"SUN" },
  ru: { Monday:"ПН",  Tuesday:"ВТ",  Wednesday:"СР",  Thursday:"ЧТ",  Friday:"ПТ",  Saturday:"СБ",  Sunday:"ВС" },
};

// ─── Activity data (bilingual) ────────────────────────────────────────────────
const DAYS_DATA = {
  en: {
    Monday: [
      { time:"06:30", label:"Wake — No Phone", icon:"🌅", duration:15,
        note:"Your adenosine (sleep pressure) has been clearing for hours. Don't immediately blow that clarity on social media.",
        why:"Dopamine is at its most sensitive right now. Low stimulation = it stays sensitive. Reach for your phone and you've already spent the morning's best resource on nothing.",
        levels:{ dopamine:45, serotonin:35, endorphins:30, oxytocin:30 }, delta:{ dopamine:0, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"06:45", label:"Sunlight — 15 min", icon:"☀️", duration:15,
        note:"Stand outside. UV hits your eyes → signals your brain to start serotonin production. Also sets your sleep clock so you'll be tired at the right time tonight.",
        why:"Serotonin is made slowly over hours. This is the ignition. Skip it and you'll feel 'off' all day without knowing why.",
        levels:{ dopamine:48, serotonin:55, endorphins:33, oxytocin:32 }, delta:{ dopamine:1, serotonin:2, endorphins:0, oxytocin:0 } },
      { time:"07:00", label:"Cold Shower — 3 min", icon:"🧊", duration:15,
        note:"Get in cold water. Feel bad about it. Stay anyway. The shock releases norepinephrine (+300%) and a dopamine spike that lasts 2–3 hours.",
        why:"The worse you want to skip it, the bigger the payoff. Your brain learns 'I did hard thing → reward coming' — that association itself builds dopamine sensitivity.",
        levels:{ dopamine:80, serotonin:58, endorphins:60, oxytocin:33 }, delta:{ dopamine:2, serotonin:1, endorphins:2, oxytocin:0 } },
      { time:"07:15", label:"Coffee #1", icon:"☕", duration:15,
        note:"Now you have coffee. Not as a crutch — as an amplifier. Caffeine blocks adenosine receptors, making your existing dopamine signal louder.",
        why:"Caffeine 90 min after waking hits better because adenosine has partially rebuilt, giving caffeine something meaningful to block.",
        levels:{ dopamine:85, serotonin:58, endorphins:60, oxytocin:33 }, delta:{ dopamine:1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"07:30", label:"Deep Focus Block", icon:"🧠", duration:180,
        note:"Dopamine Spike #1. Use it on the hardest, most interesting thing you want to do — write, build, solve, create. The stack is peaking right now.",
        why:"Dopamine fires in anticipation of challenge AND at moments of progress. Every small win during deep work keeps it dripping. Spend it on something worthy.",
        levels:{ dopamine:88, serotonin:55, endorphins:55, oxytocin:30 }, delta:{ dopamine:1, serotonin:-1, endorphins:-1, oxytocin:-1 } },
      { time:"10:30", label:"Outdoor Walk", icon:"🚶", duration:30,
        note:"Step away. Walk outside. The rhythmic left-right movement specifically stimulates serotonin — the same reason rocking and walking have always calmed humans down.",
        why:"Dopamine is now depleting from the focus block — let it. Forcing another spike too soon just burns receptors. Serotonin fills the gap peacefully.",
        levels:{ dopamine:60, serotonin:65, endorphins:50, oxytocin:38 }, delta:{ dopamine:-1, serotonin:2, endorphins:0, oxytocin:1 } },
      { time:"11:00", label:"Coffee #2 (Last)", icon:"☕", duration:10,
        note:"Last caffeine of the day. After noon, caffeine's half-life means it's still active at bedtime — reducing deep sleep quality. You're stealing energy from tomorrow.",
        why:"Small dopamine sensitivity boost. Mostly just nice. Keep the tradition, respect the cutoff.",
        levels:{ dopamine:65, serotonin:65, endorphins:50, oxytocin:38 }, delta:{ dopamine:1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"11:15", label:"Dopamine Reload Zone", icon:"📖", duration:105,
        note:"Read a novel, call a friend, cook something. Low-stimulation activities that let the dopamine tank refill while serotonin and oxytocin carry the mood.",
        why:"Like a phone charging: you can use it while it charges, but only if you're not running heavy apps. Idle enjoyment is the charger.",
        levels:{ dopamine:72, serotonin:70, endorphins:52, oxytocin:55 }, delta:{ dopamine:1, serotonin:1, endorphins:0, oxytocin:2 } },
      { time:"13:00", label:"Lunch (tryptophan-rich)", icon:"🥗", duration:30,
        note:"Eat turkey, eggs, cheese, or nuts. Tryptophan is the raw material your brain converts into serotonin. You literally eat your way to a calmer afternoon.",
        why:"Serotonin can't be eaten directly. But tryptophan crosses the blood-brain barrier and the brain converts it to serotonin when conditions are right.",
        levels:{ dopamine:68, serotonin:72, endorphins:50, oxytocin:55 }, delta:{ dopamine:-1, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"13:30", label:"NAP — 20 min ONLY", icon:"💤", duration:20,
        note:"Set TWO alarms. Lie down, close eyes, stop caring about things. 20 minutes clears adenosine without deep sleep — you wake sharp. At 25 minutes you're doomed.",
        why:"Adenosine is the brain's 'I'm tired' molecule. Even a short nap resets the slate, making the afternoon's dopamine spikes land harder and cleaner.",
        levels:{ dopamine:75, serotonin:74, endorphins:55, oxytocin:55 }, delta:{ dopamine:1, serotonin:1, endorphins:1, oxytocin:0 } },
      { time:"14:00", label:"HIIT Block — 30 min", icon:"🏃", duration:30,
        note:"Tabata, sprints, jump squats — something that makes you question your choices. Dopamine Spike #2 AND the endorphin window. Genuine intensity required.",
        why:"Physical stress triggers endorphins (pain mask) and dopamine (achievement reward). The combination creates the runner's high. Mild effort does neither.",
        levels:{ dopamine:90, serotonin:72, endorphins:95, oxytocin:50 }, delta:{ dopamine:2, serotonin:0, endorphins:2, oxytocin:0 } },
      { time:"15:00", label:"Recovery Float", icon:"🛁", duration:60,
        note:"Warm shower, slow stretch, lie on the floor staring at the ceiling. This is not laziness — endorphins are still circulating, nervous system in parasympathetic mode.",
        why:"Post-exercise is the oxytocin window: body primed to bond. A hug now lands deeper than at any other time of day.",
        levels:{ dopamine:78, serotonin:76, endorphins:80, oxytocin:65 }, delta:{ dopamine:-1, serotonin:1, endorphins:-1, oxytocin:2 } },
      { time:"16:00", label:"Creative Hobby", icon:"🎨", duration:120,
        note:"Something you make, not just consume. A hobby with feedback — cooking, an instrument, building something. Brain must DO to release dopamine, not just watch.",
        why:"Dopamine Spike #3. Passive entertainment doesn't trigger it — your brain needs the loop of attempt → feedback → progress.",
        levels:{ dopamine:82, serotonin:74, endorphins:70, oxytocin:62 }, delta:{ dopamine:1, serotonin:0, endorphins:-1, oxytocin:0 } },
      { time:"18:00", label:"Social Dinner", icon:"🍽️", duration:120,
        note:"Eat with people you like. Eye contact, shared food, real conversation. The nervous system checks: 'Are these faces safe?' Yes → serotonin + oxytocin flood, cortisol drops.",
        why:"Humans evolved in tribes. The brain still runs ancient safety-detection software. A relaxed meal is one of the few times it fully relaxes.",
        levels:{ dopamine:75, serotonin:85, endorphins:65, oxytocin:90 }, delta:{ dopamine:-1, serotonin:2, endorphins:0, oxytocin:2 } },
      { time:"20:00", label:"Wind Down", icon:"🌙", duration:90,
        note:"Dim every light. Read something physical and boring. Serotonin converts to melatonin in darkness. Bright screens interrupt this. Your phone screen is a sunrise.",
        why:"Dopamine needs to drain to empty so receptors sensitize overnight. Every scroll delays the reset. Tomorrow's morning is decided right now.",
        levels:{ dopamine:40, serotonin:80, endorphins:55, oxytocin:80 }, delta:{ dopamine:-2, serotonin:1, endorphins:-1, oxytocin:0 } },
      { time:"21:30", label:"Sleep", icon:"😴", duration:480,
        note:"The overnight factory. While you sleep, dopamine receptors multiply and sensitize. Too little sleep and they haven't had time — everything feels flat next morning.",
        why:"You don't earn good mornings in the morning. You earn them the night before.",
        levels:{ dopamine:30, serotonin:70, endorphins:40, oxytocin:70 }, delta:{ dopamine:-1, serotonin:0, endorphins:-1, oxytocin:0 } },
    ],
    Tuesday: [
      { time:"06:30", label:"Wake", icon:"🌅", duration:15,
        note:"Today is a serotonin-priority day. Instead of chasing dopamine peaks, we let serotonin build the floor — the quiet 'all is well' feeling underneath everything.",
        why:"Serotonin doesn't spike, it accumulates. A day of slow, rhythmic, calm activities raises your baseline mood for days — not just today.",
        levels:{ dopamine:42, serotonin:40, endorphins:30, oxytocin:32 }, delta:{ dopamine:0, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"06:45", label:"Sunlight — 20 min", icon:"☀️", duration:20,
        note:"Extra 5 minutes today. Stand, face the light, breathe. This is the closest thing we have to a serotonin button.",
        why:"Light directly stimulates the raphe nucleus — the brain's serotonin production hub. Even overcast outdoor light is 100x brighter than indoors.",
        levels:{ dopamine:46, serotonin:62, endorphins:33, oxytocin:35 }, delta:{ dopamine:0, serotonin:2, endorphins:0, oxytocin:0 } },
      { time:"07:05", label:"Cold Shower — 90 sec", icon:"🧊", duration:10,
        note:"Shortened today. You still get the dopamine and norepinephrine pulse, but without pushing cortisol high. A gentler start keeps the whole day calmer.",
        why:"Full cold showers are high-stress events. On a recovery day, the goal is sensitization, not stimulation. Short = signal without noise.",
        levels:{ dopamine:60, serotonin:64, endorphins:45, oxytocin:35 }, delta:{ dopamine:1, serotonin:1, endorphins:1, oxytocin:0 } },
      { time:"07:15", label:"Coffee #1", icon:"☕", duration:15,
        note:"Same coffee. But today it's fuel for a relaxed morning, not a mission. Drink it slowly.",
        why:"Caffeine on a slow day extends calm focus rather than accelerating into anxiety.",
        levels:{ dopamine:65, serotonin:64, endorphins:45, oxytocin:35 }, delta:{ dopamine:1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"07:30", label:"Gentle Focus / Reading", icon:"📚", duration:150,
        note:"Read, journal, browse without pressure. No hard problems today. A sharp knife stored safely — not cutting, just waiting.",
        why:"Dopamine receptor sensitivity restores when you don't constantly spike it. Lower stimulation today makes Wednesday's intensity feel dramatically better.",
        levels:{ dopamine:58, serotonin:66, endorphins:43, oxytocin:36 }, delta:{ dopamine:-1, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"10:00", label:"Coffee #2", icon:"☕", duration:10,
        note:"Last one. Enjoy it slowly.",
        why:"Last caffeine window. After noon it disrupts deep sleep architecture and you'll feel it in 48 hours.",
        levels:{ dopamine:62, serotonin:66, endorphins:43, oxytocin:36 }, delta:{ dopamine:1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"10:30", label:"Leisure / Wandering", icon:"🌿", duration:90,
        note:"Do whatever sounds good with no productivity goal — wander a neighborhood, browse a bookstore, sit in a park. No agenda.",
        why:"Unstructured time with low stimulation is when dopamine receptors actively upregulate. You increase your capacity for future pleasure by doing nothing now.",
        levels:{ dopamine:65, serotonin:70, endorphins:46, oxytocin:48 }, delta:{ dopamine:0, serotonin:1, endorphins:0, oxytocin:1 } },
      { time:"12:00", label:"Lunch", icon:"🥗", duration:30,
        note:"Tryptophan-heavy. Turkey sandwich, egg salad, nuts. Feeding the serotonin pipeline.",
        why:"Tryptophan competes with other amino acids to cross the blood-brain barrier. Carbs lower competing amino acids and improve uptake.",
        levels:{ dopamine:62, serotonin:72, endorphins:44, oxytocin:48 }, delta:{ dopamine:-1, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"12:30", label:"Long Nap — 25 min", icon:"💤", duration:25,
        note:"25 minutes today since you're not about to do intense exercise. Still: set alarms. Still: do not negotiate. The nap is sacred.",
        why:"Slightly more adenosine clearance without grogginess risk on a low-intensity day.",
        levels:{ dopamine:70, serotonin:74, endorphins:50, oxytocin:48 }, delta:{ dopamine:1, serotonin:1, endorphins:1, oxytocin:0 } },
      { time:"13:30", label:"Outdoor Run — 50 min", icon:"🏃", duration:50,
        note:"Conversational pace — you can talk without gasping. No headphones for 25 minutes. Rhythmic movement + ambient sound is a serotonin delivery system.",
        why:"Rhythmic bilateral movement directly triggers serotonin release — same reason rocking and drumming have regulated mood in every human culture.",
        levels:{ dopamine:74, serotonin:88, endorphins:72, oxytocin:48 }, delta:{ dopamine:1, serotonin:2, endorphins:2, oxytocin:0 } },
      { time:"14:30", label:"Recovery Float", icon:"🛁", duration:60,
        note:"Post-run serotonin bath. Warm shower, lie down, stretch gently. Don't open your laptop. The system is consolidating gains.",
        why:"The hour after exercise is when mood chemicals integrate. Activity now just drains what you built.",
        levels:{ dopamine:68, serotonin:86, endorphins:68, oxytocin:58 }, delta:{ dopamine:-1, serotonin:0, endorphins:-1, oxytocin:1 } },
      { time:"15:30", label:"Light Creative", icon:"🎵", duration:120,
        note:"Something you enjoy with no pressure to be good. Play music badly, sketch, plant something. The bar: does it feel good to do?",
        why:"Low-stakes creativity keeps dopamine gently engaged without burning it. Doing for pleasure without goals is one of the richest mood states possible.",
        levels:{ dopamine:70, serotonin:84, endorphins:62, oxytocin:58 }, delta:{ dopamine:0, serotonin:0, endorphins:-1, oxytocin:0 } },
      { time:"18:00", label:"Social / Connection", icon:"🤝", duration:120,
        note:"Dinner with people, a long phone call, a slow walk with someone. Less performance, more presence.",
        why:"Oxytocin potentiates serotonin — best friends. When both are high together it's the neurochemical equivalent of a warm, contented evening.",
        levels:{ dopamine:65, serotonin:88, endorphins:58, oxytocin:85 }, delta:{ dopamine:-1, serotonin:1, endorphins:0, oxytocin:2 } },
      { time:"20:00", label:"Wind Down", icon:"🌙", duration:90,
        note:"Dim the lights. Serotonin is converting to melatonin right now — darkness is the switch. Your phone screen is a sunrise.",
        why:"Melatonin production is suppressed by blue light. Even dim screens delay sleep onset by 60–90 minutes.",
        levels:{ dopamine:38, serotonin:82, endorphins:50, oxytocin:78 }, delta:{ dopamine:-2, serotonin:0, endorphins:-1, oxytocin:0 } },
      { time:"21:30", label:"Sleep", icon:"😴", duration:480,
        note:"Tuesday's good sleep is the reason Thursday feels easy. The brain doesn't do benefits immediately — it compounds them overnight.",
        why:"Receptor sensitivity restoration. You are sleeping your way to a better Friday.",
        levels:{ dopamine:28, serotonin:72, endorphins:38, oxytocin:68 }, delta:{ dopamine:-1, serotonin:0, endorphins:-1, oxytocin:0 } },
    ],
    Sunday: [
      { time:"07:00", label:"Sleep Longer", icon:"😴", duration:60,
        note:"Don't set an alarm. Sleep until you wake naturally. This is the Sunday Protection Act. You are actively investing in Monday.",
        why:"Extra sleep cycles allow dopamine receptor upregulation to finish. Monday's cold shower will feel electric if you honor Sunday's sleep.",
        levels:{ dopamine:30, serotonin:65, endorphins:35, oxytocin:60 }, delta:{ dopamine:1, serotonin:1, endorphins:1, oxytocin:0 } },
      { time:"08:00", label:"Slow Morning", icon:"🌅", duration:60,
        note:"No cold shower, or at most lukewarm. Cortisol reset day — keeping stress hormones low is the goal.",
        why:"Cold showers are a cortisol spike. On a rest day you want cortisol quiet. Skipping it is protocol, not weakness.",
        levels:{ dopamine:35, serotonin:68, endorphins:38, oxytocin:62 }, delta:{ dopamine:0, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"09:00", label:"Coffee — Maybe", icon:"☕", duration:30,
        note:"One cup, slowly, with no agenda. Or skip it entirely. The point of Sunday is the absence of optimization.",
        why:"If you need coffee to function on Sunday, that's information — your baseline needs rest.",
        levels:{ dopamine:42, serotonin:68, endorphins:38, oxytocin:62 }, delta:{ dopamine:0, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"09:30", label:"Sit With Boredom", icon:"🪑", duration:90,
        note:"Do not scroll. Do not turn on a show. Sit somewhere comfortable and let your mind be bored. It will resist. Let it. This is the actual protocol.",
        why:"Genuine boredom causes dopamine receptors to upregulate in anticipation of future reward. The discomfort is the point — your brain is getting hungry again.",
        levels:{ dopamine:36, serotonin:66, endorphins:35, oxytocin:60 }, delta:{ dopamine:-1, serotonin:0, endorphins:-1, oxytocin:0 } },
      { time:"11:00", label:"Slow Walk", icon:"🚶", duration:45,
        note:"Walk slowly. No destination. No podcast. Just ambient sound and whatever your brain does when left alone.",
        why:"Rhythmic movement adds gentle serotonin. No input lets the default-mode network run — the brain's housekeeping and emotion-processing mode.",
        levels:{ dopamine:40, serotonin:72, endorphins:42, oxytocin:62 }, delta:{ dopamine:0, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"12:00", label:"Simple Lunch", icon:"🍳", duration:45,
        note:"Nothing exciting. Eggs, salad, whatever's easy. Not every meal needs to be an experience — today's lunch is fuel, not dopamine.",
        why:"Eating for pleasure is a dopamine activity. Eating simply keeps the system quiet.",
        levels:{ dopamine:38, serotonin:72, endorphins:40, oxytocin:62 }, delta:{ dopamine:-1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"13:00", label:"Nap", icon:"💤", duration:25,
        note:"Even on Sunday. The nap crosses all days. 20–25 minutes, two alarms, no exceptions.",
        why:"Adenosine clearance is always useful. A good nap on Sunday means actual energy behind the afternoon.",
        levels:{ dopamine:45, serotonin:74, endorphins:46, oxytocin:62 }, delta:{ dopamine:1, serotonin:1, endorphins:1, oxytocin:0 } },
      { time:"13:30", label:"More Boredom", icon:"🧘", duration:120,
        note:"The investment compounds. Brain in low-stimulation mode for hours. It's getting hungry. Let it get hungrier. Monday is coming.",
        why:"Extended low-dopamine periods drive the strongest receptor upregulation. Two hours of intentional boredom is the reason Monday morning feels like a superpower.",
        levels:{ dopamine:40, serotonin:72, endorphins:42, oxytocin:60 }, delta:{ dopamine:-1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"15:30", label:"Light Reading / Podcast", icon:"📻", duration:120,
        note:"Now allowed something passive. A podcast, book, documentary. Difference from doom-scrolling: it has a beginning, middle, and end.",
        why:"Infinite scroll spikes dopamine repeatedly with no endpoint. Finite content lets dopamine engage once and rest. Your brain knows the difference.",
        levels:{ dopamine:44, serotonin:74, endorphins:44, oxytocin:62 }, delta:{ dopamine:0, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"18:00", label:"Quiet Dinner", icon:"🍲", duration:90,
        note:"Small group or solo. Calm, warm, unhurried. Not a party — a landing pad. Oxytocin from safe connection is Sunday's capstone.",
        why:"Oxytocin at day's end pairs with residual serotonin and creates the 'everything is alright' feeling that lets you fall asleep without anxiety.",
        levels:{ dopamine:42, serotonin:76, endorphins:42, oxytocin:72 }, delta:{ dopamine:0, serotonin:1, endorphins:0, oxytocin:1 } },
      { time:"19:30", label:"Early Wind Down", icon:"🌙", duration:120,
        note:"Earliest bedtime of the week. Dim everything. Read something genuinely dull. Goal: asleep by 21:30.",
        why:"Sunday sleep is the most important sleep of the week. Monday's cold shower feels electric or like punishment — decided right now.",
        levels:{ dopamine:32, serotonin:74, endorphins:38, oxytocin:68 }, delta:{ dopamine:-1, serotonin:0, endorphins:-1, oxytocin:0 } },
      { time:"21:30", label:"Sleep — The Investment", icon:"💎", duration:540,
        note:"The entire Sunday protocol delivers this sleep. Receptors upregulated. Adenosine cleared. Cortisol quiet. Tomorrow's dopamine will be the week's best.",
        why:"Sunday boredom + good sleep = the most dopamine-sensitive Monday possible. This is compound interest.",
        levels:{ dopamine:25, serotonin:70, endorphins:35, oxytocin:65 }, delta:{ dopamine:2, serotonin:1, endorphins:2, oxytocin:1 } },
    ],
  },
  ru: {
    Monday: [
      { time:"06:30", label:"Подъём — Без телефона", icon:"🌅", duration:15,
        note:"Аденозин (давление сна) несколько часов очищался. Не трать эту ясность сразу на соцсети.",
        why:"Дофамин сейчас максимально чувствителен. Мало стимуляции = чувствительность сохраняется. Возьмёшь телефон — и лучший ресурс утра потрачен впустую.",
        levels:{ dopamine:45, serotonin:35, endorphins:30, oxytocin:30 }, delta:{ dopamine:0, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"06:45", label:"Солнечный свет — 15 мин", icon:"☀️", duration:15,
        note:"Выйди на улицу. УФ попадает в глаза → мозг получает сигнал начать выработку серотонина. Также настраивает внутренние часы: вечером ты устанешь в нужное время.",
        why:"Серотонин производится медленно — часами. Это запуск. Пропусти — и весь день будешь чувствовать что-то не так, не понимая почему.",
        levels:{ dopamine:48, serotonin:55, endorphins:33, oxytocin:32 }, delta:{ dopamine:1, serotonin:2, endorphins:0, oxytocin:0 } },
      { time:"07:00", label:"Холодный душ — 3 мин", icon:"🧊", duration:15,
        note:"Встань под холодную воду. Почувствуй дискомфорт. Останься. Шок высвобождает норэпинефрин (+300%) и дофамин, который держится 2–3 часа — в отличие от кофе.",
        why:"Чем сильнее хочется пропустить — тем больше отдача. Мозг учится: 'сделал тяжёлое → награда придёт'. Это само по себе строит дофаминовую чувствительность.",
        levels:{ dopamine:80, serotonin:58, endorphins:60, oxytocin:33 }, delta:{ dopamine:2, serotonin:1, endorphins:2, oxytocin:0 } },
      { time:"07:15", label:"Кофе №1", icon:"☕", duration:15,
        note:"Теперь кофе. Не как костыль — как усилитель. Кофеин блокирует аденозиновые рецепторы, делая существующий дофаминовый сигнал громче. Душ открыл канал — кофе прибавляет громкость.",
        why:"Кофе через 90 мин после пробуждения работает лучше: аденозин частично накопился обратно, и кофеину есть что блокировать.",
        levels:{ dopamine:85, serotonin:58, endorphins:60, oxytocin:33 }, delta:{ dopamine:1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"07:30", label:"Глубокий Фокус", icon:"🧠", duration:180,
        note:"Дофаминовый всплеск №1. Трать на самое сложное и интересное: пиши, строй, решай, создавай. Связка дофамин + кофеин + холодный душ сейчас на пике.",
        why:"Дофамин выделяется в предвкушении вызова И в моменты прогресса. Каждая маленькая победа в глубокой работе поддерживает капель. Трать на что-то достойное.",
        levels:{ dopamine:88, serotonin:55, endorphins:55, oxytocin:30 }, delta:{ dopamine:1, serotonin:-1, endorphins:-1, oxytocin:-1 } },
      { time:"10:30", label:"Прогулка на улице", icon:"🚶", duration:30,
        note:"Отойди. Выйди на улицу. Ритмичное движение влево-вправо специально стимулирует серотонин — именно поэтому ходьба всегда успокаивала людей во всех культурах.",
        why:"Дофамин сейчас истощается после блока фокуса — пусть истощается. Принудительный новый всплеск сожжёт рецепторы. Серотонин заполняет пробел мирно.",
        levels:{ dopamine:60, serotonin:65, endorphins:50, oxytocin:38 }, delta:{ dopamine:-1, serotonin:2, endorphins:0, oxytocin:1 } },
      { time:"11:00", label:"Кофе №2 (последний)", icon:"☕", duration:10,
        note:"Последний кофеин сегодня. После полудня период полувыведения кофеина означает, что он активен в момент отхода ко сну — снижая качество глубокого сна. Крадёшь энергию у завтра.",
        why:"Небольшой буст чувствительности дофамина. В основном просто приятно. Соблюдай традицию, уважай дедлайн.",
        levels:{ dopamine:65, serotonin:65, endorphins:50, oxytocin:38 }, delta:{ dopamine:1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"11:15", label:"Зона перезарядки дофамина", icon:"📖", duration:105,
        note:"Читай роман, позвони другу, приготовь что-нибудь. Слабостимулирующие занятия позволяют баку дофамина наполниться, пока серотонин и окситоцин поддерживают настроение.",
        why:"Как телефон на зарядке: можно пользоваться, пока заряжается, но только без тяжёлых приложений. Праздное удовольствие — это и есть зарядник.",
        levels:{ dopamine:72, serotonin:70, endorphins:52, oxytocin:55 }, delta:{ dopamine:1, serotonin:1, endorphins:0, oxytocin:2 } },
      { time:"13:00", label:"Обед (богатый триптофаном)", icon:"🥗", duration:30,
        note:"Ешь индейку, яйца, сыр или орехи. Триптофан — это сырьё, которое мозг превращает в серотонин. Буквально ешь свой путь к более спокойному вечеру.",
        why:"Серотонин нельзя съесть напрямую — он не проникает через гематоэнцефалический барьер. Но триптофан проникает, и мозг конвертирует его при правильных условиях.",
        levels:{ dopamine:68, serotonin:72, endorphins:50, oxytocin:55 }, delta:{ dopamine:-1, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"13:30", label:"СОН — только 20 мин", icon:"💤", duration:20,
        note:"Поставь ДВА будильника. Ляг, закрой глаза, перестань думать о делах. 20 минут очищают аденозин без глубокого сна — просыпаешься острым, не вялым. На 25 минутах — конец.",
        why:"Аденозин — молекула усталости мозга. Даже короткий сон сбрасывает шкалу, делая дофаминовые всплески второй половины дня более мощными.",
        levels:{ dopamine:75, serotonin:74, endorphins:55, oxytocin:55 }, delta:{ dopamine:1, serotonin:1, endorphins:1, oxytocin:0 } },
      { time:"14:00", label:"HIIT — 30 мин", icon:"🏃", duration:30,
        note:"Табата, спринты, прыжковые приседания — что-то, от чего ты сомневаешься в своих решениях. Дофаминовый всплеск №2 И эндорфиновое окно. Нужна настоящая интенсивность.",
        why:"Физический стресс запускает эндорфины (маска боли) и дофамин (награда за достижение). В сочетании — эйфория бегуна. Лёгкое усилие не даёт ни того, ни другого.",
        levels:{ dopamine:90, serotonin:72, endorphins:95, oxytocin:50 }, delta:{ dopamine:2, serotonin:0, endorphins:2, oxytocin:0 } },
      { time:"15:00", label:"Восстановительный дрейф", icon:"🛁", duration:60,
        note:"Тёплый душ, медленная растяжка, лёжи на полу и смотри в потолок. Это не лень — эндорфины ещё циркулируют, нервная система в парасимпатическом режиме.",
        why:"После тренировки открывается окно окситоцина: тело готово к связи. Объятия сейчас действуют глубже, чем в любое другое время дня.",
        levels:{ dopamine:78, serotonin:76, endorphins:80, oxytocin:65 }, delta:{ dopamine:-1, serotonin:1, endorphins:-1, oxytocin:2 } },
      { time:"16:00", label:"Творческое хобби", icon:"🎨", duration:120,
        note:"Что-то, что ты создаёшь, а не потребляешь. Хобби с обратной связью — готовка, инструмент, что-то строишь. Мозгу нужно ДЕЛАТЬ, чтобы выделять дофамин, а не просто смотреть.",
        why:"Дофаминовый всплеск №3. Пассивные развлечения его не дают — мозгу нужен цикл: попытка → обратная связь → прогресс.",
        levels:{ dopamine:82, serotonin:74, endorphins:70, oxytocin:62 }, delta:{ dopamine:1, serotonin:0, endorphins:-1, oxytocin:0 } },
      { time:"18:00", label:"Социальный ужин", icon:"🍽️", duration:120,
        note:"Ешь с людьми, которые тебе нравятся. Зрительный контакт, общая еда, настоящий разговор. Нервная система проверяет: 'Эти лица безопасны?' Да → серотонин + окситоцин, кортизол падает.",
        why:"Люди эволюционировали в племенах. Мозг всё ещё работает на древнем программном обеспечении обнаружения безопасности. Расслабленная еда — одно из редких состояний полного расслабления.",
        levels:{ dopamine:75, serotonin:85, endorphins:65, oxytocin:90 }, delta:{ dopamine:-1, serotonin:2, endorphins:0, oxytocin:2 } },
      { time:"20:00", label:"Вечернее затихание", icon:"🌙", duration:90,
        note:"Приглуши весь свет. Читай что-то физическое и скучное. Серотонин превращается в мелатонин в темноте. Яркие экраны прерывают это. Экран телефона — это рассвет.",
        why:"Дофамин должен опуститься до нуля, чтобы рецепторы сенсибилизировались ночью. Каждый скролл задерживает перезагрузку. Завтрашнее утро решается прямо сейчас.",
        levels:{ dopamine:40, serotonin:80, endorphins:55, oxytocin:80 }, delta:{ dopamine:-2, serotonin:1, endorphins:-1, oxytocin:0 } },
      { time:"21:30", label:"Сон", icon:"😴", duration:480,
        note:"Ночная фабрика. Пока ты спишь, дофаминовые рецепторы множатся и сенсибилизируются. Мало сна — и у них не было времени. Всё кажется серым на следующее утро.",
        why:"Хорошее утро зарабатывается не утром. Оно зарабатывается накануне вечером.",
        levels:{ dopamine:30, serotonin:70, endorphins:40, oxytocin:70 }, delta:{ dopamine:-1, serotonin:0, endorphins:-1, oxytocin:0 } },
    ],
    Tuesday: [
      { time:"06:30", label:"Подъём", icon:"🌅", duration:15,
        note:"Сегодня приоритет серотонина. Вместо погони за пиками дофамина строим пол — тихое ощущение 'всё в порядке' под всем остальным.",
        why:"Серотонин не даёт всплесков — он накапливается. День медленных, ритмичных, спокойных занятий поднимает базовое настроение на несколько дней, а не только сегодня.",
        levels:{ dopamine:42, serotonin:40, endorphins:30, oxytocin:32 }, delta:{ dopamine:0, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"06:45", label:"Солнечный свет — 20 мин", icon:"☀️", duration:20,
        note:"Дополнительные 5 минут сегодня. Встань, обрати лицо к свету, дыши. Это ближайшее к кнопке серотонина, что у нас есть.",
        why:"Свет напрямую стимулирует ядро шва — центр производства серотонина в мозге. Даже пасмурный уличный свет в 100 раз ярче домашнего.",
        levels:{ dopamine:46, serotonin:62, endorphins:33, oxytocin:35 }, delta:{ dopamine:0, serotonin:2, endorphins:0, oxytocin:0 } },
      { time:"07:05", label:"Холодный душ — 90 сек", icon:"🧊", duration:10,
        note:"Сокращён сегодня. Ты всё равно получаешь импульс дофамина и норэпинефрина, но без высокого кортизола. Более мягкий старт держит весь день спокойнее.",
        why:"Полный холодный душ — событие высокого стресса. В день восстановления цель — сенсибилизация, не стимуляция.",
        levels:{ dopamine:60, serotonin:64, endorphins:45, oxytocin:35 }, delta:{ dopamine:1, serotonin:1, endorphins:1, oxytocin:0 } },
      { time:"07:15", label:"Кофе №1", icon:"☕", duration:15,
        note:"Тот же кофе. Но сегодня — топливо для расслабленного утра, не для миссии. Пей медленно.",
        why:"Кофеин в медленный день растягивает спокойный фокус, а не разгоняет в тревогу.",
        levels:{ dopamine:65, serotonin:64, endorphins:45, oxytocin:35 }, delta:{ dopamine:1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"07:30", label:"Мягкий фокус / Чтение", icon:"📚", duration:150,
        note:"Читай, веди дневник, смотри без давления создавать. Без сложных задач сегодня. Острый нож лежит в ножнах — не режет, просто ждёт.",
        why:"Чувствительность дофаминовых рецепторов восстанавливается, когда ты не постоянно их стимулируешь. Более низкая стимуляция сегодня делает интенсивность среды драматически лучше.",
        levels:{ dopamine:58, serotonin:66, endorphins:43, oxytocin:36 }, delta:{ dopamine:-1, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"10:00", label:"Кофе №2", icon:"☕", duration:10,
        note:"Последний. Пей медленно.",
        why:"Последнее кофеиновое окно. После полудня нарушает структуру глубокого сна, и ты почувствуешь это через 48 часов.",
        levels:{ dopamine:62, serotonin:66, endorphins:43, oxytocin:36 }, delta:{ dopamine:1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"10:30", label:"Досуг / Прогулка без цели", icon:"🌿", duration:90,
        note:"Делай что угодно без цели продуктивности — бродить по кварталу, зайти в книжный, сидеть в парке. Главное: без повестки.",
        why:"Неструктурированное время с низкой стимуляцией — именно тогда дофаминовые рецепторы активно апрегулируются. Ты увеличиваешь способность к будущему удовольствию, ничего не делая сейчас.",
        levels:{ dopamine:65, serotonin:70, endorphins:46, oxytocin:48 }, delta:{ dopamine:0, serotonin:1, endorphins:0, oxytocin:1 } },
      { time:"12:00", label:"Обед", icon:"🥗", duration:30,
        note:"Богатый триптофаном. Сэндвич с индейкой, яичный салат, орехи. Кормишь серотониновый конвейер.",
        why:"Триптофан конкурирует с другими аминокислотами за пересечение гематоэнцефалического барьера. Углеводы снижают конкурентов и улучшают усвоение.",
        levels:{ dopamine:62, serotonin:72, endorphins:44, oxytocin:48 }, delta:{ dopamine:-1, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"12:30", label:"Длинный сон — 25 мин", icon:"💤", duration:25,
        note:"25 минут сегодня — интенсивных упражнений впереди нет. Всё равно: поставь будильники. Всё равно: не торгуйся с собой. Сон священен.",
        why:"Немного больше очистки аденозина без риска вялости в малоинтенсивный день.",
        levels:{ dopamine:70, serotonin:74, endorphins:50, oxytocin:48 }, delta:{ dopamine:1, serotonin:1, endorphins:1, oxytocin:0 } },
      { time:"13:30", label:"Пробежка на улице — 50 мин", icon:"🏃", duration:50,
        note:"Разговорный темп — говоришь без одышки. Без наушников 25 минут. Ритмичное движение + фоновый звук — это система доставки серотонина.",
        why:"Ритмичное двустороннее движение напрямую запускает выброс серотонина — именно поэтому ходьба и бег регулировали настроение в каждой человеческой культуре.",
        levels:{ dopamine:74, serotonin:88, endorphins:72, oxytocin:48 }, delta:{ dopamine:1, serotonin:2, endorphins:2, oxytocin:0 } },
      { time:"14:30", label:"Восстановительный дрейф", icon:"🛁", duration:60,
        note:"Серотониновая ванна после пробежки. Тёплый душ, ляг, потянись мягко. Не открывай ноутбук. Система консолидирует достижения.",
        why:"Час после упражнений — это когда гормоны настроения интегрируются. Активность сейчас просто сливает то, что ты накопил.",
        levels:{ dopamine:68, serotonin:86, endorphins:68, oxytocin:58 }, delta:{ dopamine:-1, serotonin:0, endorphins:-1, oxytocin:1 } },
      { time:"15:30", label:"Лёгкое творчество", icon:"🎵", duration:120,
        note:"Что-то, что тебе нравится, без давления быть хорошим. Плохо играй музыку, рисуй, сажай растения. Планка: приятно ли это делать?",
        why:"Творчество без ставок мягко задействует дофамин, не сжигая его. Делать для удовольствия без целей — одно из богатейших состояний настроения.",
        levels:{ dopamine:70, serotonin:84, endorphins:62, oxytocin:58 }, delta:{ dopamine:0, serotonin:0, endorphins:-1, oxytocin:0 } },
      { time:"18:00", label:"Социальное / Связь", icon:"🤝", duration:120,
        note:"Ужин с людьми, долгий звонок, медленная прогулка с кем-то. Меньше перформанса, больше присутствия.",
        why:"Окситоцин потенцирует серотонин — они лучшие друзья. Когда оба высоки одновременно — это нейрохимический эквивалент тёплого, безопасного, довольного вечера.",
        levels:{ dopamine:65, serotonin:88, endorphins:58, oxytocin:85 }, delta:{ dopamine:-1, serotonin:1, endorphins:0, oxytocin:2 } },
      { time:"20:00", label:"Вечернее затихание", icon:"🌙", duration:90,
        note:"Приглуши свет. Серотонин прямо сейчас превращается в мелатонин — темнота это переключатель. Экран телефона — это рассвет.",
        why:"Выработка мелатонина подавляется синим светом. Даже тусклые экраны задерживают засыпание на 60–90 минут.",
        levels:{ dopamine:38, serotonin:82, endorphins:50, oxytocin:78 }, delta:{ dopamine:-2, serotonin:0, endorphins:-1, oxytocin:0 } },
      { time:"21:30", label:"Сон", icon:"😴", duration:480,
        note:"Хороший сон вторника — причина, почему четверг даётся легко. Мозг не даёт преимуществ немедленно — он накапливает их ночью.",
        why:"Восстановление чувствительности рецепторов. Ты спишь свой путь к лучшей пятнице.",
        levels:{ dopamine:28, serotonin:72, endorphins:38, oxytocin:68 }, delta:{ dopamine:-1, serotonin:0, endorphins:-1, oxytocin:0 } },
    ],
    Sunday: [
      { time:"07:00", label:"Поспать подольше", icon:"😴", duration:60,
        note:"Не ставь будильник. Спи, пока не проснёшься сам. Это Закон Воскресной Защиты. Ты активно инвестируешь в понедельник.",
        why:"Дополнительные циклы сна позволяют апрегуляции дофаминовых рецепторов завершиться. Холодный душ в понедельник будет бить электрическим током, если уважить воскресный сон.",
        levels:{ dopamine:30, serotonin:65, endorphins:35, oxytocin:60 }, delta:{ dopamine:1, serotonin:1, endorphins:1, oxytocin:0 } },
      { time:"08:00", label:"Медленное утро", icon:"🌅", duration:60,
        note:"Без холодного душа — максимум тёплый. День сброса кортизола: держать гормоны стресса низкими — это и есть цель.",
        why:"Холодный душ — это всплеск кортизола. В день отдыха хочется, чтобы кортизол был тихим. Пропуск — это протокол, не слабость.",
        levels:{ dopamine:35, serotonin:68, endorphins:38, oxytocin:62 }, delta:{ dopamine:0, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"09:00", label:"Кофе — возможно", icon:"☕", duration:30,
        note:"Одна чашка, медленно, без повестки. Или пропусти совсем. Смысл воскресенья — отсутствие оптимизации.",
        why:"Если тебе нужен кофе, чтобы функционировать в воскресенье — это информация. Базовый уровень нуждается в отдыхе.",
        levels:{ dopamine:42, serotonin:68, endorphins:38, oxytocin:62 }, delta:{ dopamine:0, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"09:30", label:"Сидеть со скукой", icon:"🪑", duration:90,
        note:"Не скролли. Не включай сериал. Сиди в удобном месте и позволь разуму скучать. Он будет сопротивляться. Позволь. Это и есть настоящий протокол.",
        why:"Настоящая скука заставляет дофаминовые рецепторы апрегулироваться в ожидании будущей награды. Дискомфорт — это и есть смысл. Мозг снова голодает.",
        levels:{ dopamine:36, serotonin:66, endorphins:35, oxytocin:60 }, delta:{ dopamine:-1, serotonin:0, endorphins:-1, oxytocin:0 } },
      { time:"11:00", label:"Медленная прогулка", icon:"🚶", duration:45,
        note:"Иди медленно. Без цели. Без подкаста. Только фоновые звуки и то, что делает твой мозг, когда его оставляют в покое.",
        why:"Ритмичное движение добавляет мягкий серотонин. Отсутствие ввода позволяет работать сети пассивного режима — режиму уборки и обработки эмоций.",
        levels:{ dopamine:40, serotonin:72, endorphins:42, oxytocin:62 }, delta:{ dopamine:0, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"12:00", label:"Простой обед", icon:"🍳", duration:45,
        note:"Ничего захватывающего. Яйца, салат, что есть. Не каждый приём пищи должен быть событием — сегодняшний обед это топливо, а не дофамин.",
        why:"Есть ради удовольствия — это дофаминовая активность. Простая еда держит систему тихой.",
        levels:{ dopamine:38, serotonin:72, endorphins:40, oxytocin:62 }, delta:{ dopamine:-1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"13:00", label:"Сон", icon:"💤", duration:25,
        note:"Даже в воскресенье. Сон пересекает все дни. 20–25 минут, два будильника, без исключений.",
        why:"Очистка аденозина всегда полезна. Хороший сон в воскресенье означает настоящую энергию во второй половине дня.",
        levels:{ dopamine:45, serotonin:74, endorphins:46, oxytocin:62 }, delta:{ dopamine:1, serotonin:1, endorphins:1, oxytocin:0 } },
      { time:"13:30", label:"Ещё скука", icon:"🧘", duration:120,
        note:"Инвестиция накапливается. Мозг в режиме низкой стимуляции часами. Он голодает. Пусть голодает сильнее. Понедельник приближается.",
        why:"Длительные периоды низкого дофамина дают самую сильную апрегуляцию рецепторов. Два часа намеренной скуки в воскресенье — причина, почему понедельное утро чувствуется как суперсила.",
        levels:{ dopamine:40, serotonin:72, endorphins:42, oxytocin:60 }, delta:{ dopamine:-1, serotonin:0, endorphins:0, oxytocin:0 } },
      { time:"15:30", label:"Лёгкое чтение / Подкаст", icon:"📻", duration:120,
        note:"Теперь можно что-то пассивное. Подкаст, книга, документальный фильм. Отличие от бесконечной ленты: у него есть начало, середина и конец.",
        why:"Бесконечный скролл разработан, чтобы раз за разом стимулировать дофамин без конечной точки. Конечный контент позволяет дофамину включиться один раз и отдохнуть.",
        levels:{ dopamine:44, serotonin:74, endorphins:44, oxytocin:62 }, delta:{ dopamine:0, serotonin:1, endorphins:0, oxytocin:0 } },
      { time:"18:00", label:"Тихий ужин", icon:"🍲", duration:90,
        note:"Небольшая компания или в одиночку. Спокойно, тепло, без спешки. Не вечеринка — посадочная полоса. Окситоцин от безопасной связи — финальный аккорд воскресенья.",
        why:"Окситоцин в конце дня соединяется с остаточным серотонином и создаёт ощущение 'всё хорошо', позволяющее заснуть без тревожных мыслей.",
        levels:{ dopamine:42, serotonin:76, endorphins:42, oxytocin:72 }, delta:{ dopamine:0, serotonin:1, endorphins:0, oxytocin:1 } },
      { time:"19:30", label:"Ранний вечер", icon:"🌙", duration:120,
        note:"Самый ранний отбой за неделю. Приглуши всё. Читай что-нибудь по-настоящему скучное. Цель: заснуть к 21:30.",
        why:"Воскресный сон — самый важный сон недели. Холодный душ понедельника будет бить током или ощущаться как наказание — это решается прямо сейчас.",
        levels:{ dopamine:32, serotonin:74, endorphins:38, oxytocin:68 }, delta:{ dopamine:-1, serotonin:0, endorphins:-1, oxytocin:0 } },
      { time:"21:30", label:"Сон — Инвестиция", icon:"💎", duration:540,
        note:"Весь воскресный протокол — это механизм доставки этого сна. Рецепторы апрегулированы. Аденозин очищен. Кортизол тихий. Завтрашний дофамин будет лучшим за неделю.",
        why:"Воскресная скука + хороший сон = самый чувствительный к дофамину понедельник возможен. Вот как выглядят сложные проценты.",
        levels:{ dopamine:25, serotonin:70, endorphins:35, oxytocin:65 }, delta:{ dopamine:2, serotonin:1, endorphins:2, oxytocin:1 } },
    ],
  },
};

// Fill missing days with seeded variation
const DAY_KEYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
["en","ru"].forEach(lang => {
  ["Wednesday","Thursday","Friday","Saturday"].forEach(day => {
    const seed = day.charCodeAt(0);
    DAYS_DATA[lang][day] = DAYS_DATA[lang].Monday.map((a,i) => ({
      ...a,
      levels:{
        dopamine:   Math.min(99,Math.max(22, a.levels.dopamine   + ((seed*(i+1))%15)-7)),
        serotonin:  Math.min(99,Math.max(22, a.levels.serotonin  + ((seed*(i+2))%13)-6)),
        endorphins: Math.min(99,Math.max(22, a.levels.endorphins + ((seed*(i+3))%17)-8)),
        oxytocin:   Math.min(99,Math.max(22, a.levels.oxytocin   + ((seed*(i+4))%11)-5)),
      },
    }));
  });
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
function happinessScore(levels) {
  return Math.round(levels.serotonin*0.30 + levels.oxytocin*0.30 + levels.dopamine*0.25 + levels.endorphins*0.15);
}

// ─── Arc Gauge ────────────────────────────────────────────────────────────────
function Arc({ nt, value, lang }) {
  const m = NT_META_LANG[lang][nt];
  const r=44,cx=60,cy=62,startA=-215,endA=35,totalDeg=endA-startA;
  const toRad = d => d*Math.PI/180;
  const pt = (a,rad) => ({ x:cx+rad*Math.cos(toRad(a)), y:cy+rad*Math.sin(toRad(a)) });
  const arc = (s,e,rad) => {
    const sp=pt(s,rad),ep=pt(e,rad);
    return `M ${sp.x} ${sp.y} A ${rad} ${rad} 0 ${e-s>180?1:0} 1 ${ep.x} ${ep.y}`;
  };
  const fillEnd = startA + totalDeg*(value/100);
  const glow = value<35?COLORS.muted:value<65?m.color+"aa":m.color;
  return (
    <svg width={130} height={130} viewBox="0 0 120 128" style={{ overflow:"visible" }}>
      <defs>
        <filter id={`g${nt}${lang}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <path d={arc(startA,endA,r)} fill="none" stroke={COLORS.border} strokeWidth="8" strokeLinecap="round"/>
      {value>1 && (
        <path d={arc(startA,fillEnd,r)} fill="none" stroke={glow} strokeWidth="8"
          strokeLinecap="round" filter={value>55?`url(#g${nt}${lang})`:undefined}
          style={{ transition:"all 0.75s cubic-bezier(0.34,1.56,0.64,1)" }}/>
      )}
      {[0,25,50,75,100].map(p=>{
        const a=startA+totalDeg*(p/100),i=pt(a,r-7),o=pt(a,r+1);
        return <line key={p} x1={i.x} y1={i.y} x2={o.x} y2={o.y} stroke={COLORS.border} strokeWidth="1.5"/>;
      })}
      <text x={cx} y={cy+2} textAnchor="middle" dominantBaseline="middle"
        fill={glow} fontSize="20" fontWeight="700" fontFamily="'JetBrains Mono',monospace"
        style={{ transition:"fill 0.5s" }}>{value}</text>
      <text x={cx} y={cy+18} textAnchor="middle" fill={COLORS.muted} fontSize="9" fontFamily="monospace">/100</text>
      <text x={cx} y={116} textAnchor="middle" fill={m.color} fontSize="8.5"
        fontWeight="600" fontFamily="monospace" letterSpacing="1.2">{m.label.toUpperCase()}</text>
    </svg>
  );
}

// ─── Delta Arrow ──────────────────────────────────────────────────────────────
function Arrow({ d, size=14 }) {
  const map={"2":["⬆⬆","#22c55e","700"],"1":["⬆","#86efac","400"],"0":["→",COLORS.muted,"400"],"-1":["⬇","#fca5a5","400"],"-2":["⬇⬇","#ef4444","700"]};
  const [s,c,w]=map[String(d)]??["?",COLORS.muted,"400"];
  return <span style={{ color:c,fontSize:size,fontWeight:w }}>{s}</span>;
}

// ─── Happiness Graph ──────────────────────────────────────────────────────────
function HappinessGraph({ activities, activeIdx, onSelect, strings }) {
  const data = activities.map((a,i) => ({
    name:a.time, label:a.label, idx:i,
    happiness:happinessScore(a.levels), ...a.levels,
  }));
  const CustomDot = ({ cx,cy,index }) => index!==activeIdx?null:(
    <g><circle cx={cx} cy={cy} r={9} fill={COLORS.happiness} opacity={0.2}/>
    <circle cx={cx} cy={cy} r={5} fill={COLORS.happiness}/></g>
  );
  const Tip = ({ active, payload }) => {
    if (!active||!payload?.length) return null;
    const d=payload[0].payload;
    return (
      <div style={{ background:COLORS.surface,border:`1px solid ${COLORS.border}`,borderRadius:8,padding:"10px 14px",fontSize:11,fontFamily:"monospace" }}>
        <div style={{ color:COLORS.happiness,fontWeight:700,marginBottom:4 }}>✨ {d.happiness} {strings.happiness.toLowerCase()}</div>
        <div style={{ color:COLORS.text,marginBottom:6 }}>{d.name} · {d.label}</div>
      </div>
    );
  };
  return (
    <div style={{ background:COLORS.surface,border:`1px solid ${COLORS.border}`,borderRadius:14,padding:"16px 6px 8px",marginBottom:20 }}>
      <div style={{ paddingLeft:16,marginBottom:8 }}>
        <div style={{ fontSize:11,color:COLORS.muted,letterSpacing:2 }}>{strings.graphTitle}</div>
        <div style={{ fontSize:10,color:COLORS.muted,marginTop:2 }}>{strings.graphSubtitle}</div>
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <AreaChart data={data} margin={{ top:10,right:20,left:0,bottom:0 }}
          onClick={e=>e?.activePayload&&onSelect(e.activePayload[0].payload.idx)}>
          <defs>
            <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.happiness} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={COLORS.happiness} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis dataKey="name" tick={{ fill:COLORS.muted,fontSize:9,fontFamily:"monospace" }} axisLine={false} tickLine={false}/>
          <YAxis domain={[20,100]} tick={{ fill:COLORS.muted,fontSize:9 }} axisLine={false} tickLine={false} width={26}/>
          <Tooltip content={<Tip/>}/>
          <ReferenceLine y={75} stroke="#22c55e" strokeDasharray="3 3" strokeOpacity={0.35}
            label={{ value:strings.refLineThriving,fill:"#22c55e",fontSize:9,dx:4 }}/>
          <ReferenceLine y={55} stroke={COLORS.muted} strokeDasharray="3 3" strokeOpacity={0.3}
            label={{ value:strings.refLineOkay,fill:COLORS.muted,fontSize:9,dx:4 }}/>
          <Area type="monotone" dataKey="happiness" stroke={COLORS.happiness} strokeWidth={2.5}
            fill="url(#hg)" dot={<CustomDot/>} activeDot={{ r:5,fill:COLORS.happiness }}
            style={{ cursor:"pointer" }}/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── NT Info Panel ────────────────────────────────────────────────────────────
function NTPanel({ nt, lang }) {
  const m=NT_META_LANG[lang][nt];
  return (
    <div style={{ background:COLORS.card,border:`1px solid ${m.color}33`,borderRadius:10,padding:"12px 14px",flex:"1 1 200px",minWidth:200 }}>
      <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:6 }}>
        <span style={{ fontSize:20 }}>{m.emoji}</span>
        <div>
          <div style={{ color:m.color,fontWeight:700,fontSize:12 }}>{m.label}</div>
          <div style={{ color:COLORS.muted,fontSize:10 }}>{m.tagline}</div>
        </div>
      </div>
      <div style={{ color:COLORS.text,fontSize:11,lineHeight:1.65,marginBottom:8 }}>{m.desc}</div>
      <div style={{ marginBottom:8 }}>
        {m.examples.map((ex,i)=>(
          <div key={i} style={{ display:"flex",gap:6,alignItems:"flex-start",marginBottom:2 }}>
            <span style={{ color:m.color,fontSize:10,marginTop:1 }}>→</span>
            <span style={{ color:COLORS.muted,fontSize:10 }}>{ex}</span>
          </div>
        ))}
      </div>
      <div style={{ color:"#ef444488",fontSize:10,borderTop:`1px solid ${COLORS.border}`,paddingTop:6 }}>⚠ {m.warning}</div>
    </div>
  );
}

// ─── Activity Card ────────────────────────────────────────────────────────────
function ActivityCard({ activity, isActive, onClick, lang }) {
  const hs=happinessScore(activity.levels);
  const NTM=NT_META_LANG[lang];
  return (
    <div onClick={onClick} style={{
      minWidth:155,maxWidth:155,flexShrink:0,
      background:isActive?"#111e35":COLORS.surface,
      border:`1px solid ${isActive?"#2a4a7a":COLORS.border}`,
      borderRadius:12,padding:"12px",cursor:"pointer",
      boxShadow:isActive?"0 0 18px #1a3a6a60":"none",
      transition:"all 0.2s",position:"relative",
    }}>
      {isActive&&<div style={{ position:"absolute",top:0,left:0,right:0,height:2,borderRadius:"12px 12px 0 0",
        background:`linear-gradient(90deg,transparent,${COLORS.happiness},transparent)` }}/>}
      <div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:5 }}>
        <span style={{ fontSize:16 }}>{activity.icon}</span>
        <span style={{ color:COLORS.muted,fontSize:10,fontFamily:"monospace" }}>{activity.time}</span>
      </div>
      <div style={{ color:COLORS.text,fontSize:11,fontWeight:600,lineHeight:1.3,marginBottom:7 }}>{activity.label}</div>
      {Object.keys(NTM).map(nt=>(
        <div key={nt} style={{ display:"flex",alignItems:"center",gap:4,marginBottom:3 }}>
          <div style={{ width:5,height:5,borderRadius:"50%",background:NTM[nt].color,flexShrink:0 }}/>
          <div style={{ flex:1,height:3,borderRadius:2,background:COLORS.border,overflow:"hidden" }}>
            <div style={{ width:`${activity.levels[nt]}%`,height:"100%",background:NTM[nt].color,transition:"width 0.5s",opacity:0.85 }}/>
          </div>
          <Arrow d={activity.delta[nt]} size={11}/>
        </div>
      ))}
      <div style={{ textAlign:"right",marginTop:5,fontSize:10,fontWeight:700,
        color:hs>70?COLORS.happiness:hs>50?"#94a3b8":COLORS.muted }}>✨{hs}</div>
    </div>
  );
}

// ─── Language Toggle ──────────────────────────────────────────────────────────
function LangToggle({ lang, setLang }) {
  return (
    <div style={{ display:"flex",alignItems:"center",gap:0,borderRadius:8,overflow:"hidden",
      border:`1px solid ${COLORS.border}`,flexShrink:0 }}>
      {["en","ru"].map(l=>(
        <button key={l} onClick={()=>setLang(l)} style={{
          background:lang===l?"#1a3060":"transparent",
          border:"none",padding:"5px 12px",
          color:lang===l?"#93c5fd":COLORS.muted,
          cursor:"pointer",fontSize:11,fontFamily:"monospace",fontWeight:lang===l?700:400,
          transition:"all 0.2s",letterSpacing:1,
        }}>{l.toUpperCase()}</button>
      ))}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function NeuroProtocol() {
  const [lang, setLang] = useState("en");
  const [day, setDay] = useState("Monday");
  const [idx, setIdx] = useState(0);
  const [levels, setLevels] = useState(DAYS_DATA.en.Monday[0].levels);
  const [showGuide, setShowGuide] = useState(false);
  const scrollRef = useRef(null);

  const S = STRINGS[lang];
  const NT_META = NT_META_LANG[lang];
  const DAY_THEMES = DAY_THEMES_LANG[lang];
  const activities = DAYS_DATA[lang][day];

  useEffect(() => {
    setIdx(0);
    setLevels(DAYS_DATA[lang][day][0].levels);
  }, [day, lang]);

  const select = i => {
    setIdx(i);
    setLevels(activities[i].levels);
    scrollRef.current?.children[i]?.scrollIntoView({ behavior:"smooth",inline:"center",block:"nearest" });
  };

  const act = activities[idx];
  const hs = happinessScore(levels);
  const hsColor = hs>75?"#22c55e":hs>60?COLORS.happiness:hs>45?"#f97316":"#ef4444";
  const hsLabel = hs>75?S.thriving:hs>60?S.good:hs>45?S.okay:S.rough;

  return (
    <div style={{ background:COLORS.bg,minHeight:"100vh",fontFamily:"'JetBrains Mono','Fira Code',monospace",color:COLORS.text,padding:"20px 16px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;600;700&display=swap');
        ::-webkit-scrollbar{height:4px;background:#080c14}
        ::-webkit-scrollbar-thumb{background:#1a2535;border-radius:4px}
      `}</style>

      {/* Header */}
      <div style={{ textAlign:"center",marginBottom:18,position:"relative" }}>
        <div style={{ position:"absolute",right:0,top:0 }}>
          <LangToggle lang={lang} setLang={setLang}/>
        </div>
        <div style={{ fontSize:10,letterSpacing:4,color:COLORS.muted,marginBottom:4 }}>{S.subtitle}</div>
        <h1 style={{ fontSize:"clamp(18px,4vw,28px)",fontWeight:700,margin:0,letterSpacing:1,
          background:`linear-gradient(135deg,${COLORS.dopamine},${COLORS.serotonin})`,
          WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" }}>{S.title}</h1>
        <div style={{ fontSize:10,color:COLORS.muted,marginTop:3 }}>{S.tagline}</div>
      </div>

      {/* Day selector */}
      <div style={{ display:"flex",gap:6,justifyContent:"center",flexWrap:"wrap",marginBottom:14 }}>
        {DAY_KEYS.map(d=>{
          const active=day===d, t=DAY_THEMES[d];
          return (
            <button key={d} onClick={()=>setDay(d)} style={{
              background:active?t.color+"22":"transparent",
              border:`1px solid ${active?t.color+"88":COLORS.border}`,
              borderRadius:8,padding:"5px 10px",
              color:active?t.color:COLORS.muted,
              cursor:"pointer",fontSize:10,fontFamily:"monospace",transition:"all 0.2s",
            }}>{t.emoji} {DAY_SHORT[lang][d]}</button>
          );
        })}
      </div>

      {/* Day banner */}
      <div style={{ textAlign:"center",marginBottom:18 }}>
        <span style={{ background:COLORS.surface,border:`1px solid ${COLORS.border}`,
          borderRadius:10,padding:"7px 18px",fontSize:12,color:DAY_THEMES[day].color,fontWeight:600 }}>
          {DAY_THEMES[day].emoji} {DAY_THEMES[day].label}
        </span>
      </div>

      {/* Gauges + Happiness */}
      <div style={{ display:"flex",flexWrap:"wrap",justifyContent:"center",alignItems:"center",gap:10,marginBottom:22 }}>
        {Object.keys(NT_META).map(nt=>(
          <div key={nt} style={{ background:COLORS.surface,border:`1px solid ${COLORS.border}`,
            borderRadius:14,padding:"12px 10px",textAlign:"center",
            display:"flex",flexDirection:"column",alignItems:"center",gap:2 }}>
            <Arc nt={nt} value={levels[nt]} lang={lang}/>
            <div style={{ display:"flex",alignItems:"center",gap:4,marginTop:2 }}>
              <Arrow d={act.delta[nt]}/>
              <span style={{ fontSize:9,color:COLORS.muted }}>{S.deltaLabels[String(act.delta[nt])]}</span>
            </div>
          </div>
        ))}
        <div style={{ background:COLORS.surface,border:`2px solid ${COLORS.happiness}55`,
          borderRadius:14,padding:"16px 18px",textAlign:"center",
          display:"flex",flexDirection:"column",alignItems:"center",gap:4,minWidth:110 }}>
          <div style={{ fontSize:32 }}>✨</div>
          <div style={{ fontSize:36,fontWeight:700,fontFamily:"monospace",color:hsColor,transition:"color 0.5s",lineHeight:1 }}>{hs}</div>
          <div style={{ fontSize:9,color:COLORS.muted,letterSpacing:1 }}>{S.happiness}</div>
          <div style={{ fontSize:9,color:COLORS.muted }}>{S.potential}</div>
          <div style={{ fontSize:10,fontWeight:700,color:hsColor,marginTop:2 }}>{hsLabel}</div>
        </div>
      </div>

      {/* Graph */}
      <div style={{ maxWidth:720,margin:"0 auto 18px" }}>
        <HappinessGraph activities={activities} activeIdx={idx} onSelect={select} strings={S}/>
      </div>

      {/* Activity detail */}
      <div style={{ background:COLORS.surface,border:`1px solid #2a4a7a`,
        borderRadius:14,padding:"14px 18px",maxWidth:720,margin:"0 auto 16px" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:10 }}>
          <span style={{ fontSize:22 }}>{act.icon}</span>
          <div>
            <div style={{ fontWeight:700,color:"#e2e8f0",fontSize:13 }}>{act.label}</div>
            <div style={{ color:COLORS.muted,fontSize:10 }}>{act.time} · {act.duration} {S.min} · ✨{happinessScore(act.levels)}</div>
          </div>
        </div>
        <div style={{ color:"#94a3b8",fontSize:11,lineHeight:1.7,borderLeft:`2px solid #2a4a7a`,paddingLeft:12,marginBottom:10 }}>
          {act.note}
        </div>
        <div style={{ borderTop:`1px solid ${COLORS.border}`,paddingTop:10 }}>
          <div style={{ fontSize:10,color:COLORS.muted,letterSpacing:1,marginBottom:4 }}>{S.whyLabel}</div>
          <div style={{ color:"#64748b",fontSize:10.5,lineHeight:1.65 }}>{act.why}</div>
        </div>
      </div>

      {/* Timeline */}
      <div style={{ maxWidth:720,margin:"0 auto 18px" }}>
        <div style={{ fontSize:10,color:COLORS.muted,letterSpacing:2,marginBottom:8,paddingLeft:2 }}>{S.scrollHint}</div>
        <div ref={scrollRef} style={{ display:"flex",gap:8,overflowX:"auto",paddingBottom:10 }}>
          {activities.map((a,i)=>(
            <ActivityCard key={i} activity={a} isActive={i===idx} onClick={()=>select(i)} lang={lang}/>
          ))}
        </div>
      </div>

      {/* NT Guide */}
      <div style={{ maxWidth:720,margin:"0 auto 22px" }}>
        <button onClick={()=>setShowGuide(v=>!v)} style={{
          background:"transparent",border:`1px solid ${COLORS.border}`,borderRadius:8,
          padding:"7px 14px",color:COLORS.muted,cursor:"pointer",fontSize:10,
          fontFamily:"monospace",width:"100%",letterSpacing:1,
        }}>{S.guideBtn(showGuide)}</button>
        {showGuide&&(
          <div style={{ display:"flex",flexWrap:"wrap",gap:10,marginTop:10 }}>
            {Object.keys(NT_META).map(nt=><NTPanel key={nt} nt={nt} lang={lang}/>)}
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{ display:"flex",flexWrap:"wrap",gap:10,justifyContent:"center",fontSize:10,color:COLORS.muted,marginBottom:8 }}>
        {S.legend.map(s=><span key={s}>{s}</span>)}
        <span style={{ color:COLORS.border }}>|</span>
        {Object.keys(NT_META).map(nt=>(
          <span key={nt} style={{ display:"flex",alignItems:"center",gap:4 }}>
            <span style={{ width:7,height:7,borderRadius:"50%",background:NT_META[nt].color,display:"inline-block" }}/>
            {NT_META[nt].label}
          </span>
        ))}
      </div>
      <div style={{ textAlign:"center",fontSize:10,color:"#1e2a3a",marginTop:6 }}>{S.disclaimer}</div>
    </div>
  );
}
