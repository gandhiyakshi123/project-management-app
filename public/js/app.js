// ===== API URL =====
// Automatically uses Railway URL when live, localhost when developing
const API = window.location.hostname === 'localhost'
  ? 'http://localhost:3000/api/projects'
  : '/api/projects';

// ===== GLOBAL VARIABLES =====
let allProjects = [];
let deleteId = null;
let dataTable = null;

// ===== WHEN PAGE LOADS =====
document.addEventListener('DOMContentLoaded', () => {
  setCurrentDate();
  fetchProjects();
  setupSidebarToggle();
});

// ===== SET CURRENT DATE IN TOPBAR =====
function setCurrentDate() {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('currentDate').textContent = new Date().toLocaleDateString('en-US', options);
}

// ===== SIDEBAR TOGGLE =====
function setupSidebarToggle() {
  document.getElementById('sidebarToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
    document.getElementById('content').classList.toggle('expanded');
  });
}

// ===== SHOW SECTIONS (Dashboard / Projects / Analytics) =====
function showSection(section) {
  // Hide all sections
  document.querySelectorAll('.section').forEach(s => s.style.display = 'none');

  // Show selected section
  document.getElementById(section).style.display = 'block';

  // Update page title
  const titles = {
    dashboard: 'Dashboard',
    projects: 'Projects',
    charts: 'Analytics'
  };
  document.getElementById('pageTitle').textContent = titles[section];

  // updates breadcrumb too
  document.getElementById('breadcrumbText').textContent = titles[section];

  // Update active sidebar link
  document.querySelectorAll('#sidebar ul li').forEach(li => li.classList.remove('active'));
  event.target.closest('li').classList.add('active');

  // Render analytics charts when switching to that section
  if (section === 'charts') renderAnalyticsCharts();
}

// ===== FETCH ALL PROJECTS FROM BACKEND =====
async function fetchProjects() {
  try {
    const response = await fetch(API);
    allProjects = await response.json();

    updateSummaryCards();
    renderProjectsTable(allProjects);
    renderDashboardCharts();
    renderRecentProjects();

  } catch (error) {
    showToast('Failed to load projects', 'danger');
  }
}

// ===== UPDATE SUMMARY CARDS =====
function updateSummaryCards() {
  document.getElementById('totalProjects').textContent = allProjects.length;

  document.getElementById('inProgressCount').textContent =
    allProjects.filter(p => p.status === 'In Progress').length;

  document.getElementById('completedCount').textContent =
    allProjects.filter(p => p.status === 'Completed').length;

  document.getElementById('criticalCount').textContent =
    allProjects.filter(p => p.priority === 'Critical').length;
}

// ===== RENDER PROJECTS TABLE =====
function renderProjectsTable(projects) {
  // Step 1 - Destroy existing DataTable first if it exists
  if (dataTable) {
    dataTable.destroy();
    dataTable = null;
  }

  // Step 2 - Clear the table body manually
  const tbody = document.getElementById('projectsBody');
  tbody.innerHTML = '';

  // Step 3 - Rebuild rows with fresh data
  projects.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td>${p.id}</td>
        <td><strong>${p.project_name}</strong></td>
        <td>${p.bureau}</td>
        <td><span class="badge-status ${getStatusClass(p.status)}">${p.status}</span></td>
        <td><span class="badge-priority ${getPriorityClass(p.priority)}">${p.priority}</span></td>
        <td>${p.start_date || '-'}</td>
        <td>${p.end_date || '-'}</td>
        <td>
          <button class="btn-action btn-edit me-1" onclick="openEditModal(${p.id})" title="Edit">
            <i class="fa fa-pen"></i>
          </button>
          <button class="btn-action btn-delete" onclick="openDeleteModal(${p.id})" title="Delete">
            <i class="fa fa-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });

  // Step 4 - Reinitialize DataTable with fresh data
  dataTable = $('#projectsTable').DataTable({
    pageLength: 10,
    order: [[0, 'desc']],
    columnDefs: [{ orderable: false, targets: 7 }],
    // This makes sure old data is cleared before redraw
    retrieve: false,
    destroy: true
  });

  // Step 5 - Reset any active filters after refresh
  $.fn.dataTable.ext.search = [];
}

