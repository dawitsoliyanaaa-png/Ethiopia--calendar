
const months = [
"መስከረም","ጥቅምት","ኅዳር","ታኅሣሥ",
"ጥር","የካቲት","መጋቢት","ሚያዝያ",
"ግንቦት","ሰኔ","ሐምሌ","ነሐሴ","ጳጉሜን"
];

const weekdays = [
"እሑድ","ሰኞ","ማክሰኞ","ረቡዕ",
"ሐሙስ","ዓርብ","ቅዳሜ"
];

const holidays = [
{m:1,d:1,n:"እንቁጣጣሽ"},
{m:1,d:17,n:"መስቀል"},
{m:4,d:29,n:"ገና"},
{m:5,d:11,n:"ጥምቀት"},
{m:8,d:23,n:"የዓድዋ ድል በዓል"}
];

const leap = y => y % 4 === 3;

const daysInMonth = (y,m) =>
m === 13 ? (leap(y) ? 6 : 5) : 30;

function ethToJdn(y,m,d) {
return 1724221 + 365*(y-1) +
Math.floor(y/4) + 30*(m-1) + d-1;
}

function jdnToEth(j) {
let r=j-1724221;
let era=Math.floor(r/1461);
let rem=r%1461;
let y=4*era+Math.floor(rem/365);
let day=rem%365;

if(rem===1460) {
if(y%4===0) day=365;
else y--;
}

return {
year:y+1,
month:Math.floor(day/30)+1,
day:day%30+1
};
}

function gregToJdn(y,m,d) {
let a=Math.floor((14-m)/12);
let yy=y+4800-a;
let mm=m+12*a-3;

return d+Math.floor((153*mm+2)/5)+
365*yy+Math.floor(yy/4)-
Math.floor(yy/100)+Math.floor(yy/400)-32045;
}

function jdnToGreg(j) {
let a=j+32044;
let b=Math.floor((4*a+3)/146097);
let c=a-Math.floor(146097*b/4);
let d=Math.floor((4*c+3)/1461);
let e=c-Math.floor(1461*d/4);
let m=Math.floor((5*e+2)/153);

return {
day:e-Math.floor((153*m+2)/153)+1,
month:m+3-12*Math.floor(m/10),
year:100*b+d-4800+Math.floor(m/10)
};
}

function formatEth(e) {
return `${e.year} ${months[e.month-1]} ${e.day}`;
}

function formatGreg(g) {
return `${g.day}/${g.month}/${g.year}`;
}

function dateKey(e) {
return `${e.year}-${String(e.month).padStart(2,'0')}-${String(e.day).padStart(2,'0')}`;
}

const now=new Date();

const today=jdnToEth(
gregToJdn(now.getFullYear(),now.getMonth()+1,now.getDate())
);

let viewYear=today.year;
let viewMonth=today.month;

let events=[];

try {
events=JSON.parse(localStorage.getItem('ethiopianCalendarEvents')||'[]');
} catch(e) {
events=[];
}

function save() {
localStorage.setItem('ethiopianCalendarEvents',JSON.stringify(events));
refreshAll();
}

function toast(msg) {
let el=document.getElementById('toast');
el.textContent=msg;
el.classList.add('show');
setTimeout(()=>el.classList.remove('show'),2200);
}

function showPage(name) {
document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden'));
document.getElementById('page-'+name).classList.remove('hidden');

document.querySelectorAll('.nav button').forEach(b=>
b.classList.toggle('active',b.dataset.page===name)
);

document.getElementById('crumb').textContent='Workspace / '+name;

if(name==='calendar') renderCalendar();
if(name==='events') renderEvents();
if(name==='today') renderTodayEvents();
if(name==='upcoming') renderUpcoming();
if(name==='categories') renderCategories();

window.scrollTo({top:0,behavior:'smooth'});
}

document.getElementById('nav').addEventListener('click',e=>{
let b=e.target.closest('button[data-page]');
if(b) showPage(b.dataset.page);
});

