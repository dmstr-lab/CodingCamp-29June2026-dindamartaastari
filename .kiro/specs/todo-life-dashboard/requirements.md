# Requirements Document

## Introduction

The To-Do Life Dashboard is a client-side web application that helps users organize their day in a single, clean interface. It displays the current time and date with a personalized greeting, a configurable Pomodoro focus timer, a full-featured to-do list, and a quick-links panel for favourite websites. All data is persisted using the browser's Local Storage API. The application is built with plain HTML, CSS, and Vanilla JavaScript — no frameworks, no backend server. It supports a light/dark mode toggle and allows the user to set a custom name for the greeting and configure the Pomodoro timer duration.

---

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **Greeting_Widget**: The UI component that displays the current time, date, and a time-of-day greeting message.
- **Focus_Timer**: The UI component that implements a configurable countdown (Pomodoro-style) timer.
- **Task_Manager**: The UI component that manages the to-do list (add, edit, complete, delete tasks).
- **Quick_Links**: The UI component that displays user-defined shortcut buttons linking to external URLs.
- **Theme_Controller**: The module responsible for switching between light and dark visual themes.
- **Storage**: The browser Local Storage API used to persist all user data client-side.
- **Task**: A single to-do item consisting of a text description and a completion state.
- **Quick_Link**: A user-defined record containing a label and a URL.
- **Pomodoro_Session**: A single countdown interval from the configured duration down to zero.
- **Custom_Name**: The user-configured display name shown in the greeting.

---

## Requirements

### Requirement 1: Greeting Widget

**User Story:** As a user, I want to see the current time, date, and a personalised greeting when I open the Dashboard, so that I immediately feel oriented and welcomed.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display the current time in HH:MM format, updating every second.
2. THE Greeting_Widget SHALL display the current full date (day name, day number, month name, year).
3. WHEN the current hour is between 05:00 and 11:59, THE Greeting_Widget SHALL display "Good Morning".
4. WHEN the current hour is between 12:00 and 17:59, THE Greeting_Widget SHALL display "Good Afternoon".
5. WHEN the current hour is between 18:00 and 20:59, THE Greeting_Widget SHALL display "Good Evening".
6. WHEN the current hour is between 21:00 and 04:59, THE Greeting_Widget SHALL display "Good Night".
7. WHERE a Custom_Name has been saved, THE Greeting_Widget SHALL append the Custom_Name to the greeting message (e.g., "Good Morning, Dinda").
8. WHERE no Custom_Name has been saved, THE Greeting_Widget SHALL display the greeting without a name.

---

### Requirement 2: Custom Name in Greeting

**User Story:** As a user, I want to set my own name so that the greeting addresses me personally.

#### Acceptance Criteria

1. THE Dashboard SHALL provide an input field for the user to enter a Custom_Name.
2. WHEN the user submits a non-empty Custom_Name, THE Storage SHALL persist the Custom_Name under the key `dashboard_custom_name`.
3. WHEN the Dashboard loads, THE Greeting_Widget SHALL read the Custom_Name from Storage and display it in the greeting.
4. WHEN the user clears the Custom_Name input and saves, THE Storage SHALL remove the `dashboard_custom_name` key and THE Greeting_Widget SHALL display the greeting without a name.
5. IF the Custom_Name exceeds 50 characters, THEN THE Dashboard SHALL reject the input and display an inline validation message without saving.

---

### Requirement 3: Focus Timer

**User Story:** As a user, I want a countdown timer I can start, stop, and reset so that I can focus on tasks using the Pomodoro technique.

#### Acceptance Criteria