// ===== RENDER RECENT PROJECTS (Dashboard) =====
function renderRecentProjects() {
  const tbody = document.getElementById('recentProjects');
  const recent = [...allProjects].slice(-5).reverse();
  tbody.innerHTML = '';

  recent.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td><strong>${p.project_name}</strong></td>
        <td>${p.bureau}</td>
        <td><span class="badge-status ${getStatusClass(p.status)}">${p.status}</span></td>
        <td><span class="badge-priority ${getPriorityClass(p.priority)}">${p.priority}</span></td>
        <td>${p.end_date || '-'}</td>
      </tr>
    `;
  });
}

// ===== RENDER DASHBOARD CHARTS =====
function renderDashboardCharts() {
  renderStatusChart('statusChart');
  renderPriorityChart('priorityChart');
  renderBureauChart('bureauChart');
}

// ===== RENDER ANALYTICS CHARTS =====
function renderAnalyticsCharts() {
  renderStatusChart('statusChart2');
  renderBureauChart('bureauChart2');
  renderPriorityChart('priorityChart2');
}

// ===== STATUS CHART (Donut) =====
function renderStatusChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  // Destroy existing chart if any
  if (canvas._chart) canvas._chart.destroy();

  const statuses = ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'];
  const counts = statuses.map(s => allProjects.filter(p => p.status === s).length);

  canvas._chart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: statuses,
      datasets: [{
        data: counts,
        backgroundColor: ['#4361ee', '#2ec4b6', '#f4a261', '#4caf50', '#e63946'],
        borderWidth: 0,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom', labels: { padding: 15, font: { size: 11 } } }
      },
      cutout: '65%'
    }
  });
}

// ===== PRIORITY CHART (Bar) =====
function renderPriorityChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  if (canvas._chart) canvas._chart.destroy();

  const priorities = ['Low', 'Medium', 'High', 'Critical'];
  const counts = priorities.map(p => allProjects.filter(proj => proj.priority === p).length);

  canvas._chart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: priorities,
      datasets: [{
        label: 'Projects',
        data: counts,
        backgroundColor: ['#4caf50', '#f4a261', '#e63946', '#3d0000'],
        borderRadius: 8,
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: '#f0f0f0' } },
        x: { grid: { display: false } }
      }
    }
  });
}

// ===== BUREAU CHART (Bar) =====
function renderBureauChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  if (canvas._chart) canvas._chart.destroy();

  const bureaus = [...new Set(allProjects.map(p => p.bureau))];
  const counts = bureaus.map(b => allProjects.filter(p => p.bureau === b).length);
  const colors = bureaus.map((_, i) => `hsl(${(i * 47) % 360}, 65%, 55%)`);

  canvas._chart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: bureaus,
      datasets: [{
        label: 'Projects',
        data: counts,
        backgroundColor: colors,
        borderRadius: 8,
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: '#f0f0f0' } },
        x: { grid: { display: false } }
      }
    }
  });
}

// ===== FILTER PROJECTS =====
function filterProjects() {
  const status = document.getElementById('filterStatus').value;
  const priority = document.getElementById('filterPriority').value;
  const bureau = document.getElementById('filterBureau').value.toLowerCase();

  // Use DataTable's built-in search instead of re-rendering
  if (dataTable) {
    // Clear previous filters
    $.fn.dataTable.ext.search = [];

    // Add our custom filter
    $.fn.dataTable.ext.search.push(function(settings, data) {
      const rowStatus   = data[3]; // column index 3 = Status
      const rowPriority = data[4]; // column index 4 = Priority
      const rowBureau   = data[2]; // column index 2 = Bureau

      const statusMatch   = status === '' || rowStatus === status;
      const priorityMatch = priority === '' || rowPriority === priority;
      const bureauMatch   = bureau === '' || rowBureau.toLowerCase().includes(bureau);

      return statusMatch && priorityMatch && bureauMatch;
    });

    dataTable.draw(); // Redraw table with filters applied
  }
}

// ===== RESET FILTERS =====
function resetFilters() {
  document.getElementById('filterStatus').value = '';
  document.getElementById('filterPriority').value = '';
  document.getElementById('filterBureau').value = '';

  // Clear all custom filters
  $.fn.dataTable.ext.search = [];
  if (dataTable) dataTable.draw();
}

// ===== OPEN ADD MODAL =====
function openAddModal() {
  document.getElementById('modalTitle').innerHTML = '<i class="fa fa-plus-circle me-2"></i>Add New Project';
  document.getElementById('projectId').value = '';
  document.getElementById('projectName').value = '';
  document.getElementById('bureau').value = '';
  document.getElementById('status').value = '';
  document.getElementById('priority').value = '';
  document.getElementById('startDate').value = '';
  document.getElementById('endDate').value = '';
  document.getElementById('description').value = '';
  clearValidation();
}

// ===== OPEN EDIT MODAL =====
function openEditModal(id) {
  const project = allProjects.find(p => p.id === id);
  if (!project) return;

  document.getElementById('modalTitle').innerHTML = '<i class="fa fa-pen me-2"></i>Edit Project';
  document.getElementById('projectId').value = project.id;
  document.getElementById('projectName').value = project.project_name;
  document.getElementById('bureau').value = project.bureau;
  document.getElementById('status').value = project.status;
  document.getElementById('priority').value = project.priority;
  document.getElementById('startDate').value = project.start_date;
  document.getElementById('endDate').value = project.end_date;
  document.getElementById('description').value = project.description;
  clearValidation();

  // Open the modal
  new bootstrap.Modal(document.getElementById('projectModal')).show();
}

// ===== SAVE PROJECT (Add or Edit) =====
async function saveProject() {
  // Validate form
  if (!validateForm()) return;

  const id = document.getElementById('projectId').value;
  const data = {
    project_name: document.getElementById('projectName').value,
    bureau: document.getElementById('bureau').value,
    status: document.getElementById('status').value,
    priority: document.getElementById('priority').value,
    start_date: document.getElementById('startDate').value,
    end_date: document.getElementById('endDate').value,
    description: document.getElementById('description').value
  };

  try {
    if (id) {
      // UPDATE existing project
      await fetch(`${API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      showToast('✅ Project updated successfully!', 'success');
    } else {
      // CREATE new project
      await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      showToast('✅ Project created successfully!', 'success');
    }

    // Close modal and refresh
    bootstrap.Modal.getInstance(document.getElementById('projectModal')).hide();
    fetchProjects();

  } catch (error) {
    showToast('Something went wrong!', 'danger');
  }
}

