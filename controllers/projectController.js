const db = require('../models/db');

// GET all projects
const getAllProjects = (req, res) => {
  try {
    const projects = db.prepare('SELECT * FROM projects').all();
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
};


// POST - Create new project
const createProject = (req, res) => {
  try {
    const { project_name, bureau, status, priority, start_date, end_date, description } = req.body;

    const result = db.prepare(`
      INSERT INTO projects (project_name, bureau, status, priority, start_date, end_date, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(project_name, bureau, status, priority, start_date, end_date, description);

    res.json({ message: 'Project created!', id: result.lastInsertRowid });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create project' });
  }
};


// PUT - Update existing project
const updateProject = (req, res) => {
  try {
    const { id } = req.params;
    const { project_name, bureau, status, priority, start_date, end_date, description } = req.body;

    db.prepare(`
      UPDATE projects
      SET project_name=?, bureau=?, status=?, priority=?, start_date=?, end_date=?, description=?
      WHERE id=?
    `).run(project_name, bureau, status, priority, start_date, end_date, description, id);

    res.json({ message: 'Project updated!' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update project' });
  }
};


// DELETE - Remove project
const deleteProject = (req, res) => {
  try {
    const { id } = req.params;

    db.prepare('DELETE FROM projects WHERE id = ?').run(id);

    res.json({ message: 'Project deleted!' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete project' });
  }
};


module.exports = { getAllProjects, createProject, updateProject, deleteProject };