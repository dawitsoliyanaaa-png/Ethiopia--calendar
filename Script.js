
const months = [
"Meskerem", "Tikimt", "Hidar",
"Tahsas", "Tir", "Yekatit",
"Megabit", "Miazia", "Ginbot",
"Sene", "Hamle", "Nehasse", "Pagume"
];

const holidays = [
"Meskerem 1 - Ethiopian New Year",
"Meskerem 17 - Meskel",
"Tahsas 29 - Ethiopian Christmas",
"Tir 11 - Timkat",
"Megabit 23 - Adwa Victory Day",
"Miyazya 27 - Patriots Victory Day",
"Nehasse 16 - Filseta"
];

function showPage(page) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.remove("active");
  });
  document.getElementById(page).classList.add("active");
}

let currentMonth = 1;
let currentYear = 2019;

function showCalendar() {
  const grid = document.getElementById("calendarGrid");
  grid.innerHTML = "";

  document.getElementById("monthTitle").innerText =
    months[currentMonth - 1] + " " + currentYear;

  let days = currentMonth === 13 ? 5 : 30;

  for (let i = 1; i <= days; i++) {
    const day = document.createElement("div");
    day.textContent = i;
    grid.appendChild(day);
  }
}

function changeMonth(direction) {
  currentMonth += direction;

  if (currentMonth > 13) {
    currentMonth = 1;
    currentYear++;
  }

  if (currentMonth < 1) {
    currentMonth = 13;
    currentYear--;
  }

  showCalendar();
}

let events = JSON.parse(localStorage.getItem("events") || "[]");

function addEvent() {
  const name = document.getElementById("eventName").value;
  const date = document.getElementById("eventDate").value;

  if (!name || !date) {
    alert("Please enter event name and date");
    return;
  }

  events.push({name, date});
  localStorage.setItem("events", JSON.stringify(events));

  document.getElementById("eventName").value = "";
  renderEvents();
}

function renderEvents() {
  const list = document.getElementById("eventList");
  list.innerHTML = "";

  events.forEach((event, index) => {
    const item = document.createElement("p");
    item.textContent = event.name + " - " + event.date;

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.onclick = () => {
      events.splice(index, 1);
      localStorage.setItem("events", JSON.stringify(events));
      renderEvents();
    };

    item.appendChild(del);
    list.appendChild(item);
  });

  document.getElementById("count").textContent = events.length;
  document.getElementById("upcomingList").innerHTML =
    events.map(e => `<p>${e.name} - ${e.date}</p>`).join("");
}

function saveProfile() {
  const name = document.getElementById("name").value;
  const id = document.getElementById("student").value;

  localStorage.setItem("profileName", name);
  localStorage.setItem("profileID", id);

  document.getElementById("saved").textContent = "Profile saved!";
}

function ethToGreg() {
  const y = Number(document.getElementById("ethYear").value);
  const m = Number(document.getElementById("ethMonth").value);
  const d = Number(document.getElementById("ethDay").value);

  if (!y || m < 1 || m > 13 || d < 1 || d > (m === 13 ? 6 : 30)) {
    document.getElementById("result").textContent =
      "Please enter a valid Ethiopian date.";
    return;
  }

  const date = new Date(Date.UTC(y + 7, 8, 11 + (m - 1) * 30 + d - 1));
  document.getElementById("result").textContent =
    "Gregorian: " + date.toLocaleDateString();
}

function gregToEth() {
  const value = document.getElementById("gregDate").value;

  if (!value) return;

  const date = new Date(value + "T12:00:00");
  const parts = new Intl.DateTimeFormat(
    "en-u-ca-ethiopic-nu-latn",
    {year:"numeric", month:"numeric", day:"numeric"}
  ).formatToParts(date);

  const get = type => parts.find(p => p.type === type).value;

  document.getElementById("result").textContent =
    "Ethiopian: " + get("day") + " " +
    months[Number(get("month")) - 1] + " " +
    get("year") + " E.C.";
}

document.getElementById("months").innerHTML =
  months.map((m, i) => `<p>${i + 1}. ${m}</p>`).join("");

document.getElementById("holidays").innerHTML =
  holidays.map(h => `<li>${h}</li>`).join("");

document.getElementById("ethMonth").innerHTML =
  months.map((m, i) =>
    `<option value="${i + 1}">${m}</option>`
  ).join("");

document.getElementById("todayDate").textContent =
  new Intl.DateTimeFormat("en-u-ca-ethiopic", {
    dateStyle: "full"
  }).format(new Date());

showCalendar();
renderEvents();
