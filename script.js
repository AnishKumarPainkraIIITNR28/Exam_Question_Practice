
"use strict";

const questions = [
  {id:1,subject:"Mathematics",level:"Easy",q:"What is 12 × 8?",options:["84","96","108","88"],answer:1,explanation:"12 × 8 = 96."},
  {id:2,subject:"Mathematics",level:"Easy",q:"What is the square root of 144?",options:["10","11","12","14"],answer:2,explanation:"12 × 12 = 144."},
  {id:3,subject:"Mathematics",level:"Medium",q:"What is 20% of 250?",options:["25","40","50","60"],answer:2,explanation:"20/100 × 250 = 50."},
  {id:4,subject:"Mathematics",level:"Medium",q:"Sum of the angles of a triangle?",options:["90°","180°","270°","360°"],answer:1,explanation:"The sum is 180°."},
  {id:5,subject:"Mathematics",level:"Hard",q:"If x + 5 = 13, find x.",options:["6","7","8","9"],answer:2,explanation:"x = 13 − 5 = 8."},
  {id:6,subject:"Science",level:"Easy",q:"Which planet is called the Red Planet?",options:["Venus","Mars","Jupiter","Mercury"],answer:1,explanation:"Mars looks reddish because of iron oxide."},
  {id:7,subject:"Science",level:"Easy",q:"What is the chemical formula of water?",options:["CO2","O2","H2O","NaCl"],answer:2,explanation:"Water contains two hydrogen atoms and one oxygen atom."},
  {id:8,subject:"Science",level:"Medium",q:"Which gas do plants absorb during photosynthesis?",options:["Oxygen","Nitrogen","Carbon dioxide","Hydrogen"],answer:2,explanation:"Plants absorb carbon dioxide."},
  {id:9,subject:"Science",level:"Medium",q:"What is the SI unit of force?",options:["Joule","Newton","Watt","Pascal"],answer:1,explanation:"Force is measured in newtons."},
  {id:10,subject:"Science",level:"Hard",q:"Which cell part contains most genetic material?",options:["Ribosome","Nucleus","Membrane","Cytoplasm"],answer:1,explanation:"The nucleus contains most DNA in eukaryotic cells."},
  {id:11,subject:"Computer Science",level:"Easy",q:"What does CPU stand for?",options:["Central Processing Unit","Computer Personal Unit","Central Program Utility","Control Processing User"],answer:0,explanation:"CPU means Central Processing Unit."},
  {id:12,subject:"Computer Science",level:"Easy",q:"Which data structure follows FIFO?",options:["Stack","Queue","Tree","Graph"],answer:1,explanation:"Queue follows First In, First Out."},
  {id:13,subject:"Computer Science",level:"Medium",q:"Which language structures web pages?",options:["HTML","SQL","C","Bash"],answer:0,explanation:"HTML defines web page structure."},
  {id:14,subject:"Computer Science",level:"Medium",q:"Binary search time complexity?",options:["O(n)","O(log n)","O(n²)","O(1)"],answer:1,explanation:"Binary search halves the search space each step."},
  {id:15,subject:"Computer Science",level:"Hard",q:"Which SQL command retrieves data?",options:["INSERT","UPDATE","SELECT","DELETE"],answer:2,explanation:"SELECT retrieves data from a table."},
  {id:16,subject:"General Knowledge",level:"Easy",q:"What is the capital of India?",options:["Mumbai","New Delhi","Kolkata","Chennai"],answer:1,explanation:"New Delhi is India's capital."},
  {id:17,subject:"General Knowledge",level:"Easy",q:"How many days are in a leap year?",options:["365","366","364","360"],answer:1,explanation:"A leap year has 366 days."},
  {id:18,subject:"General Knowledge",level:"Medium",q:"Which is the largest ocean?",options:["Atlantic","Indian","Arctic","Pacific"],answer:3,explanation:"The Pacific is the largest ocean."},
  {id:19,subject:"General Knowledge",level:"Medium",q:"Who was India's first President?",options:["Dr. Rajendra Prasad","S. Radhakrishnan","Jawaharlal Nehru","Zakir Husain"],answer:0,explanation:"Dr. Rajendra Prasad was India's first President."},
  {id:20,subject:"English",level:"Easy",q:"Choose the plural of child.",options:["Childs","Childes","Children","Childrens"],answer:2,explanation:"Children is the plural of child."},
  {id:21,subject:"English",level:"Medium",q:"Choose the synonym of rapid.",options:["Slow","Fast","Weak","Late"],answer:1,explanation:"Rapid means fast."},
  {id:22,subject:"English",level:"Medium",q:"Which is a noun?",options:["Beautiful","Quickly","Honesty","Run"],answer:2,explanation:"Honesty is an abstract noun."}
];

