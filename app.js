const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./models/db');

// Import controller functions
const { 
  getAllProjects, 
  createProject, 
  updateProject, 
  deleteProject 
} = require('./controllers/projectController');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ========== ROUTES ==========
app.get('/api/projects', getAllProjects);        // GET all projects
app.post('/api/projects', createProject);        // CREATE new project
app.put('/api/projects/:id', updateProject);     // UPDATE project by id
app.delete('/api/projects/:id', deleteProject);  // DELETE project by id

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;