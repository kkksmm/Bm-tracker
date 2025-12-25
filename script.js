const monthEl = document.getElementById("month");
const yearEl = document.getElementById("year");
const tbody = document.getElementById("tbody");
const historyBox = document.getElementById("historyBox");

const mainPage = document.getElementById("mainPage");
const historyPage = document.getElementById("historyPage");
const historyBody = document.getElementById("historyBody");
const historyTitle = document.getElementById("historyTitle");

const KEY_CUR = "bmCurrent";
const KEY_HIS = "bmHistory";
const KEY_COUNT = "bmCount";

let data = [];
let counter = Number(localStorage.getItem(KEY_COUNT)) || 1;

const months = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

/* ===== INIT DROPDOWNS ===== */
months.forEach((m,i)=>{
  monthEl.innerHTML += `<option value="${i}">${m}</option>`;
});

for(let y=2025;y<=2040;y++){
  yearEl.innerHTML += `<option value="${y}">${y}</option>`;
}

/* ===== GENERATE TABLE ===== */
function generate(restore=false){
  tbody.innerHTML="";
  const days = new Date(yearEl.value, Number(monthEl.value)+1, 0).getDate();

  if(!restore){
    data = Array(days).fill().map(()=>({done:false,num:0}));
  }

  for(let d=1; d<=days; d++){
    const day = new Date(yearEl.value, monthEl.value, d)
      .toLocaleDateString("en",{weekday:"long"});

    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${d}</td><td>${day}</td><td></td>`;

    tr.ondblclick = ()=>{
      if(!data[d-1].done){
        data[d-1] = {done:true, num:counter++};
        localStorage.setItem(KEY_COUNT,counter);
      }else{
        data[d-1] = {done:false, num:0};
      }
      render();
      saveCurrent();
    };

    tbody.appendChild(tr);
  }
  render();
}

/* ===== RENDER ===== */
function render(){
  data.forEach((x,i)=>{
    const r = tbody.rows[i];
    if(x.done){
      r.classList.add("completed");
      r.cells[2].innerHTML = "✔ " + x.num;
    }else{
      r.classList.remove("completed");
      r.cells[2].innerHTML = "";
    }
  });
}

/* ===== SAVE CURRENT ===== */
function saveCurrent(){
  localStorage.setItem(KEY_CUR, JSON.stringify({
    month:monthEl.value,
    year:yearEl.value,
    data
  }));
}

/* ===== RESTORE ===== */
function restore(){
  const s = JSON.parse(localStorage.getItem(KEY_CUR));
  if(s){
    monthEl.value = s.month;
    yearEl.value = s.year;
    data = s.data;
    generate(true);
  }else{
    monthEl.value = new Date().getMonth();
    yearEl.value = new Date().getFullYear();
    generate();
  }
}

/* ===== SAVE HISTORY ===== */
document.getElementById("saveMonth").onclick = ()=>{
  const h = JSON.parse(localStorage.getItem(KEY_HIS)) || [];
  h.push({month:monthEl.value, year:yearEl.value, data});
  localStorage.setItem(KEY_HIS, JSON.stringify(h));
  alert("Month Saved!");
};

/* ===== HISTORY LIST ===== */
document.getElementById("historyBtn").onclick = ()=>{
  historyBox.style.display="block";
  historyBox.innerHTML="<b>📜 Saved History</b><br><br>";

  const h = JSON.parse(localStorage.getItem(KEY_HIS)) || [];
  if(h.length===0){
    historyBox.innerHTML+="No history found";
    return;
  }

  h.forEach((m,i)=>{
    historyBox.innerHTML += `
      <div class="history-item" onclick="openHistory(${i})">
        ${months[m.month]} ${m.year}
      </div>`;
  });
};

/* ===== OPEN HISTORY ===== */
window.openHistory = (i)=>{
  const h = JSON.parse(localStorage.getItem(KEY_HIS));
  const rec = h[i];

  mainPage.style.display="none";
  historyPage.style.display="block";

  historyTitle.innerHTML = `📅 ${months[rec.month]} ${rec.year}`;
  historyBody.innerHTML="";

  const days = new Date(rec.year, rec.month+1, 0).getDate();

  for(let d=1; d<=days; d++){
    const day = new Date(rec.year, rec.month, d)
      .toLocaleDateString("en",{weekday:"long"});
    const x = rec.data[d-1];

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${d}</td>
      <td>${day}</td>
      <td>${x.done ? "✔ "+x.num : ""}</td>`;
    historyBody.appendChild(tr);
  }
};

/* ===== BACK ===== */
document.getElementById("backBtn").onclick = ()=>{
  historyPage.style.display="none";
  mainPage.style.display="block";
};

/* ===== RESET MONTH ONLY ===== */
document.getElementById("resetAll").onclick = ()=>{
  if(confirm("Reset current month only? History will stay.")){
    localStorage.removeItem(KEY_CUR);
    localStorage.removeItem(KEY_COUNT);
    counter = 1;
    generate();
  }
};

/* ===== DELETE HISTORY ONLY ===== */
document.getElementById("deleteHistory").onclick = ()=>{
  if(confirm("Are you sure you want to delete ALL history?")){
    localStorage.removeItem(KEY_HIS);
    historyBox.innerHTML="";
    historyBox.style.display="none";
    alert("History deleted successfully!");
  }
};

monthEl.onchange = generate;
yearEl.onchange = generate;

restore();