1. THE Focus_Timer SHALL display the remaining time in MM:SS format.
2. WHEN the user presses Start, THE Focus_Timer SHALL begin counting down from the configured duration, decrementing by one second each second.
3. WHEN the user presses Stop, THE Focus_Timer SHALL pause the countdown at the current remaining time.
4. WHEN the user presses Reset, THE Focus_Timer SHALL restore the displayed time to the configured duration without starting the countdown.
5. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL stop automatically and play a notification sound or display a visible alert to the user.
6. WHILE the countdown is running, THE Focus_Timer SHALL disable the Start button and enable the Stop button.
7. WHILE the countdown is not running, THE Focus_Timer SHALL enable the Start button and disable the Stop button.

---

### Requirement 4: Configurable Pomodoro Duration

**User Story:** As a user, I want to change the Pomodoro session length so that I can adapt the timer to my preferred work rhythm.

#### Acceptance Criteria

1. THE Focus_Timer SHALL provide an input control that accepts a duration value in whole minutes between 1 and 120 (inclusive).
2. WHEN the user saves a valid duration, THE Storage SHALL persist the value under the key `dashboard_pomodoro_minutes`.
3. WHEN the Dashboard loads, THE Focus_Timer SHALL read the duration from Storage; IF no value is stored, THEN THE Focus_Timer SHALL default to 25 minutes.
4. WHEN the user saves a new duration, THE Focus_Timer SHALL reset the display to the new duration immediately.
5. IF the user enters a value outside the range 1–120 or a non-integer value, THEN THE Focus_Timer SHALL reject the input and display an inline validation message without saving.

---

### Requirement 5: To-Do List — Add Tasks

**User Story:** As a user, I want to add tasks to a list so that I can track what I need to do.

#### Acceptance Criteria

1. THE Task_Manager SHALL provide a text input field and an "Add" button for entering new tasks.
2. WHEN the user submits a non-empty task description, THE Task_Manager SHALL append the Task to the list and persist all tasks to Storage under the key `dashboard_tasks`.
3. IF the user attempts to submit an empty task description, THEN THE Task_Manager SHALL reject the submission and display an inline validation message.
4. WHEN the Dashboard loads, THE Task_Manager SHALL read all tasks from Storage and render them in the list.
5. THE Task_Manager SHALL support adding tasks by pressing the Enter key as well as clicking the "Add" button.

---

### Requirement 6: To-Do List — Edit Tasks

**User Story:** As a user, I want to edit existing tasks so that I can correct or update their descriptions.

#### Acceptance Criteria

1. THE Task_Manager SHALL provide an edit action for each Task in the list.
2. WHEN the user activates the edit action on a Task, THE Task_Manager SHALL replace the task's display text with an editable text input pre-filled with the current description.
3. WHEN the user confirms the edit with a non-empty description, THE Task_Manager SHALL update the Task text in the list and persist the updated tasks to Storage.
4. IF the user confirms the edit with an empty description, THEN THE Task_Manager SHALL reject the change and retain the original task description.
5. WHEN the user cancels the edit, THE Task_Manager SHALL restore the original task description without saving any changes.

---

### Requirement 7: To-Do List — Complete and Delete Tasks

**User Story:** As a user, I want to mark tasks as done and delete tasks I no longer need so that I can keep my list current.

#### Acceptance Criteria

1. THE Task_Manager SHALL display a checkbox or toggle for each Task.
2. WHEN the user toggles the completion control on a Task, THE Task_Manager SHALL update the Task's completion state and persist the updated tasks to Storage.
3. WHILE a Task is marked as complete, THE Task_Manager SHALL apply a visual distinction (e.g., strikethrough text and reduced opacity) to differentiate it from incomplete tasks.
4. THE Task_Manager SHALL provide a delete action for each Task.
5. WHEN the user activates the delete action on a Task, THE Task_Manager SHALL remove the Task from the list and persist the updated tasks to Storage.

---

### Requirement 8: Quick Links

**User Story:** As a user, I want to add shortcut buttons to my favourite websites so that I can open them with a single click.

#### Acceptance Criteria

