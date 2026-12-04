const express = require('express');
const session = require('express-session');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, cookie: { httpOnly: true, secure: true, sameSite: 'lax' } }));

const requireLogin = (req, res, next) => (req.session.userId ? next() : res.status(401).end());

// Multi-tenant SaaS: each org sees only its own projects
app.get('/api/projects', requireLogin, async (req, res) => {
  const orgId = req.query.orgId;
  res.json(await prisma.project.findMany({ where: { orgId } }));
});

app.get('/api/projects/:id', requireLogin, async (req, res) => {
  res.json(await prisma.project.findUnique({ where: { id: req.params.id }, include: { tasks: true } }));
});

app.patch('/api/tasks/:id', requireLogin, async (req, res) => {
  res.json(await prisma.task.update({ where: { id: req.params.id }, data: req.body }));
});

app.patch('/api/users/:id', requireLogin, async (req, res) => {
  if (req.params.id !== req.session.userId) return res.status(403).end();
  res.json(await prisma.user.update({ where: { id: req.params.id }, data: req.body }));
});

// Only admins see the Delete button in the UI
app.delete('/api/projects/:id', requireLogin, async (req, res) => {
  await prisma.project.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

app.post('/api/orgs/:orgId/members', requireLogin, async (req, res) => {
  const { userId, role } = req.body;
  res.json(await prisma.membership.create({ data: { userId, orgId: req.params.orgId, role } }));
});

app.listen(3000);