const thoughts = [
 "Success comes from consistent effort.",
 "Small steps every day lead to big results.",
 "Your future depends on what you do today.",
 "Never stop learning, because life never stops teaching.",
 "Discipline creates results that motivation cannot.",
 "Every expert was once a beginner.",
 "Progress is better than perfection."
];

const $ = id => document.getElementById(id);
const KEY = "akpAcademyDataV2";

function loadData() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY)) || {};
    return {
      attempted: Number(d.attempted) || 0,
      correct: Number(d.correct) || 0,
      saved: Array.isArray(d.saved) ? d.saved : [],
      history: Array.isArray(d.history) ? d.history : [],
      theme: d.theme === "dark" ? "dark" : "light",
      dailyDate: d.dailyDate || "",
      dailyCount: d.dailyDate === today() ? Number(d.dailyCount) || 0 : 0
    };
  } catch {
    return {attempted:0,correct:0,saved:[],history:[],theme:"light",dailyDate:"",dailyCount:0};
  }
}

let data = loadData();
let session = [];
let position = 0;
let answered = false;
let sessionScore = 0;

function today() {
  const d = new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}

function saveData() {
  data.dailyDate = today();
  try {
    localStorage.setItem(KEY,JSON.stringify(data));
  } catch {
    alert("Could not save progress. Check browser storage.");
  }
}

function updateDashboard() {
  $("attempted").textContent = data.attempted;
  $("correct").textContent = data.correct;
  $("accuracy").textContent = data.attempted
    ? Math.round(data.correct/data.attempted*100)+"%" : "0%";
  $("savedCount").textContent = data.saved.length;
}

function showThought() {
  const date = new Date(today()+"T00:00:00");
  const day = Math.floor((date-new Date(date.getFullYear(),0,0))/86400000);
  $("dailyThought").textContent = thoughts[day%thoughts.length];
}

function getQuestionCount() {
  const value = $("questionCount").value;
  if(value !== "custom") return Number(value);
  const custom = Number($("customCount").value);
  if(!Number.isInteger(custom)||custom<1||custom>100) {
    alert("Enter a number between 1 and 100.");
    return null;
  }
  return custom;
}

