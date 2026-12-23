const $ = (id) => document.getElementById(id),
  esc = (v) =>
    String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  range = (n) => Array.from({ length: n }, (_, i) => i),
  shuffle = (a) =>
    a
      .map((x) => [Math.random(), x])
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1]),
  dayms = 86400000;
let db = { users: [{}, {}, {}], reports: {}, who: 0, en: true },
  volatile = false;
try {
  db = JSON.parse(localStorage.lexoraPublic1 || "null") || db;
} catch {
  volatile = true;
}
let u,
  words,
  view = 0,
  d = 0,
  mode = "all",
  cat = "",
  search = "",
  pos = 0,
  deck = [],
  queue = [],
  at = 0,
  score = 0,
  miss = false,
  kind = 0,
  course = false,
  tm,
  timer,
  attempt = 0;
const T = (a, b) => (db.en ? b : a),
  N = (i) =>
    T(
      ["زبان‌آموز ۱", "زبان‌آموز ۲", "زبان‌آموز ۳"][i],
      ["Learner1", "Learner2", "Learner3"][i],
    ),
  btn = (a, f, c = "") =>
    '<button class="' + c + '" onclick="' + f + '">' + a + "</button>",
  sel = (items, v, f) =>
    '<select onchange="' +
    f +
    '">' +
    items
      .map(
        ([x, n]) =>
          '<option value="' +
          esc(x) +
          '" ' +
          (x == v ? "selected" : "") +
          ">" +
          esc(n) +
          "</option>",
      )
      .join("") +
    "</select>",
  pill = (x) => "<span class=pill>" + esc(x) + "</span>",
  bar = (v, n) =>
    '<div class=bar><i style="width:' + (100 * v) / n + '%"></i></div>',
  box = (x) => "<section>" + x + "</section>",
  row = (x) => "<div class=row>" + x + "</div>",
  en = (x) => "<div class=en>" + esc(x) + "</div>";
