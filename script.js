/* ================= CLOCK ================= */
function updateClock() {
  const now = new Date();
  document.getElementById("clock").innerText = now.toLocaleTimeString();
}
setInterval(updateClock, 1000);
updateClock();

/* ================= DATE ================= */
function updateDate() {
  const now = new Date();
  document.getElementById("date").innerText = now.toDateString();
}
updateDate();

/* ================= WEATHER ================= */
async function getWeather() {
  const apiKey = "YOUR_API_KEY"; // Replace with your OpenWeather API key
  const city = "Nairobi";

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
    );
    const data = await res.json();
    document.getElementById("weather").innerText =
      `${data.main.temp}°C - ${data.weather[0].main}`;
  } catch {
    document.getElementById("weather").innerText = "Weather unavailable";
  }
}
getWeather();

/* ================= CALENDAR + HOLIDAYS ================= */
let currentYear = new Date().getFullYear();

/* Calculate Easter (Meeus/Jones algorithm) */
function getEasterDate(year) {
  const f = Math.floor,
        G = year % 19,
        C = f(year/100),
        H = (C - f(C/4) - f((8*C+13)/25) + 19*G + 15) % 30,
        I = H - f(H/28)*(1 - f(29/(H+1))*f((21-G)/11)),
        J = (year + f(year/4) + I + 2 - C + f(C/4)) % 7,
        L = I - J,
        month = 3 + f((L + 40)/44),
        day = L + 28 - 31*f(month/4);
  return new Date(year, month-1, day);
}

/* Calculate Holidays */
function getHolidays(year) {
  const holidays = {};

  // Fixed Kenya Holidays
  holidays[`${year}-01-01`] = "New Year";
  holidays[`${year}-05-01`] = "Labour Day";
  holidays[`${year}-06-01`] = "Madaraka Day";
  holidays[`${year}-10-10`] = "Moi Day";
  holidays[`${year}-10-20`] = "Mashujaa Day";
  holidays[`${year}-12-12`] = "Jamhuri Day";
  holidays[`${year}-12-25`] = "Christmas Day";
  holidays[`${year}-12-26`] = "Boxing Day";

  // Easter-based holidays
  const easter = getEasterDate(year);
  const goodFriday = new Date(easter);
  goodFriday.setDate(easter.getDate() - 2);
  const easterMonday = new Date(easter);
  easterMonday.setDate(easter.getDate() + 1);

  holidays[`${goodFriday.getFullYear()}-${String(goodFriday.getMonth()+1).padStart(2,'0')}-${String(goodFriday.getDate()).padStart(2,'0')}`] = "Good Friday";
  holidays[`${easterMonday.getFullYear()}-${String(easterMonday.getMonth()+1).padStart(2,'0')}-${String(easterMonday.getDate()).padStart(2,'0')}`] = "Easter Monday";

  // Approximate Islamic holidays (Hijri conversion placeholders)
  const eidAlFitr = new Date(year, 3, 21);
  const eidAlAdha = new Date(year, 6, 28);

  holidays[`${eidAlFitr.getFullYear()}-${String(eidAlFitr.getMonth()+1).padStart(2,'0')}-${String(eidAlFitr.getDate()).padStart(2,'0')}`] = "Eid al-Fitr";
  holidays[`${eidAlAdha.getFullYear()}-${String(eidAlAdha.getMonth()+1).padStart(2,'0')}-${String(eidAlAdha.getDate()).padStart(2,'0')}`] = "Eid al-Adha";

  return holidays;
}

/* Render Calendar */
function renderCalendar(year) {
  document.getElementById("year").innerText = year;
  const calendar = document.getElementById("calendar");
  calendar.innerHTML = "";

  const holidays = getHolidays(year);
  const today = new Date();
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  months.forEach((monthName, m) => {
    const monthDiv = document.createElement("div");
    monthDiv.style.marginBottom = "25px";

    /* Month Title */
    const title = document.createElement("h3");
    title.innerText = monthName;
    title.style.background = "#2c3e50";
    title.style.color = "white";
    title.style.padding = "6px";
    title.style.borderRadius = "5px";
    monthDiv.appendChild(title);

    /* Grid */
    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(7, 1fr)";
    grid.style.gap = "5px";

    /* Weekday Headers */
    const daysOfWeek = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
    daysOfWeek.forEach(day => {
      const dayHeader = document.createElement("div");
      dayHeader.innerText = day;
      dayHeader.style.fontWeight = "bold";
      dayHeader.style.background = "#ddd";
      dayHeader.style.padding = "6px";
      dayHeader.style.borderRadius = "4px";
      if(day==="Sun") dayHeader.style.color = "red";
      grid.appendChild(dayHeader);
    });

    /* First day offset (Monday start) */
    let firstDay = new Date(year, m, 1).getDay();
    firstDay = firstDay === 0 ? 6 : firstDay-1;
    for(let i=0;i<firstDay;i++) grid.appendChild(document.createElement("div"));

    /* Days */
    const daysInMonth = new Date(year, m+1, 0).getDate();
    for(let d=1; d<=daysInMonth; d++){
      const date = new Date(year, m, d);
      const div = document.createElement("div");
      div.classList.add("day");
      div.style.padding = "8px";
      div.style.borderRadius = "5px";
      div.style.cursor = "pointer";
      div.style.textAlign = "center";
      div.style.display = "flex";
      div.style.flexDirection = "column";
      div.style.justifyContent = "center";

      const fullDate = `${year}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

      // Holiday
      if(holidays[fullDate]){
        div.style.background = "red";
        div.style.color = "white";
        div.style.fontWeight = "bold";
        div.innerHTML = `${d} - ${holidays[fullDate]}`;
      } else {
        div.innerText = d;
        if(date.getDay()===0) div.style.color="red";
      }

      // Today highlight
      if(d===today.getDate() && m===today.getMonth() && year===today.getFullYear()){
        div.style.border = "2px solid green";
      }

      // Hover effect
      div.onmouseover = () => {
        if(!holidays[fullDate]){
          div.style.background = "#3498db";
          div.style.color = "orange";
        }
      };
      div.onmouseout = () => {
        if(!holidays[fullDate]){
          div.style.background = "white";
          div.style.color = date.getDay()===0?"red":"black";
        }
      };

      grid.appendChild(div);
    }

    monthDiv.appendChild(grid);
    calendar.appendChild(monthDiv);
  });
}

function changeYear(step){
  currentYear += step;
  renderCalendar(currentYear);
}

renderCalendar(currentYear);