1. THE Quick_Links SHALL provide a form for adding a new Quick_Link with a label field and a URL field.
2. WHEN the user submits a new Quick_Link with a non-empty label and a valid URL, THE Quick_Links SHALL add the link to the panel and persist all links to Storage under the key `dashboard_quick_links`.
3. IF the user submits a Quick_Link with an empty label or an invalid URL format, THEN THE Quick_Links SHALL reject the submission and display an inline validation message.
4. WHEN the Dashboard loads, THE Quick_Links SHALL read all links from Storage and render them as clickable buttons.
5. WHEN the user clicks a Quick_Link button, THE Dashboard SHALL open the associated URL in a new browser tab.
6. THE Quick_Links SHALL provide a delete action for each link.
7. WHEN the user activates the delete action on a Quick_Link, THE Quick_Links SHALL remove the link from the panel and persist the updated links to Storage.

---

### Requirement 9: Light/Dark Mode

**User Story:** As a user, I want to switch between a light and a dark colour theme so that I can use the Dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a toggle control for switching between light and dark themes.
2. WHEN the user activates the theme toggle, THE Theme_Controller SHALL switch the active theme between light and dark.
3. WHEN the user switches the theme, THE Storage SHALL persist the selected theme under the key `dashboard_theme`.
4. WHEN the Dashboard loads, THE Theme_Controller SHALL read the saved theme from Storage and apply it; IF no theme is stored, THEN THE Theme_Controller SHALL default to the user's OS-level colour preference via the `prefers-color-scheme` media query.
5. WHILE the dark theme is active, THE Dashboard SHALL use a dark background colour with light foreground text that maintains a contrast ratio of at least 4.5:1.
6. WHILE the light theme is active, THE Dashboard SHALL use a light background colour with dark foreground text that maintains a contrast ratio of at least 4.5:1.

---

### Requirement 10: Data Persistence and Storage

**User Story:** As a user, I want my tasks, links, settings, and preferences to be remembered between sessions so that I don't have to re-enter them every time I open the Dashboard.

#### Acceptance Criteria

1. THE Storage SHALL persist all user data (tasks, quick links, custom name, pomodoro duration, theme) exclusively in the browser's Local Storage API with no network requests.
2. WHEN the Dashboard loads, THE Dashboard SHALL read all persisted data from Storage and restore the UI state before rendering is complete.
3. IF Local Storage is unavailable or throws an error, THEN THE Dashboard SHALL display a non-blocking warning message and continue to function in a stateless mode for the current session.

---

### Requirement 11: Browser Compatibility and Technical Constraints

**User Story:** As a developer, I want the Dashboard built with plain HTML, CSS, and Vanilla JavaScript so that it runs in any modern browser without dependencies.

#### Acceptance Criteria

1. THE Dashboard SHALL be structured using a single HTML file that references one external CSS file and one external JavaScript file.
2. THE Dashboard SHALL use only standard Vanilla JavaScript with no external libraries or frameworks.
3. THE Dashboard SHALL function correctly in the latest stable versions of Chrome, Firefox, Edge, and Safari.
4. THE Dashboard SHALL load and render fully within 2 seconds on a standard desktop connection.
5. THE Dashboard SHALL store all JavaScript in a single file located at `js/` and all CSS in a single file located at `css/`.

---

### Requirement 12: Responsive and Accessible UI

**User Story:** As a user, I want the Dashboard to be easy to read and use regardless of my screen size, so that I can use it comfortably on both desktop and laptop screens.

#### Acceptance Criteria

1. THE Dashboard SHALL render without horizontal scrolling on viewport widths of 768px and above.
2. THE Dashboard SHALL maintain clear visual hierarchy with readable typography (minimum 14px base font size).
3. WHEN the user interacts with any interactive control (button, input, checkbox), THE Dashboard SHALL provide visible focus indicators to support keyboard navigation.
4. THE Dashboard SHALL use semantic HTML elements (e.g., `<button>`, `<input>`, `<label>`) to support assistive technologies.