function toast(s) {
  $("note").textContent = s;
  clearTimeout(tm);
  tm = setTimeout(() => ($("note").textContent = ""), 3000);
}
function save() {
  try {
    localStorage.lexoraPublic1 = JSON.stringify(db);
  } catch {
    volatile = true;
    toast(T("ذخیره نشد، پشتیبان بگیر", "Storage unavailable. Export backup."));
  }
}
function init() {
  u = db.users[db.who];
  for (let k of ["days", "stats", "tags", "edits", "logs", "units"])
    u[k] ??= {};
  u.add ??= [];
  words = C.concat(u.add).map((w, i) => u.edits[i] || w);
  d = today();
  cat = search = "";
  mode = "all";
  kind = 0;
  save();
  go(0);
}
function localDay() {
  let t = new Date();
  return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
}
function today() {
  u.start ??= localDay();
  let t = new Date();
  return Math.max(
    0,
    Math.min(
      45,
      Math.floor(
        (Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - u.start) /
          dayms,
      ),
    ),
  );
}
function date(i) {
  return new Date(u.start + dayms * i).toLocaleDateString(
    db.en ? "en-GB" : "fa-IR",
    { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" },
  );
}
const labels = () =>
  T(
    ["روز من", "تقویم", "واژه‌ها", "آزمون", "گروه"],
    ["Today", "Plan", "Words", "Quiz", "Team"],
  );
function screen(s) {
  document.documentElement.dir = db.en ? "ltr" : "rtl";
  document.documentElement.lang = db.en ? "en" : "fa";
  $("head").innerHTML =
    "<strong dir=ltr>◒ Lexora</strong>" +
    row(
      sel(
        range(3).map((i) => [i, N(i)]),
        db.who,
        "db.who=+this.value;init()",
      ) + btn(T("EN", "فا"), "db.en=!db.en;save();go(view)"),
    );
  $("nav").innerHTML = labels()
    .map((x, i) => btn(x, "go(" + i + ")", view === i ? "on" : ""))
    .join("");
  $("main").innerHTML =
    (volatile
      ? "<article class=bad>" +
        T(
          "حافظه در دسترس نیست. قبل از خروج پشتیبان بگیر.",
          "Storage unavailable. Back up before leaving.",
        ) +
        "</article>"
      : "") + s;
  window.scrollTo(0, 0);
}
function go(i) {
  clearInterval(timer);
  view = i;
  [home, plan, vocab, quiz, team][i]();
}
const topics = [
    "Relationships",
    "Places and buildings",
    "Education and employment",
    "Food and drink",
    "Consumerism",
    "Leisure time",
    "Fame and the media",
    "Natural world",
  ],
  classdays = [],
  mock = [6, 13, 20, 27, 34, 41, 44];
const day = (i) => (u.days[i] ??= {}),
  topic = (i) => Math.min(7, Math.floor(i / 5)),
  skills = ["Vocabulary", "Grammar", "Reading", "Writing", "Speaking"],
  done = (i) => skills.filter((k) => u.days[i]?.[k]).length,
  complete = () => range(46).filter((i) => done(i) == 5).length;
function refs(i) {
  return [
    [
      G[i % 38][0],
      T(
        "با این ساختار سه جمله بساز.",
        "Use this structure in three sentences.",
      ),
    ],
    [
      topics[topic(i)] + " · " + (i + 1),
      T(
        "دو واژه را در پاسخ گفتاری به کار ببر.",
        "Use two new words in your spoken answer.",
      ),
    ],
  ];
}
function plan() {
  let late = range(today()).filter((i) => done(i) < 5);
  screen(
    "<h2>" +
      T("تقویم و جبران", "Calendar & catch-up") +
      "</h2>" +
      T("هر روز باز می‌ماند.", "Days stay open.") +
      box(
        T("روزهای ناتمام قبلی", "Earlier unfinished days") +
          " · " +
          late.length +
          " " +
          (late.length
            ? btn(
                T("جبران اولین روز", "Catch up"),
                "d=" + late[0] + ";go(0)",
                "go",
              )
            : ""),
      ) +
      "<div class=grid>" +
      range(46)
        .map(
          (i) =>
            "<article><small>" +
            date(i) +
            " · " +
            done(i) +
            "/5</small><br>" +
            btn(
              i +
                1 +
                " · " +
                (mock.includes(i)
                  ? "Mock"
                  : i >= 40
                    ? "Review"
                    : topics[topic(i)]),
              "d=" + i + ";go(0)",
              i === today() ? "on" : "",
            ) +
            "</article>",
        )
        .join("") +
      "</div>",
  );
}
function home() {
  let a = day(d),
    t = topic(d),
    g = G[d % 38],
    m = mock.includes(d),
    k = classdays.includes(d),
    r = refs(d),
    tasks = skills
      .map((s, i) =>
        btn((a[s] ? "✓ " : "") + s, "work(" + i + ")", a[s] ? "ok" : ""),
      )
      .join("");
  screen(
    "<section class=hero><small>LEXORA · 46 DAYS　•　" +
      date(d) +
      "</small><h1>" +
      N(db.who) +
      " · " +
      T("روز ", "Day ") +
      (d + 1) +
      " / 46</h1>" +
      en(d >= 40 ? "Final review" : topics[t]) +
      bar(done(d), 5) +
      row(
        btn(
          T("ادامهٔ تمرین", "Continue"),
          "work(" +
            Math.max(
              0,
              skills.findIndex((s) => !a[s]),
            ) +
            ")",
        ) +
          btn(T("امروز", "Today"), "d=today();home()") +
          btn(T("روز بعد", "Next"), "d=(d+1)%46;home()"),
      ) +
      "</section>" +
      box(
        pill(
          d === 0
            ? T("سنجش اولیه", "Baseline")
            : m
              ? T("آزمون دوره‌ای", "Checkpoint")
              : k
                ? T("روز کلاس", "Class day")
                : T("مطالعهٔ مستقل", "Independent practice"),
        ) +
          " " +
          sel(
            [25, 60, 120].map((x) => [x, x + T(" دقیقه", " min")]),
            a.time || (k ? 25 : m ? 120 : 60),
            "day(d).time=+this.value;save();home()",
          ) +
          "<p>" +
          T("دقیقه به ترتیب مهارت‌ها", "Minutes in skill order") +
          " · " +
          {
            25: "5 / 5 / 5 / 5 / 5",
            60: "10 / 10 / 15 / 15 / 10",
            120: "20 / 20 / 25 / 35 / 20",
          }[a.time || (k ? 25 : m ? 120 : 60)] +
          "</p>" +
          row(tasks) +
          (a.result ? "<p>" + esc(a.result) + "</p>" : "") +
          (m
            ? "<p>" +
              T(
                "کتاب بسته، سپس تصحیح با کلید. آزمون تمرینی است و نمرهٔ رسمی ندارد.",
                "Closed book, then check the key. Practice only.",
              ) +
              "</p>"
            : "") +
          btn(T("مرور اشتباهات", "Error review"), "view=3;begin(true)"),
      ) +
      "<details><summary>" +
      T("منابع و پیگیری درس‌ها", "Sources and coverage") +
      " · " +
      r.filter(([x]) => u.units[x]).length +
      "/" +
      r.length +
      "</summary>" +
      T(
        "برنامهٔ پیشنهادی مستقل از ترتیب کلاس. موارد آشنا را سریع بسنج و بقیه را کامل بخوان.",
        "Independent sequence. Test familiar topics and study gaps.",
      ) +
      r
        .map(
          ([x, y], i) =>
            "<article>" +
            en(x) +
            esc(y) +
            "<br>" +
            btn(
              u.units[x]
                ? "✓ " + T("انجام شد", "Done")
                : T("ثبت مطالعه", "Mark studied"),
              "unit(" + i + ",this)",
            ) +
            "</article>",
        )
        .join("") +
      "</details>" +
      box(
        pill(d < 24 ? T("مرور", "Review") : T("آموزش", "Learn")) +
          " " +
          g[0] +
          (m || d === 0
            ? ""
            : "<p>" +
              g[db.en ? 6 : 5] +
              "</p>" +
              en(g[1].replace("___", g[2]))) +
          btn(T("آزمون روز", "Daily test"), "work(1)"),
      ) +
      "<details><summary>" +
      T("راهنمای کار", "How it works") +
      "</summary>" +
      T(
        "هر نفر نام خودش را انتخاب کند. پنج مهارت را جداگانه انجام بده. تقویم برای جبران باز است. شب از گروه، گزارش و پشتیبان بگیر. پاک کردن داده‌های مرورگر یا جابه‌جایی فایل ممکن است سابقه را از دسترس خارج کند.",
        "Pick your name. Complete five activities, catch up in Plan and export a nightly report and backup in Team. Moving the file or clearing storage may hide progress.",
      ) +
      "</details>",
  );
}
function unit(i, b) {
  let x = refs(d)[i][0];
  u.units[x] = !u.units[x];
  save();
  home();
  document.querySelector("details").open = true;
}
const passages = [
  [
    "A community centre paired teenagers with older residents. At first, staff chose pairs by age alone. Several pairs had little to discuss, so volunteers began matching people by shared interests. Attendance rose, although the number of volunteers remained unchanged. The team has yet to measure the effect on loneliness.",
    "The centre changed how it matched people.",
    "True",
    "Shared interests replaced age alone.",
    "More volunteers joined the scheme.",
    "False",
    "Volunteer numbers stayed the same.",
    "a relative you admire",
    "Should families or communities care for older people?",
    "Family visits",
  ],
  [
    "A city converted an empty bank into a library. Residents had asked for a garden, but the soil was unsuitable. The building retained its original windows and gained a reading room. A café may open next year if funding is approved. The council has released no figures for visitor numbers.",
    "The café already serves readers.",
    "False",
    "It may open next year.",
    "Most visitors walk to the library.",
    "Not Given",
    "No travel data are reported.",
    "a public building you use",
    "Should cities restore old buildings or replace them?",
    "Library visits",
  ],
  [
    "An engineering course introduced paid placements in its second year. Students could opt out and complete a research project instead. Most chose placements, citing financial pressure. Employers rated communication highly, but the college did not compare salaries after graduation.",
    "Graduates earned more than before.",
    "Not Given",
    "Pay after graduation was not compared.",
    "Students could choose research instead of work.",
    "True",
    "A research project was an alternative.",
    "a useful skill you learned",
    "Should practical work be compulsory at university?",
    "Placement applications",
  ],
  [
    "A school moved fruit nearer the entrance to its dining hall. Fruit sales doubled during the first week and then fell slightly. Prices were held constant. A second school tried the layout in winter, when fresh fruit was scarce, and reported no change. Neither school recorded how much food was wasted.",
    "The first school lowered its prices.",
    "False",
    "Prices were held constant.",
    "The second school saw no change in sales.",
    "True",
    "The winter trial reported no change.",
    "a meal you remember",
    "Who should teach children to eat well?",
    "Fruit sales",
  ],
  [
    "A repair shop began offering free workshops on Fridays. Participants brought broken household items and learned to fix them. The owner expected sales of tools to rise. In fact, customers borrowed more tools but bought no more than before. Several visitors requested a weekend class.",
    "Tool sales rose after the workshops began.",
    "False",
    "Borrowing rose, purchases did not.",
    "A Saturday class has been scheduled.",
    "Not Given",
    "A request is mentioned but no decision.",
    "something you repaired",
    "Should manufacturers pay for repairs?",
    "Tool loans",
  ],
  [
    "A park offered morning walks and evening cycling sessions. The walks attracted more beginners, while experienced cyclists tended to join the evening group. Both activities were free for the first month. When fees were introduced, attendance declined only among cyclists.",
    "Walkers kept attending after charges began.",
    "True",
    "Only cycling attendance fell.",
    "Cycling sessions lasted longer than walks.",
    "Not Given",
    "Session length is not mentioned.",
    "a hobby you would like to try",
    "Should councils provide free sports facilities?",
    "Park visits",
  ],
  [
    "A newspaper tested two versions of the same story. One used a dramatic headline and attracted more clicks. Readers of the other version spent longer on the page. Neither version named the author. The editors chose the less dramatic headline for the printed edition.",
    "The printed story used the more dramatic title.",
    "False",
    "Editors chose the less dramatic version.",
    "Both versions omitted the author’s name.",
    "True",
    "Neither named the writer.",
    "a news story you followed",
    "Do online platforms have a duty to check facts?",
    "Article views",
  ],
  [
    "Researchers planted trees beside a stream to provide shade. Two summers later, water temperatures at the site were lower than upstream. However, a new dam had also altered the flow. The team cautioned against attributing the entire change to the trees.",
    "The researchers proved trees alone caused the change.",
    "False",
    "A dam also changed the flow.",
    "Local residents paid for the trees.",
    "Not Given",
    "The passage does not discuss funding.",
    "a natural place you value",
    "Should development be limited near rivers?",
    "Tree plantings",
  ],
];
const dataSets = [
  [
    "family meals",
    "parents",
    "weekend lunches",
    "a shared kitchen",
    "relatives",
    "weekly calls",
  ],
  [
    "library visits",
    "commuters",
    "evening tours",
    "a study area",
    "residents",
    "guided walks",
  ],
  [
    "course enrolments",
    "graduates",
    "job interviews",
    "a careers office",
    "students",
    "work placements",
  ],
  [
    "vegetable orders",
    "shoppers",
    "cooking classes",
    "a community garden",
    "customers",
    "recipe cards",
  ],
  [
    "repair requests",
    "volunteers",
    "clothing swaps",
    "a tool library",
    "members",
    "discount vouchers",
  ],
  [
    "cycling trips",
    "beginners",
    "swimming lessons",
    "a sports hall",
    "cyclists",
    "morning rides",
  ],
  [
    "news subscriptions",
    "editors",
    "writing workshops",
    "a recording studio",
    "readers",
    "local stories",
  ],
  [
    "wildlife sightings",
    "researchers",
    "tree surveys",
    "a nature reserve",
    "visitors",
    "guided hikes",
  ],
];
for (let [i, [a, b, c, f, h, l]] of dataSets.entries()) {
  let n = 25 + i * 3,
    q = 3 + i,
    delta = i % 2,
    place = [
      "centre",
      "district",
      "market",
      "museum",
      "school",
      "campus",
      "park",
      "station",
    ][i],
    wd = [
      "Tuesdays",
      "Mondays",
      "Sundays",
      "Fridays",
      "Wednesdays",
      "Thursdays",
      "Mondays",
      "Fridays",
    ][i];
  passages.push(
    [
      "The council counted " +
        a +
        " over three months. In March the total stood at " +
        n +
        ". It grew by " +
        q +
        " in April, then " +
        (delta ? "rose again" : "returned to its March level") +
        " in May. The report covers the local " +
        place +
        " only. Figures for the surrounding villages will appear later.",
      "May recorded fewer " + a + " than April.",
      delta ? "False" : "True",
      delta
        ? "The figure rose again."
        : "The figure rose in April, then fell back.",
      "The villages had more " + a + " than the study area.",
      "Not Given",
      "The village figures have not appeared yet.",
      "The report covers the local ___ only.",
      place,
    ],
    [
      "A group of " +
        b +
        " originally planned to run " +
        c +
        " every Saturday. A shortage of space forced them to switch to " +
        wd +
        ". The first two sessions were free. A fee was introduced in the third week, although anyone under sixteen could still attend without paying.",
      "All participants paid from week three.",
      "False",
      "Under-sixteens remained exempt.",
      "The day changed because space was limited.",
      "True",
      "A shortage of space forced a switch.",
      "The sessions moved to ___.",
      wd,
    ],
    [
      "Two proposals for " +
        f +
        " were put to a vote. The cheaper design received " +
        n +
        " votes, three " +
        (delta ? "more" : "fewer") +
        " than its rival. Despite the result, the committee delayed its decision until a safety review could be completed. Its chair declined to predict when work would begin.",
      "The cheaper option won the vote.",
      delta ? "True" : "False",
      delta
        ? "It received three more votes."
        : "Its rival received three more votes.",
      "Construction will start in June.",
      "Not Given",
      "No start date is given.",
      "The committee is waiting for a ___ review.",
      "safety",
    ],
    [
      "In a survey of " +
        h +
        ", most respondents said they valued " +
        l +
        ". However, the survey was sent only to people who joined the scheme in its first month. A follow-up study will include recent members and ask them to explain their preferences in interviews rather than through a questionnaire.",
      "Newer members were included in the initial survey.",
      "False",
      "Only first-month members received it.",
      "The researchers plan to change their method.",
      "True",
      "They will conduct interviews.",
      "The next study will use ___.",
      "interviews",
    ],
  );
}
for (let [i, s] of [
  "friendship networks",
  "affordable housing",
  "vocational training",
  "food waste",
  "online shopping",
  "public parks",
].entries()) {
  let n = 60 + i * 5;
  passages.push([
    "A pilot study of " +
      s +
      " received " +
      n +
      " responses online and " +
      n / 5 +
      " on paper. The team discarded five incomplete forms, all from the " +
      (i % 2 ? "paper" : "online") +
      " group. The final analysis was published in two languages. A comparison with last year was omitted because the questions had changed.",
    "All the paper forms were retained.",
    i % 2 ? "False" : "True",
    i % 2
      ? "Five paper forms were removed."
      : "Only online responses were removed.",
    "Participants preferred the English version.",
    "Not Given",
    "Publication languages are mentioned but preferences are not.",
    "The comparison was omitted because the ___ had changed.",
    "questions",
  ]);
}
function readingIndex(i) {
  return i >= 40 ? i : i % 5 === 0 ? topic(i) : 8 + topic(i) * 4 + (i % 5) - 1;
}
function work(i) {
  clearInterval(timer);
  course = true;
  let t = d < 40 ? topic(d) : d - 40,
    p = passages[t],
    m = mock.includes(d),
    j = d % 5;
  if (i < 3) {
    view = 0;
    let n = m
        ? 12
        : (day(d).time || (classdays.includes(d) ? 25 : 60)) == 25
          ? 4
          : 7,
      all = range(words.length).filter((x) => !words[x][4]),
      list = range(n).map((x) => all[(d * 13 + x) % all.length]);
    if (i === 0) {
      kind = d % 3;
      let focus = [
          "Family",
          "Home",
          "Work",
          "Food",
          "Shopping",
          "Music",
          "Media",
          "Environment",
        ][t],
        pool = all.filter((x) => words[x][2] === focus),
        selected = pool.length
          ? range(Math.min(4, pool.length)).map(
              (x) => pool[(j * 4 + x) % pool.length],
            )
          : [];
      return start(
        [...new Set([...selected, ...list])]
          .slice(0, n)
          .map((x) => "w" + x + "_" + kind),
        i,
      );
    }
    if (i === 1)
      return start(
        range(m ? 12 : 4).map(
          (x) =>
            "g" + (d < 3 ? [d, 3 + d, 6 + d, 9 + d][x] : (d + 38 - x) % 38),
        ),
        i,
      );
    return start(
      (m
        ? range(4).map((x) => readingIndex(d - x))
        : [readingIndex(d)]
      ).flatMap((x) => ["r" + x + "_0", "r" + x + "_1", "r" + x + "_2"]),
      i,
    );
  }
  let writing = i === 3,
    k = skills[i],
    a = day(d),
    minutes = a.time || (classdays.includes(d) ? 25 : m ? 120 : 60),
    long = minutes == 120 || m,
    goal = long ? (j % 2 ? 150 : 250) : minutes == 25 ? 35 : 90,
    prompt = writing
      ? [
          p[8] + " Give reasons and an example.",
          p[9] +
            " (hundreds) · 2010: " +
            (10 + d) +
            " / 2015: " +
            (18 + d) +
            " / 2020: " +
            (16 + d) +
            ". Summarise the main features and compare figures.",
          "Discuss both views and give your opinion. " + p[8],
          "Compare these groups in a short report. " +
            p[9] +
            " per month · A: 45 → 61, B: 60 → 54, C: 32 → 49.",
          "Write a response with a counterargument. " + p[8],
        ][j]
      : [
          "Describe " + p[7] + ". Say when, where and why.",
          "How has this changed since childhood? Talk about " + p[7] + ".",
          "Give a personal example. " + p[8],
          "Describe " + p[7] + ". Contrast it with an alternative.",
          "Predict a change in the next ten years. " + p[8],
        ][j],
    checks = writing
      ? ["Task response", "Coherence", "Vocabulary", "Grammar"]
      : ["Fluency", "Vocabulary", "Grammar", "Pronunciation"],
    key = k + "Text";
  screen(
    btn("← " + T("روز", "Day"), "go(0)") +
      box(
        "<h2>" +
          k +
          " · " +
          (d + 1) +
          "</h2>" +
          en(prompt) +
          (writing
            ? en(
                "Aim for " +
                  goal +
                  " words. " +
                  (j % 2
                    ? "Introduction → overview → comparisons"
                    : "Position → reason → example → conclusion"),
              )
            : en(
                "1 min preparation · 2 min talk · 2 min follow-up. Ask: Why? What would change your view?",
              ) +
              T(
                "مصاحبه‌گر، پاسخ‌دهنده، ناظر",
                "Examiner, candidate, observer",
              ) +
              " · " +
              range(3)
                .map((x) => N((x + d) % 3))
                .join(" / ")) +
          "<p><b id=clock></b> " +
          btn(
            T("شروع زمان", "Start timer"),
            "countdown(" +
              (writing
                ? long
                  ? j % 2
                    ? 1200
                    : 2400
                  : minutes == 25
                    ? 300
                    : 900
                : 120) +
              ")",
          ) +
          '</p><textarea dir=ltr id=answer placeholder="' +
          (writing ? "Your answer" : "Transcript or peer feedback") +
          '">' +
          esc(a[key]) +
          "</textarea><small id=count></small><p>" +
          T(
            "خودارزیابی از ۱ تا ۵، همراه با نظر هم‌گروهی",
            "Self or peer assessment from 1 to 5",
          ) +
          "</p>" +
          checks
            .map(
              (x, n) =>
                "<p>" +
                sel(
                  range(6).map((q) => [q, q || "—"]),
                  a[k + "Rate"]?.[n] || 0,
                  "day(d)." +
                    k +
                    "Rate??=[];day(d)." +
                    k +
                    "Rate[" +
                    n +
                    "]=+this.value;save()",
                ) +
                " " +
                x +
                "</p>",
            )
            .join("") +
          row(
            btn(T("ثبت تمرین", "Finish"), "finishText(" + i + ")", "go") +
              btn(T("کپی برای بازخورد AI", "Copy for AI"), "copyAI()"),
          ) +
          "<p id=out></p>",
      ),
  );
  $("answer").oninput = () => {
    a[key] = $("answer").value;
    $("count").textContent = (a[key].match(/\S+/g) || []).length + " words";
    save();
  };
  $("answer").oninput();
  window.copyAI = async () => {
    let s =
      "Act as an IELTS tutor. Give specific corrections, explain them in Persian, provide a better example and two follow-up tasks. Do not score pronunciation from text. " +
      prompt +
      "\n" +
      a[key];
    try {
      await navigator.clipboard.writeText(s);
      toast(T("کپی شد. در چت دلخواهت بچسبان.", "Copied. Paste in your chat."));
    } catch {
      $("out").innerHTML = "<textarea dir=ltr>" + esc(s) + "</textarea>";
    }
  };
}
function countdown(n) {
  clearInterval(timer);
  $("clock").textContent = n;
  timer = setInterval(() => {
    if (!$("clock") || !--n) {
      clearInterval(timer);
      if ($("clock")) $("clock").textContent = "✓";
    } else $("clock").textContent = n;
  }, 1000);
}
function finishText(i) {
  let a = day(d),
    k = skills[i];
  if (!a[k + "Text"]?.trim() || !range(4).every((j) => a[k + "Rate"]?.[j] > 0))
    return toast(
      T("متن یا یادداشت و چهار امتیاز لازم است", "Add notes and four ratings"),
    );
  a[k] = true;
  save();
  go(0);
}
const tags = () =>
    [
      ...new Set(words.flatMap((w, i) => [w[2], u.tags[i]]).filter(Boolean)),
    ].sort(),
  norm = (s) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[’]/g, "'")
      .replace(/[.?!]$/, "")
      .replace(/\s+/g, " "),
  stat = (k) => u.stats[k] || {},
  weak = (i) => [0, 1, 2].some((n) => stat("w" + i + "_" + n).gap > 0),
  due = (i) =>
    [0, 1, 2].some((n) => stat("w" + i + "_" + n).next <= Date.now());
