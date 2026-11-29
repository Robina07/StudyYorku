'use strict';

const express = require('express');
const path = require('path');

const app = express();
const port = 8080;

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// In-memory "database"
const DB = {
  timer: [],
  quiz: []
};

// Serve main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

/* TIMER*/
//These next couple of lines deal with storing the data ( the data is how longer the user study for--either in the stopwatch mode or the timer mode)
// Add timer entry via query params:
app.get('/addtimer', (req, res) => {
  const { mode, duration } = req.query;
  //here we are focusing on the duration of the timer used
  const dur = parseInt(duration, 10);

  if (!mode || isNaN(dur)) {
    // will print something along the lines of modes and the duration
    return res.status(400).json({ error: 'mode + duration required' });
  }

  const entry = { mode, duration: dur, date: new Date().toISOString() };
  DB.timer.push(entry);
  // the timer will save how long the user set the timer
  res.json({ message: 'timer saved', entry });
});

// Get timer history
app.get('/timer', (req, res) => {
  res.json(DB.timer);
});

/*  QUIZ */
// These next lines focus on storing the quiz scores from the user
// Add quiz score via query params: /addquiz?correct=4&total=5
app.get('/addquiz', (req, res) => {
  const { correct, total } = req.query;
  const corct = parseInt(correct, 10);
  const totl = parseInt(total, 10);

  if (isNaN(corct) || isNaN(totl)) {
    return res.status(400).json({ error: 'correct + total required' });
  }
  const entry = { correct: corct, total: totl, date: new Date().toISOString() };
  DB.quiz.push(entry);

  res.json({ message: 'quiz saved', entry });
});

// Get quiz scores
app.get('/quiz', (req, res) => {
  res.json(DB.quiz);
});

/* START SERVER */
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

module.exports = app;