function fillMonths() {
['monthSelect','quickMonth','eventMonth'].forEach(id=>{
months.forEach((m,i)=>{
let o=document.createElement('option');
o.value=i+1;
o.textContent=m;
document.getElementById(id).appendChild(o);
});
});
}

function renderHeader() {
let g={
year:now.getFullYear(),
month:now.getMonth()+1,
day:now.getDate()
};

document.getElementById('topDate').textContent=formatEth(today);
document.getElementById('dashEth').textContent=formatEth(today);
document.getElementById('dashGreg').textContent='Gregorian: '+formatGreg(g);
document.getElementById('todayEth').textContent=formatEth(today);
document.getElementById('todayGreg').textContent='Gregorian: '+formatGreg(g);
document.getElementById('statYear').textContent=today.year;
document.getElementById('statMonth').textContent=months[today.month-1];
}

function renderCalendar() {
document.getElementById('monthTitle').textContent=
months[viewMonth-1]+' '+viewYear;

let cal=document.getElementById('calendar');
cal.innerHTML='';

weekdays.forEach(w=>{
let el=document.createElement('div');
el.className='cell week';
el.textContent=w;
cal.appendChild(el);
});

let first=jdnToGreg(ethToJdn(viewYear,viewMonth,1));

let offset=new Date(Date.UTC(
first.year,first.month-1,first.day
)).getUTCDay();

for(let i=0;i<offset;i++) {
let b=document.createElement('div');
b.className='cell blank';
cal.appendChild(b);
}

for(let d=1;d<=daysInMonth(viewYear,viewMonth);d++) {
let el=document.createElement('div');
el.className='cell';

if(viewYear===today.year &&
viewMonth===today.month && d===today.day) {
el.classList.add('today-date');
}

let h=holidays.find(x=>x.m===viewMonth && x.d===d);

if(h) el.classList.add('holiday');

el.textContent=d;

if(h) {
let s=document.createElement('span');
s.className='small';
s.textContent=h.n;
el.appendChild(s);
}

let dayEvents=events.filter(x=>
x.date===dateKey({
year:viewYear,
month:viewMonth,
day:d
})
);

dayEvents.forEach(x=>{
let s=document.createElement('span');
s.className='event-dot';
s.textContent='● '+x.title;
el.appendChild(s);
});

cal.appendChild(el);
}

document.getElementById('monthSelect').value=viewMonth;
document.getElementById('yearSelect').value=viewYear;
}

function changeMonth(n) {
viewMonth+=n;

if(viewMonth>13) {
viewMonth=1;
viewYear++;
}

if(viewMonth<1) {
viewMonth=13;
viewYear--;
}

renderCalendar();
}

function goToday() {
viewYear=today.year;
viewMonth=today.month;
renderCalendar();
}

function selectMonth() {
viewMonth=+document.getElementById('monthSelect').value;
renderCalendar();
}

function selectYear() {
let y=+document.getElementById('yearSelect').value;

if(y<1 || !Number.isInteger(y))
return toast('Enter a valid year');

viewYear=y;
renderCalendar();
}

function quickConvert() {
let y=+document.getElementById('quickYear').value;
let m=+document.getElementById('quickMonth').value;
let d=+document.getElementById('quickDay').value;

if(!y || m<1 || m>13 || d<1 || d>daysInMonth(y,m))
return toast('Please enter a valid Ethiopian date');

document.getElementById('quickResult').textContent=
'Gregorian date: '+formatGreg(jdnToGreg(ethToJdn(y,m,d)));
}