// ===== OPEN DELETE MODAL =====
function openDeleteModal(id) {
  deleteId = id;
  new bootstrap.Modal(document.getElementById('deleteModal')).show();
}

// ===== CONFIRM DELETE =====
async function confirmDelete() {
  try {
    await fetch(`${API}/${deleteId}`, { method: 'DELETE' });
    bootstrap.Modal.getInstance(document.getElementById('deleteModal')).hide();
    showToast('🗑️ Project deleted!', 'danger');
    fetchProjects();
  } catch (error) {
    showToast('Failed to delete!', 'danger');
  }
}

// ===== FORM VALIDATION =====
function validateForm() {
  let isValid = true;
  const fields = ['projectName', 'bureau', 'status', 'priority', 'startDate'];

  fields.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (!field.value.trim()) {
      field.classList.add('is-invalid');
      isValid = false;
    } else {
      field.classList.remove('is-invalid');
      field.classList.add('is-valid');
    }
  });

  // Check end date is after start date
  const start = document.getElementById('startDate').value;
  const end = document.getElementById('endDate').value;
  if (start && end && end < start) {
    document.getElementById('endDate').classList.add('is-invalid');
    showToast('End date must be after start date!', 'danger');
    isValid = false;
  }

  return isValid;
}

// ===== CLEAR VALIDATION =====
function clearValidation() {
  const fields = ['projectName', 'bureau', 'status', 'priority', 'startDate', 'endDate'];
  fields.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    field.classList.remove('is-invalid', 'is-valid');
  });
}

// ===== SHOW TOAST NOTIFICATION =====
function showToast(message, type) {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');

  toast.className = `toast align-items-center text-white border-0 bg-${type}`;
  toastMessage.textContent = message;

  const bsToast = new bootstrap.Toast(toast, { delay: 3000 });
  bsToast.show();
}

// ===== HELPER: STATUS CSS CLASS =====
function getStatusClass(status) {
  const map = {
    'Planning': 'status-planning',
    'In Progress': 'status-inprogress',
    'On Hold': 'status-onhold',
    'Completed': 'status-completed',
    'Cancelled': 'status-cancelled'
  };
  return map[status] || '';
}

// ===== HELPER: PRIORITY CSS CLASS =====
function getPriorityClass(priority) {
  const map = {
    'Low': 'priority-low',
    'Medium': 'priority-medium',
    'High': 'priority-high',
    'Critical': 'priority-critical'
  };
  return map[priority] || '';
}

// Prevent any browser permission requests
if (navigator.permissions) {
  console.log('App initialized');
}