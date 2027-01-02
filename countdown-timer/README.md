
# Countdown Timer & Event Countdown

A simple and responsive event countdown application built using HTML, CSS, and vanilla JavaScript. Create events, track the remaining time, and manage your upcoming occasions.

## Features

- Create events with a name, date, and time.
- Display live countdowns in days, hours, minutes, and seconds.
- Show a completion message when an event reaches its target time.
- Delete events whenever needed.
- Save events in browser localStorage.
- Restore saved events after refreshing the page.
- Validate event details and prevent past dates.
- Responsive layout for desktop and mobile devices.

## Technologies Used

- **HTML5** – Semantic page structure and form elements.
- **CSS3** – Styling, responsive layout, and visual design.
- **JavaScript** – Countdown calculations, event management, and DOM manipulation.
- **localStorage** – Persistent storage of event data.

## How to Use

1. Open `index.html` in your web browser.
2. Enter an event name.
3. Select the event date.
4. Select the event time.
5. Click **Add Event**.
6. Watch the countdown update every second.
7. Click **Delete** to remove an event.

## Project Structure

```text
countdown-timer/
├── index.html
├── style.css
├── script.js
├── project.json
└── README.md
```

## Storage

Events are stored locally in the browser using the following key:

`countdown-timer:events`

No account or API key is required.

## What I Learned

- Working with JavaScript dates and timestamps.
- Updating countdown timers using `setInterval()`.
- Handling forms and validating user input.
- Creating and updating HTML elements using DOM manipulation.
- Saving and retrieving data with localStorage.
- Building responsive interfaces using CSS Grid and Flexbox.

## License

This project is part of the Vanilla JS Projects Hub repository.