function addEvent() {
let title=document.getElementById('eventTitle').value.trim();
let y=+document.getElementById('eventYear').value;
let m=+document.getElementById('eventMonth').value;
let d=+document.getElementById('eventDay').value;

if(!title || !y || m<1 || m>13 || d<1 || d>daysInMonth(y,m))
return toast('Please complete the title and date');

events.push({
id:Date.now(),
title,
date:dateKey({year:y,month:m,day:d}),
time:document.getElementById('eventTime').value,
category:document.getElementById('eventCategory').value,
notes:document.getElementById('eventNotes').value.trim()
});

['eventTitle','eventYear','eventDay','eventTime','eventNotes']
.forEach(id=>document.getElementById(id).value='');

save();
toast('Event saved successfully');
}

function eventDateLabel(key) {
let [y,m,d]=key.split('-').map(Number);
return `${d} ${months[m-1]} ${y}`;
}

function eventCard(e) {
let div=document.createElement('div');
div.className='event-item';

let info=document.createElement('div');
let b=document.createElement('strong');
let sm=document.createElement('small');

b.textContent=e.title;

sm.textContent=eventDateLabel(e.date)+
(e.time?' · '+e.time:'')+
' · '+e.category+
(e.notes?' · '+e.notes:'');

info.append(b,sm);

let del=document.createElement('button');
del.className='btn danger';
del.textContent='Delete';

del.onclick=()=>{
events=events.filter(x=>x.id!==e.id);
save();
toast('Event deleted');
};

div.append(info,del);
return div;
}

function sortedEvents() {
return [...events].sort((a,b)=>
a.date.localeCompare(b.date) ||
(a.time||'').localeCompare(b.time||'')
);
}

function fillList(id,list,empty) {
let el=document.getElementById(id);
el.innerHTML='';

if(!list.length) {
el.innerHTML='<div class="empty">'+empty+'</div>';
return;
}

list.forEach(e=>el.appendChild(eventCard(e)));
}

function renderEvents() {
fillList('allEvents',sortedEvents(),'No events saved yet.');
}

function renderUpcoming() {
fillList('upcomingEvents',
sortedEvents().filter(e=>e.date>=dateKey(today)),
'No upcoming events.');
}

function renderTodayEvents() {
fillList('todayEvents',
sortedEvents().filter(e=>e.date===dateKey(today)),
'No events scheduled for today.');
}

function renderCategories() {
let names=['Personal','Work','Family','Holiday','Other'];
let el=document.getElementById('categoryList');
el.innerHTML='';

names.forEach(n=>{
let div=document.createElement('div');
div.className='category-item';

let s=document.createElement('strong');
s.textContent=n;

let tag=document.createElement('span');
tag.className='tag';
tag.textContent=events.filter(e=>e.category===n).length+' events';

div.append(s,tag);
el.appendChild(div);
});
}

function refreshAll() {
document.getElementById('statEvents').textContent=events.length;

document.getElementById('statUpcoming').textContent=
events.filter(e=>e.date>=dateKey(today)).length;

fillList('dashUpcoming',
sortedEvents().filter(e=>e.date>=dateKey(today)).slice(0,4),
'No upcoming events yet.');

renderCalendar();

if(!document.getElementById('page-events').classList.contains('hidden'))
renderEvents();

if(!document.getElementById('page-upcoming').classList.contains('hidden'))
renderUpcoming();

if(!document.getElementById('page-today').classList.contains('hidden'))
renderTodayEvents();

if(!document.getElementById('page-categories').classList.contains('hidden'))
renderCategories();
}

function saveSettings() {
localStorage.setItem(
'ethiopianCalendarLanguage',
document.getElementById('language').value
);
toast('Settings saved');
}

function clearEvents() {
if(!confirm('Delete all saved events? This cannot be undone.'))
return;

events=[];
save();
toast('All events deleted');
}

fillMonths();
renderHeader();
refreshAll();

document.getElementById('eventYear').value=today.year;
document.getElementById('eventMonth').value=today.month;

document.getElementById('quickYear').value=today.year;
document.getElementById('quickMonth').value=today.month;
document.getElementById('quickDay').value=today.day;

document.getElementById('language').value=
localStorage.getItem('ethiopianCalendarLanguage')||'en';