function ids() {
  return range(words.length).filter((i) => {
    let w = words[i];
    return (
      (!cat || w[2] === cat || u.tags[i] === cat) &&
      (!search || norm(w.join(" ")).includes(norm(search))) &&
      {
        all: true,
        book: w[3],
        extra: !w[3] && i < C.length,
        mine: i >= C.length,
        check: w[4],
        hard: u.hard?.[i],
        wrong: weak(i),
        spell: stat("w" + i + "_2").gap,
        due: due(i),
      }[mode]
    );
  });
}
function groupSelect() {
  return sel(
    [["", T("همهٔ گروه‌ها", "All groups")], ...tags().map((x) => [x, x])],
    cat,
    "cat=this.value;go(view)",
  );
}
function vocab() {
  screen(
    "<h2>" +
      T("واژه‌نامهٔ من", "My dictionary") +
      "</h2>" +
      row(
        btn("＋ " + T("افزودن", "Add"), "edit(-1)", "go") +
          btn(T("فلش‌کارت", "Cards"), "flipStart()"),
      ) +
      box(
        row(
          sel(
            ["all", "extra", "mine", "hard", "wrong", "spell", "due"].map(
              (k, i) => [
                k,
                T(
                  [
                    "همه",
                    "آغازین",
                    "افزودهٔ من",
                    "دشوار",
                    "اشتباهات",
                    "غلط املایی",
                    "موعد مرور",
                  ],
                  [
                    "All",
                    "Starter",
                    "Custom",
                    "Difficult",
                    "Mistakes",
                    "Spelling errors",
                    "Due",
                  ],
                )[i],
              ],
            ),
            mode,
            "mode=this.value;showWords()",
          ) + groupSelect(),
        ) +
          '<input dir=auto value="' +
          esc(search) +
          '" placeholder="' +
          T("جست‌وجوی فارسی یا انگلیسی", "Search English or Persian") +
          '" oninput="search=this.value;showWords()">',
      ) +
      "<div id=list></div>",
  );
  showWords();
}
function showWords(n = 0) {
  let a = ids();
  $("list").innerHTML =
    pill(
      a.length +
        " · " +
        (n + 1) +
        " / " +
        Math.max(1, Math.ceil(a.length / 25)),
    ) +
    row(
      (n ? btn("‹", "showWords(" + (n - 1) + ")") : "") +
        ((n + 1) * 25 < a.length ? btn("›", "showWords(" + (n + 1) + ")") : ""),
    ) +
    a
      .slice(n * 25, n * 25 + 25)
      .map((i) => {
        let [w, b, c, p, q] = words[i];
        return (
          "<article>" +
          row(
            btn((u.hard?.[i] ? "★ " : "☆ ") + esc(w), "edit(" + i + ")") +
              pill(c) +
              (p ? pill("p. " + p) : "") +
              (q ? pill("?") : "") +
              (u.tags[i] ? pill(u.tags[i]) : ""),
          ) +
          esc(b) +
          "</article>"
        );
      })
      .join("");
  window.scrollTo(0, 0);
}
function edit(i) {
  let [w, b, c, p, q, ex] = words[i] || [
    "",
    "",
    cat || "Personal",
    "",
    false,
    "",
  ];
  screen(
    btn("← " + T("واژه‌ها", "Words"), "go(2)") +
      box(
        (q
          ? "<p class=bad>" +
            T(
              "خوانش نامطمئن، بعد از بررسی ذخیره کن",
              "Uncertain reading. Verify before saving.",
            ) +
            "</p>"
          : "") +
          [
            "English",
            "فارسی",
            T("موضوع", "Topic"),
            T("دستهٔ شخصی", "My list"),
            T("مثال یا نکته", "Example or note"),
          ]
            .map(
              (x, n) =>
                x +
                "<input dir=auto id=f" +
                n +
                ' value="' +
                esc([w, b, c, u.tags[i], ex][n]) +
                '">',
            )
            .join("") +
          row(
            btn(
              T("ذخیره و تأیید", "Save & verify"),
              "saveCard(" + i + ")",
              "go",
            ) +
              (i >= 0
                ? btn(
                    u.hard?.[i] ? "★" : "☆ " + T("دشوار", "Hard"),
                    "hard(" + i + ");edit(" + i + ")",
                  )
                : ""),
          ) +
          (i >= 0
            ? ["EN → FA", "FA → EN", "Spelling"]
                .map((x, n) => {
                  let s = stat("w" + i + "_" + n);
                  return en(
                    x +
                      " · ✓ " +
                      (s.ok || 0) +
                      " × " +
                      (s.no || 0) +
                      (s.next
                        ? " · " + new Date(s.next).toLocaleDateString()
                        : ""),
                  );
                })
                .join("")
            : ""),
      ),
  );
}
function saveCard(i) {
  let [w, b, c, t, e] = range(5).map((n) => $("f" + n).value.trim());
  if (!w || !b) return toast("English + فارسی");
  let card = [w, b, c || "Personal", words[i]?.[3] || "", false, e];
  if (i < 0) {
    i = words.length;
    u.add.push(card);
  } else u.edits[i] = card;
  words[i] = card;
  u.tags[i] = t;
  search = w;
  mode = "all";
  cat = "";
  save();
  go(2);
}
function hard(i) {
  u.hard ??= {};
  u.hard[i] = !u.hard[i];
  save();
}
function flipStart() {
  deck = shuffle(ids().filter((i) => !words[i][4])).sort(
    (a, b) => +due(b) - +due(a),
  );
  pos = 0;
  flip();
}
function flip(back = false) {
  let i = deck[pos];
  if (i == null) return toast(T("کارتی باقی نمانده", "No cards left"));
  let [w, b, c, p, q, e] = words[i];
  screen(
    row(
      btn("←", "go(2)") +
        pill(pos + 1 + " / " + deck.length) +
        btn(u.hard?.[i] ? "★" : "☆", "hard(" + i + ");flip(" + back + ")"),
    ) +
      '<section class="card center" onclick="flip(' +
      !back +
      ')">' +
      pill(c) +
      "<h1 dir=ltr>" +
      esc(w) +
      "</h1>" +
      (back
        ? "<h2>" +
          esc(b) +
          "</h2>" +
          esc(e || (Object.hasOwn(notes, w) ? notes[w] : ""))
        : T("برای دیدن معنی لمس کن", "Tap to reveal")) +
      "</section>" +
      row(
        back
          ? btn(T("فراموش کردم", "Forgot"), "rate(false)", "bad") +
              btn(T("بلدم", "Got it"), "rate(true)", "go")
          : btn(T("نمایش معنی", "Reveal"), "flip(true)"),
      ),
  );
}
function rate(ok) {
  record("w" + deck[pos] + "_0", ok);
  if (++pos < deck.length) flip();
  else go(2);
}
function record(key, ok) {
  let s = (u.stats[key] ??= { ok: 0, no: 0, level: 0, gap: 0 });
  s[ok ? "ok" : "no"]++;
  s.gap = ok ? Math.max(0, s.gap - 1) : 2;
  s.level = ok ? Math.min(6, s.level + 1) : 0;
  s.next = Date.now() + [1 / 144, 1, 3, 7, 14, 30, 60][s.level] * dayms;
  let now = new Date(),
    dateKey = [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-"),
    log = (u.logs[dateKey] ??= [0, 0]);
  log[ok ? 0 : 1]++;
  save();
}
function errors() {
  let ks = Object.keys(u.stats).filter((x) => u.stats[x].gap > 0);
  for (let i of range(words.length))
    if (u.hard?.[i] && !words[i][4]) ks.push("w" + i + "_" + kind);
  return [...new Set(ks)];
}
function quiz() {
  course = false;
  let ks = errors();
  screen(
    "<h2>" +
      T("آزمون و مرور", "Test & review") +
      "</h2>" +
      box(
        row(
          sel(
            ["EN → FA", "FA → EN", "Spelling"].map((x, i) => [i, x]),
            kind,
            "kind=+this.value;quiz()",
          ) +
            sel(
              [5, 10, 20, 40].map((x) => [x, x]),
              Number(u.size) || 10,
              "u.size=+this.value;save()",
            ),
        ) +
          groupSelect() +
          "<p>" +
          T(
            "آزمون عمومی از گروه انتخابی",
            "General quiz from the selected group",
          ) +
          "</p>" +
          btn(T("آزمون عمومی", "General quiz"), "begin(false)", "go"),
      ) +
      box(
        "<h3>" +
          T("آزمون اشتباهات", "Mistake quiz") +
          " · " +
          ks.length +
          "</h3>" +
          T(
            "غلط‌های تمام گروه‌ها و کارت‌های ستاره‌دار. دو پاسخ درست برای رفع خطا.",
            "All errors and starred words. Two correct answers clear an error.",
          ) +
          "<p>" +
          btn(T("شروع مرور خطاها", "Review mistakes"), "begin(true)", "bad") +
          "</p>" +
          btn(T("مرورهای سررسید", "Due reviews"), "reviewDue()"),
      ) +
      box(
        T("تمرین آزاد گرامر", "Grammar practice") +
          " " +
          btn("10 →", "start(shuffle(range(38)).slice(0,10).map(i=>'g'+i),-1)"),
      ),
  );
}
function reviewDue() {
  start(
    Object.keys(u.stats)
      .filter((k) => u.stats[k].next <= Date.now())
      .sort((a, b) => stat(a).next - stat(b).next)
      .slice(0, u.size || 10),
    -1,
  );
}
function begin(b) {
  course = false;
  let list = b
    ? shuffle(errors()).sort((a, b) => (stat(b).gap || 0) - (stat(a).gap || 0))
    : shuffle(
        range(words.length).filter(
          (i) =>
            !words[i][4] && (!cat || cat === words[i][2] || u.tags[i] === cat),
        ),
      ).map((i) => "w" + i + "_" + kind);
  start(list.slice(0, u.size || 10), -1);
}
let info, skill, opts;
function start(list, i) {
  if (!list.length)
    return toast(T("فعلاً سؤالی در این قسمت نیست", "No questions here yet"));
  skill = i;
  queue = list;
  at = score = 0;
  question();
}
function make(key) {
  let [i, n] = key.slice(1).split("_").map(Number),
    s = stat(key);
  if (key[0] === "g") {
    let g = G[i],
      j = ((s.ok || 0) + (s.no || 0)) % 2 ? 7 : 1;
    return [g[j], g[j + 1], g.slice(j + 2, j + 4), g[db.en ? 6 : 5], g[0]];
  }
  if (key[0] === "r") {
    let p = passages[i],
      j = n ? 4 : 1;
    if (n === 2 && i >= 8)
      return [
        "ONE WORD · " + p[7],
        p[8],
        [],
        p[0]
          .split(". ")
          .find((a) => a.toLowerCase().includes(p[8].toLowerCase())) || p[8],
        p[0],
      ];
    if (n === 2) {
      let x = [
        ["shared ___", "interests"],
        ["original ___", "windows"],
        ["financial ___", "pressure"],
        ["held ___", "constant"],
        ["free ___", "workshops"],
        ["evening ___", "group"],
        ["printed ___", "edition"],
        ["a new ___", "dam"],
      ][i];
      return [
        "ONE WORD · " + x[0],
        x[1],
        [],
        p[0].split(". ").find((a) => a.includes(x[0].replace("___", x[1]))) ||
          x.join(" "),
        p[0],
      ];
    }
    return [
      p[j],
      p[j + 1],
      ["True", "False", "Not Given"].filter((v) => v !== p[j + 1]),
      p[j + 2],
      p[0],
    ];
  }
  let [w, b, c, p, q, e] = words[i],
    right = n ? w : b,
    other = shuffle(words.filter((x) => !x[4] && x[0] !== w && x[1] !== b))
      .sort((a, b) => +(b[2] == c) - +(a[2] == c))
      .map((x) => x[n ? 0 : 1]);
  return [
    n ? b : w,
    right,
    n == 2 ? [] : [...new Set(other)].slice(0, 3),
    e || (Object.hasOwn(notes, w) ? notes[w] : "") || w + " — " + b,
    c + (p ? " · p. " + p : ""),
  ];
}
const notes = {
  quite: "Quite good = نسبتاً خوب. Quiet = ساکت.",
  quiet: "A quiet room. Compare quite /kwaɪt/ and quiet /ˈkwaɪət/.",
  stationery:
    "We bought stationery at the stationer’s. Stationary = not moving.",
  adopt: "They adopted a child. Adapt = adjust.",
  adapt: "Adapt to change. Adopt a policy.",
  lend: "I lend you my pen. You borrow it from me.",
  trial: "The defendant is on trial. Trial = محاکمه، court = دادگاه.",
  fascinated: "I am fascinated by space. Space is fascinating.",
  accommodation: "Two c’s and two m’s. We need some accommodation.",
  "look forward to":
    "I look forward to seeing you. Use a noun or -ing after to.",
  dinner: "Dinner = meal. Diner = person or restaurant.",
  "well-off": "A well-off family has money. An expensive car costs a lot.",
  complain: "Complain to someone about something. Noun: complaint.",
  "rely on somebody": "You can rely on me.",
  confidant:
    "A confidant knows your secrets. Confident means sure of yourself.",
};
function question() {
  if (at === queue.length) {
    let r = score + " / " + at;
    if (skill >= 0) {
      let a = day(d),
        k = skills[skill];
      a[k] = true;
      a[k + "Score"] = [score, at];
      a.result = skills
        .slice(0, 3)
        .filter((x) => a[x + "Score"])
        .map((x) => x + " " + a[x + "Score"].join("/"))
        .join(" · ");
      save();
    }
    return screen(
      box(
        "<h1 dir=ltr>" +
          r +
          "</h1>" +
          row(
            btn(T("بازگشت", "Back"), "go(" + (skill >= 0 ? 0 : 3) + ")", "go") +
              btn(T("مرور اشتباهات", "Review mistakes"), "view=3;begin(true)"),
          ),
      ),
    );
  }
  info = make(queue[at]);
  let [q, a, x, y, z] = info;
  opts = shuffle([a, ...x]);
  screen(
    row(
      btn("×", "go(" + (skill >= 0 ? 0 : 3) + ")") +
        pill(at + 1 + " / " + queue.length) +
        pill("✓ " + score),
    ) +
      bar(at, queue.length) +
      box(
        en(z) +
          "<h2 dir=auto>" +
          esc(q) +
          "</h2><div id=choices>" +
          (x.length
            ? opts
                .map((o, i) =>
                  btn("<bdi>" + esc(o) + "</bdi>", "mark(" + i + ")", "choice"),
                )
                .join("")
            : '<form onsubmit="mark(-1);return false"><input id=typed dir=ltr autocomplete=off autocorrect=off autocapitalize=off spellcheck=false required>' +
              btn(T("بررسی", "Check"), "return true", "go") +
              "</form>") +
          "</div>",
      ),
  );
}
function mark(i) {
  let key = queue[at],
    a = i < 0 ? $("typed").value : opts[i],
    right = info[1],
    ok =
      norm(a) === norm(right) ||
      {
        rumour: "rumor",
        recognise: "recognize",
        humour: "humor",
        leukaemia: "leukemia",
        initialise: "initialize",
        café: "cafe",
      }[right] === norm(a);
  record(key, ok);
  if (ok) score++;
  at++;
  $("choices").innerHTML =
    '<article class="' +
    (ok ? "ok" : "bad") +
    '">' +
    (ok ? "✓ " : "✗ " + esc(a) + " → ") +
    esc(right) +
    "</article><p dir=auto>" +
    esc(info[3]) +
    "</p>" +
    row(
      btn(T("ادامه", "Continue"), "question()", "go") +
        (key[0] === "w"
          ? btn(
              "★ " + T("دشوار", "Hard"),
              "hard(" + parseInt(key.slice(1)) + ");this.disabled=true",
            )
          : ""),
    );
}
function summary() {
  let list = Object.values(u.stats),
    now = new Date(),
    l = u.logs[
      [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-")
    ] || [0, 0];
  return {
    type: "Lexora-public-report-1",
    who: db.who,
    time: Date.now(),
    totals: [
      complete(),
      ...l,
      list.reduce((a, x) => a + x.ok, 0),
      list.reduce((a, x) => a + x.no, 0),
      ...skills.map((k) => range(46).filter((i) => u.days[i]?.[k]).length),
    ],
  };
}
function download(data) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  a.download =
    data.type +
    "-" +
    ["Learner1", "Learner2", "Learner3"][data.who] +
    "-" +
    data.time +
    ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function team() {
  screen(
    "<h2>" +
      T("گزارش شبانه", "Nightly reports") +
      "</h2>" +
      box(
        T(
          "فقط تعداد روزها، تمرین‌ها، درست و غلط و زمان گزارش به اشتراک گذاشته می‌شود.",
          "Only counts, profile and time are shared.",
        ) +
          "<p>" +
          row(
            btn(
              T("خروجی گزارش من", "Export report"),
              "download(summary())",
              "go",
            ) + btn(T("ورود گزارش دوستان", "Import reports"), "pick(false)"),
          ) +
          "</p>",
      ) +
      range(3)
        .map((i) => {
          let r = i === db.who ? summary() : db.reports[i];
          if (!r)
            return box(N(i) + " · " + T("گزارش دریافت نشده", "No report"));
          let [days, a, b, c, f, ...s] = r.totals;
          return box(
            "<h3>" +
              N(i) +
              " · " +
              days +
              "/46</h3><small>" +
              new Date(r.time).toLocaleString(db.en ? "en-GB" : "fa-IR") +
              "</small>" +
              bar(days, 46) +
              T("روز گزارش", "Report day") +
              "　✓ " +
              a +
              "　× " +
              b +
              "<br>" +
              T("کل پاسخ‌ها", "All attempts") +
              "　✓ " +
              c +
              "　× " +
              f +
              "<p>" +
              skills.map((x, j) => pill(x + " " + s[j])).join(" ") +
              "</p>",
          );
        })
        .join("") +
      box(
        "<h3>" +
          T("پشتیبان خصوصی", "Private backup") +
          "</h3>" +
          T(
            "شامل پاسخ‌ها، نوشته‌ها و لغات شخصی همین نفر است. برای دیگران نفرست. هنگام بازیابی، اطلاعات این پروفایل جایگزین می‌شود.",
            "Contains private answers, notes and words. Do not share. Restore replaces only your selected profile.",
          ) +
          row(
            btn(T("ذخیرهٔ پشتیبان", "Back up"), "backup()") +
              btn(T("بازیابی", "Restore"), "pick(true)"),
          ),
      ) +
      box(
        T("روزهای ثبت‌شده", "Daily history") +
          Object.entries(u.logs)
            .map(([x, [a, b]]) => en(x + " · ✓ " + a + " × " + b))
            .join(""),
      ),
  );
}
function backup() {
  download({
    type: "Lexora-public-private-1",
    time: Date.now(),
    who: db.who,
    user: u,
  });
}
function pick(b) {
  $("file").value = "";
  $("file").multiple = !b;
  $("file").onchange = async () => {
    let n = 0;
    for (let f of $("file").files)
      try {
        if (f.size < 5000000 && importOne(JSON.parse(await f.text()), b)) n++;
      } catch {}
    go(4);
    toast(T("وارد شد: ", "Imported: ") + n);
  };
  $("file").click();
}
function importOne(x, b) {
  if (
    ![0, 1, 2].includes(x.who) ||
    !Number.isSafeInteger(x.time) ||
    x.time < 1 ||
    x.time > Date.now() + 86400000
  )
    return false;
  if (!b) {
    if (
      x.type !== "Lexora-public-report-1" ||
      x.who === db.who ||
      !Array.isArray(x.totals) ||
      x.totals.length !== 10 ||
      !x.totals.every((v) => Number.isSafeInteger(v) && v >= 0) ||
      x.time <= (db.reports[x.who]?.time || 0)
    )
      return false;
    db.reports[x.who] = { who: x.who, time: x.time, totals: x.totals };
    save();
    return true;
  }
  if (
    x.type !== "Lexora-public-private-1" ||
    x.who !== db.who ||
    !Array.isArray(x.user?.add) ||
    !["stats", "days", "logs", "units", "tags", "edits"].every(
      (k) => x.user[k]?.constructor === Object,
    ) ||
    !Object.keys(x.user.stats).every((k) =>
      /^(w\d+_[012]|g\d+|r\d+_[012])$/.test(k),
    ) ||
    !confirm(T("پروفایل فعلی جایگزین شود؟", "Replace current profile?"))
  )
    return false;
  if (
    !Object.entries(x.user.stats).every(
      ([k, v]) =>
        v &&
        ["ok", "no", "gap"].every((t) => Number.isSafeInteger(v[t])) &&
        parseInt(k.slice(1)) <
          { w: C.length + x.user.add.length, g: G.length, r: passages.length }[
            k[0]
          ],
    ) ||
    ![...x.user.add, ...Object.values(x.user.edits)].every(
      (w) =>
        Array.isArray(w) &&
        typeof w[0] === "string" &&
        typeof w[1] === "string",
    ) ||
    !Object.values(x.user.logs).every(
      (l) => Array.isArray(l) && l.every(Number.isSafeInteger),
    )
  )
    return false;
  let prev = db.users[db.who];
  db.users[db.who] = x.user;
  try {
    localStorage.lexoraPublic1 = JSON.stringify(db);
    init();
    return true;
  } catch {
    db.users[db.who] = prev;
    init();
    return false;
  }
}
init();