function seededShuffle(list) {
  const result = [...list];
  const seed = Number(today().replaceAll("-",""));
  let x = seed;
  for(let i=result.length-1;i>0;i--) {
    x = (x*9301+49297)%233280;
    const j = Math.floor((x/233280)*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

function startPractice() {
  const count = getQuestionCount();
  if(count === null) return;

  const subject = $("subject").value;
  const level = $("difficulty").value;

  const filtered = questions.filter(q =>
    (subject==="All"||q.subject===subject) &&
    (level==="All"||q.level===level)
  );

  if(!filtered.length) {
    alert("No questions available for this selection.");
    return;
  }

  session = seededShuffle(filtered).slice(0,count);
  position = 0;
  sessionScore = 0;
  $("quiz").classList.remove("hidden");
  $("quiz").scrollIntoView({behavior:"smooth"});
  renderQuestion();

  if(count>filtered.length) {
    alert("Only "+filtered.length+" matching questions are available.");
  }
}

function renderQuestion() {
  const q = session[position];
  if(!q) return;

  answered = false;
  $("questionNumber").textContent = "Question "+(position+1)+" of "+session.length;
  $("subjectName").textContent = q.subject+" · "+q.level;
  $("questionText").textContent = q.q;
  $("progressBar").style.width = (position/session.length*100)+"%";
  $("feedback").classList.add("hidden");
  $("nextBtn").classList.remove("hidden");
  $("finishBtn").classList.add("hidden");
  $("nextBtn").disabled = true;
  $("saveBtn").textContent = data.saved.includes(q.id) ? "★ Saved" : "☆ Save Question";

  $("options").replaceChildren();

  q.options.forEach((option,i) => {
    const button = document.createElement("button");
    button.className = "option";
    button.textContent = String.fromCharCode(65+i)+". "+option;
    button.addEventListener("click",()=>chooseAnswer(i));
    $("options").appendChild(button);
  });
}

function chooseAnswer(choice) {
  if(answered) return;
  answered = true;

  const q = session[position];
  const correct = choice === q.answer;

  [...$("options").children].forEach((button,i) => {
    button.disabled = true;
    if(i===q.answer) button.classList.add("correct");
    if(i===choice&&!correct) button.classList.add("wrong");
  });

  data.attempted++;
  data.dailyCount++;
  if(correct) {
    data.correct++;
    sessionScore++;
  }

  data.history.push({id:q.id,date:today(),correct});
  if(data.history.length>500) data.history=data.history.slice(-500);
  saveData();
  updateDashboard();

  $("feedback").classList.remove("hidden");
  $("feedback").textContent =
    (correct ? "Correct! " : "Incorrect. Correct answer: "+q.options[q.answer]+". ")+q.explanation;

  $("nextBtn").disabled = false;

  if(position===session.length-1) {
    $("nextBtn").classList.add("hidden");
    $("finishBtn").classList.remove("hidden");
  }
}

function nextQuestion() {
  if(!answered) return;
  position++;
  renderQuestion();
}

function finishSession() {
  if(!answered) return;
  $("quiz").classList.add("hidden");
  alert("Practice completed! Your score: "+sessionScore+"/"+session.length);
  $("progressBar").style.width = "100%";
}

function toggleSave() {
  if(!session.length) return;
  const id = session[position].id;

  if(data.saved.includes(id)) {
    data.saved=data.saved.filter(x=>x!==id);
  } else {
    data.saved.push(id);
  }

  saveData();
  updateDashboard();
  $("saveBtn").textContent = data.saved.includes(id) ? "★ Saved" : "☆ Save Question";
  renderSaved();
}

function renderSaved() {
  const container = $("savedQuestions");
  container.replaceChildren();

  const savedQuestions = questions.filter(q=>data.saved.includes(q.id));

  if(!savedQuestions.length) {
    const p=document.createElement("p");
    p.className="muted";
    p.textContent="No saved questions yet.";
    container.appendChild(p);
    return;
  }

  savedQuestions.forEach(q=>{
    const item=document.createElement("div");
    item.className="saved-item";

    const title=document.createElement("strong");
    title.textContent=q.q;

    const detail=document.createElement("p");
    detail.textContent="Answer: "+q.options[q.answer]+" — "+q.explanation;

    const remove=document.createElement("button");
    remove.className="outline-btn";
    remove.textContent="Remove";
    remove.addEventListener("click",()=>{
      data.saved=data.saved.filter(id=>id!==q.id);
      saveData();
      updateDashboard();
      renderSaved();
    });

    item.append(title,detail,remove);
    container.appendChild(item);
  });
}

$("questionCount").addEventListener("change",()=>{
  $("customBox").classList.toggle("hidden",$("questionCount").value!=="custom");
});

$("startBtn").addEventListener("click",startPractice);
$("nextBtn").addEventListener("click",nextQuestion);
$("finishBtn").addEventListener("click",finishSession);
$("saveBtn").addEventListener("click",toggleSave);

$("themeBtn").addEventListener("click",()=>{
  data.theme=data.theme==="dark"?"light":"dark";
  document.body.classList.toggle("dark",data.theme==="dark");
  $("themeBtn").textContent=data.theme==="dark"?"Light Mode":"Dark Mode";
  saveData();
});

document.body.classList.toggle("dark",data.theme==="dark");
$("themeBtn").textContent=data.theme==="dark"?"Light Mode":"Dark Mode";
$("year").textContent=new Date().getFullYear();

if(data.dailyDate!==today()) data.dailyCount=0;
showThought();
updateDashboard();
renderSaved();
