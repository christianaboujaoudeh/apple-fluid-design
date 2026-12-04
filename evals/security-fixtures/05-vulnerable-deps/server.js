const express = require('express');
const _ = require('lodash');
const axios = require('axios');
const marked = require('marked');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
const defaults = { theme: 'light', notifications: true };

app.post('/api/settings', (req, res) => {
  const settings = _.merge({}, defaults, req.body);   // user JSON deep-merged
  res.json(settings);
});

app.get('/api/preview', async (req, res) => {
  const { data } = await axios.get(req.query.url);     // fetches any URL the user gives
  res.send(marked(String(data).slice(0, 5000)));       // renders Markdown to HTML
});

app.get('/api/me', (req, res) => {
  const user = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_PUBLIC_KEY);
  res.json(user);
});

app.listen(3000);
