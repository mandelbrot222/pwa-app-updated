/*
 * Page-specific logic for managing boat/trailer moves.  This script
 * handles adding new moves to localStorage and rendering the list
 * of existing moves.  Each move includes a date, time, description
 * and boat/trailer details.
 */

// Ensure the user is authenticated before allowing interaction
ensureLoggedIn();

const SCHEDULE_KEY = 'schedules';

// FullCalendar instance for this page
let scheduleCalendar;

/**
 * Convert the stored schedule items into FullCalendar event objects.
 * Each event uses the description as the title and combines date and
 * time fields into an ISO date string.  Additional details are stored
 * in the extendedProps property.
 */
function transformSchedulesToEvents() {
  return getItems(SCHEDULE_KEY).map(item => ({
    title: item.description,
    start: `${item.date}T${item.time}`,
    extendedProps: { details: item.details }
  }));
}

/**
 * Initialise the FullCalendar instance and render it into the
 * element with id "calendar".  This should only be called once.
 */
function initCalendar() {
  const calendarEl = document.getElementById('calendar');
  if (!calendarEl) return;
  scheduleCalendar = new FullCalendar.Calendar(calendarEl, {
    initialView: 'dayGridMonth',
    height: 'auto',
    events: transformSchedulesToEvents(),
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay'
    }
  });
  scheduleCalendar.render();
}

/**
 * Refresh the events displayed on the calendar.  Called after
 * adding or removing schedule items.
 */
function refreshCalendar() {
  if (scheduleCalendar) {
    const events = transformSchedulesToEvents();
    scheduleCalendar.removeAllEvents();
    events.forEach(ev => scheduleCalendar.addEvent(ev));
  }
}

/**
 * Render the list of scheduled moves from localStorage.  Also
 * refreshes the calendar events once complete.
 */
function renderSchedules() {
  const list = getItems(SCHEDULE_KEY);
  const ul = document.getElementById('schedule-list');
  if (ul) {
    ul.innerHTML = '';
    list.forEach((item, index) => {
      const li = document.createElement('li');
      li.textContent = `${item.date} ${item.time} – ${item.description} (Details: ${item.details})`;
      const btn = document.createElement('button');
      btn.textContent = 'Delete';
      btn.addEventListener('click', () => {
        deleteItem(SCHEDULE_KEY, index);
        renderSchedules();
      });
      li.appendChild(btn);
      ul.appendChild(li);
    });
  }
  // update calendar events after rendering list
  refreshCalendar();
}

// Bind form submission handler
const scheduleForm = document.getElementById('schedule-form');
if (scheduleForm) {
  scheduleForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const newItem = {
      date: document.getElementById('schedule-date').value,
      time: document.getElementById('schedule-time').value,
      description: document.getElementById('schedule-desc').value.trim(),
      details: document.getElementById('schedule-details').value.trim()
    };
    saveItem(SCHEDULE_KEY, newItem);
    scheduleForm.reset();
    renderSchedules();
  });
}

// Initialise the calendar and render existing schedules on load
initCalendar();
renderSchedules();