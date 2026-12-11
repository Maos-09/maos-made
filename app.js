// Local Storage & State Management
let projects = JSON.parse(localStorage.getItem('maos_made_projects')) || [];
let activeProjectId = localStorage.getItem('maos_made_active_project') || null;
let currentFilter = 'all';

// DOM Selectors
const emptyState = document.getElementById('emptyState');
const projectWorkspace = document.getElementById('projectWorkspace');
const projectList = document.getElementById('projectList');
const projectCount = document.getElementById('projectCount');
const searchProjects = document.getElementById('searchProjects');

const viewProjectName = document.getElementById('viewProjectName');
const viewProjectStatus = document.getElementById('viewProjectStatus');
const viewProjectMeta = document.getElementById('viewProjectMeta');
const progressFill = document.getElementById('progressFill');
const viewProjectProgressText = document.getElementById('viewProjectProgressText');
const cardsGrid = document.getElementById('cardsGrid');
const noItemsState = document.getElementById('noItemsState');
const itemsCountText = document.getElementById('itemsCountText');

const projectModal = document.getElementById('projectModal');
const projectForm = document.getElementById('projectForm');
const modalProjectTitle = document.getElementById('modalProjectTitle');
const editProjectId = document.getElementById('editProjectId');

const itemModal = document.getElementById('itemModal');
const itemForm = document.getElementById('itemForm');
const photoFieldGroup = document.getElementById('photoFieldGroup');
const urlFieldGroup = document.getElementById('urlFieldGroup');

// Badges
const badgeAll = document.getElementById('badgeAll');
const badgeYouTube = document.getElementById('badgeYouTube');
const badgePinterest = document.getElementById('badgePinterest');
const badgeSafari = document.getElementById('badgeSafari');
const badgePhotos = document.getElementById('badgePhotos');

// Initialize Demo Data if empty
if (projects.length === 0) {
  projects = [
    {
      id: 'demo-floral-skirt',
      name: 'Floral Wrap Skirt',
      fabric: '2.5m Floral Linen-Cotton',
      target: 'Sunday',
      status: 'In Progress',
      progress: 35,
      pattern: 'Butterick 6554 Modified',
      items: [
        {
          id: 'item-1',
          type: 'youtube',
          title: 'How to Sew a Wrap Skirt Waistband',
          url: 'https://youtube.com/watch?v=demo-sewing',
          imgUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=400',
          notes: 'Sewing With Rachel • 14 min video'
        },
        {
          id: 'item-2',
          type: 'pinterest',
          title: 'Wrap Skirt Styling & Tie Ideas',
          url: 'https://pinterest.com/pin/demo-skirt',
          imgUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=400',
          notes: 'Saved from Pinterest boards'
        },
        {
          id: 'item-3',
          type: 'safari',
          title: 'Butterick B6554 Pattern Review & Mod Guide',
          url: 'https://sewingpatternreview.com',
          imgUrl: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&q=80&w=400',
          notes: 'sewingpatternreview.com • Fit & length adjustments'
        },
        {
          id: 'item-4',
          type: 'photos',
          title: 'Fabric Swatch - 2.5m Floral Linen',
          url: '',
          imgUrl: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=400',
          notes: 'Bought at remnant shop - light linen'
        }
      ]
    }
  ];
  saveToLocalStorage();
}

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
  renderProjects();
  if (activeProjectId) {
    selectProject(activeProjectId);
  } else if (projects.length > 0) {
    selectProject(projects[0].id);
  } else {
    showEmptyState();
  }

  // Bind Events
  document.getElementById('btnNewProject').addEventListener('click', () => openProjectModal());
  document.getElementById('btnCreateFirstProject').addEventListener('click', () => openProjectModal());
  document.getElementById('btnEditProject').addEventListener('click', () => openProjectModal(activeProjectId));
  document.getElementById('btnDeleteProject').addEventListener('click', () => deleteProject(activeProjectId));
  document.getElementById('btnAddLink').addEventListener('click', () => openAddLinkModal());
  projectForm.addEventListener('submit', handleProjectSubmit);
  itemForm.addEventListener('submit', handleItemSubmit);
  searchProjects.addEventListener('input', renderProjects);

  // Filter Event Listeners
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      const filterBtn = e.currentTarget;
      currentFilter = filterBtn.dataset.filter;
      
      document.querySelectorAll('.filter-tab').forEach(b => {
        b.classList.remove('bg-aura-accent', 'text-white');
        b.classList.add('bg-aura-card', 'border', 'border-aura-border', 'text-aura-textMuted');
      });
      filterBtn.classList.add('bg-aura-accent', 'text-white');
      filterBtn.classList.remove('bg-aura-card', 'border', 'border-aura-border', 'text-aura-textMuted');
      
      renderActiveProjectItems();
    });
  });

  // Radio button toggle logic for Item Type
  document.querySelectorAll('input[name="itemType"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'photos') {
        photoFieldGroup.classList.remove('hidden');
        urlFieldGroup.classList.add('hidden');
      } else {
        photoFieldGroup.classList.add('hidden');
        urlFieldGroup.classList.remove('hidden');
      }
    });
  });

  // Image Upload handler
  document.getElementById('itemPhotoFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(event) {
        document.getElementById('itemImgUrl').value = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  });

  lucide.createIcons();
});

// State Helpers
function saveToLocalStorage() {
  localStorage.setItem('maos_made_projects', JSON.stringify(projects));
  if (activeProjectId) {
    localStorage.setItem('maos_made_active_project', activeProjectId);
  } else {
    localStorage.removeItem('maos_made_active_project');
  }
}

// Render Projects List in Sidebar
function renderProjects() {
  const searchTerm = searchProjects.value.toLowerCase();
  const filtered = projects.filter(p => p.name.toLowerCase().includes(searchTerm));
  projectCount.textContent = projects.length;

  projectList.innerHTML = filtered.map(p => {
    const isActive = p.id === activeProjectId;
    const activeClasses = isActive 
      ? 'bg-aura-accent/15 border-aura-accent/50 text-white shadow-sm' 
      : 'hover:bg-aura-cardLight text-aura-textMuted hover:text-white border-transparent';
    
    return `
      <li onclick="selectProject('${p.id}')" class="group flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${activeClasses}">
        <div class="flex items-center gap-3 overflow-hidden">
          <div class="w-8 h-8 rounded-lg ${isActive ? 'bg-aura-accent text-white' : 'bg-aura-bg text-aura-textMuted'} flex items-center justify-center shrink-0">
            <i data-lucide="folder" class="w-4 h-4"></i>
          </div>
          <div class="overflow-hidden">
            <span class="block text-sm font-medium truncate ${isActive ? 'text-white font-semibold' : ''}">${escapeHTML(p.name)}</span>
            <span class="block text-[10px] text-aura-textMuted truncate">${p.items.length} items • ${p.progress}% done</span>
          </div>
        </div>
        <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-aura-textMuted opacity-0 group-hover:opacity-100 transition-opacity"></i>
      </li>
    `;
  }).join('');

  lucide.createIcons();
}

function selectProject(id) {
  activeProjectId = id;
  saveToLocalStorage();
  renderProjects();

  const project = projects.find(p => p.id === id);
  if (!project) {
    showEmptyState();
    return;
  }

  emptyState.classList.add('hidden');
  projectWorkspace.classList.remove('hidden');

  viewProjectName.textContent = project.name;
  viewProjectStatus.textContent = project.status;
  viewProjectMeta.textContent = `Fabric: ${project.fabric || 'None added'} • Pattern: ${project.pattern || 'None specified'} • Target: ${project.target || 'Asap'}`;
  
  progressFill.style.width = `${project.progress || 0}%`;
  viewProjectProgressText.textContent = `${project.progress || 0}%`;

  renderActiveProjectItems();
}

function showEmptyState() {
  projectWorkspace.classList.add('hidden');
  emptyState.classList.remove('hidden');
}

// Render Saved Items for Active Project
function renderActiveProjectItems() {
  const project = projects.find(p => p.id === activeProjectId);
  if (!project) return;

  // Update Category Badge Counts
  badgeAll.textContent = project.items.length;
  badgeYouTube.textContent = project.items.filter(i => i.type === 'youtube').length;
  badgePinterest.textContent = project.items.filter(i => i.type === 'pinterest').length;
  badgeSafari.textContent = project.items.filter(i => i.type === 'safari').length;
  badgePhotos.textContent = project.items.filter(i => i.type === 'photos').length;

  const filteredItems = currentFilter === 'all' 
    ? project.items 
    : project.items.filter(item => item.type === currentFilter);

  itemsCountText.textContent = `${filteredItems.length} item${filteredItems.length === 1 ? '' : 's'} saved`;

  if (filteredItems.length === 0) {
    cardsGrid.innerHTML = '';
    noItemsState.classList.remove('hidden');
    return;
  }
  noItemsState.classList.add('hidden');

  cardsGrid.innerHTML = filteredItems.map(item => {
    let typeBadge = '';
    let icon = '';
    let previewHtml = '';

    // Handle Fallback Image
    const img = item.imgUrl || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=400';

    if (item.type === 'youtube') {
      typeBadge = `<span class="absolute top-3 right-3 bg-red-600 text-white p-1.5 rounded-full flex items-center justify-center shadow"><i data-lucide="play" class="w-3.5 h-3.5 fill-white"></i></span>`;
      icon = `<i data-lucide="video" class="w-4 h-4 text-red-500"></i>`;
    } else if (item.type === 'pinterest') {
      typeBadge = `<span class="absolute top-3 right-3 bg-pink-600 text-white p-1.5 rounded-full flex items-center justify-center shadow"><i data-lucide="bookmark" class="w-3.5 h-3.5 fill-white"></i></span>`;
      icon = `<i data-lucide="bookmark" class="w-4 h-4 text-pink-500"></i>`;
    } else if (item.type === 'safari') {
      typeBadge = `<span class="absolute top-3 right-3 bg-blue-600 text-white p-1.5 rounded-full flex items-center justify-center shadow"><i data-lucide="compass" class="w-3.5 h-3.5"></i></span>`;
      icon = `<i data-lucide="compass" class="w-4 h-4 text-blue-400"></i>`;
    } else {
      typeBadge = `<span class="absolute top-3 right-3 bg-amber-600 text-white p-1.5 rounded-full flex items-center justify-center shadow"><i data-lucide="camera" class="w-3.5 h-3.5"></i></span>`;
      icon = `<i data-lucide="image" class="w-4 h-4 text-amber-500"></i>`;
    }

    return `
      <div class="group bg-aura-card border border-aura-border rounded-xl overflow-hidden hover:border-aura-accent/40 transition-all flex flex-col aura-border-glow">
        <div class="relative h-44 overflow-hidden bg-[#1a1a20] shrink-0">
          <img src="${img}" alt="${escapeHTML(item.title)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onerror="this.src='https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=400'">
          ${typeBadge}
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2 mb-1.5">
              ${icon}
              <span class="text-[10px] tracking-wider uppercase font-bold text-aura-textMuted">${item.type}</span>
            </div>
            <h4 class="text-sm font-semibold text-white line-clamp-2 mb-1">${escapeHTML(item.title)}</h4>
            ${item.notes ? `<p class="text-xs text-aura-textMuted line-clamp-2">${escapeHTML(item.notes)}</p>` : ''}
          </div>
          <div class="mt-4 pt-3 border-t border-aura-border/60 flex items-center justify-between">
            ${item.url ? `
              <a href="${item.url}" target="_blank" class="text-xs font-semibold text-aura-accent hover:text-aura-accentHover inline-flex items-center gap-1.5">
                <span>Visit Link</span>
                <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
              </a>
            ` : `
              <span class="text-xs text-aura-textMuted">Photo Swatch</span>
            `}
            <button onclick="deleteItem('${item.id}')" class="text-aura-textMuted hover:text-red-400 p-1 rounded transition-colors" title="Remove item">
              <i data-lucide="trash" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

// Project Create / Edit handlers
function openProjectModal(id = null) {
  projectForm.reset();
  if (id) {
    const p = projects.find(proj => proj.id === id);
    modalProjectTitle.textContent = 'Edit Project Details';
    editProjectId.value = p.id;
    document.getElementById('projName').value = p.name;
    document.getElementById('projFabric').value = p.fabric || '';
    document.getElementById('projTarget').value = p.target || '';
    document.getElementById('projStatus').value = p.status || 'In Progress';
    document.getElementById('projProgress').value = p.progress || 0;
    document.getElementById('projPattern').value = p.pattern || '';
  } else {
    modalProjectTitle.textContent = 'New Sewing Project';
    editProjectId.value = '';
  }
  projectModal.classList.remove('hidden');
}

function closeProjectModal() {
  projectModal.classList.add('hidden');
}

function handleProjectSubmit(e) {
  e.preventDefault();
  const id = editProjectId.value;
  const name = document.getElementById('projName').value;
  const fabric = document.getElementById('projFabric').value;
  const target = document.getElementById('projTarget').value;
  const status = document.getElementById('projStatus').value;
  const progress = parseInt(document.getElementById('projProgress').value) || 0;
  const pattern = document.getElementById('projPattern').value;

  if (id) {
    const p = projects.find(proj => proj.id === id);
    p.name = name;
    p.fabric = fabric;
    p.target = target;
    p.status = status;
    p.progress = progress;
    p.pattern = pattern;
  } else {
    const newProj = {
      id: 'proj-' + Date.now(),
      name, fabric, target, status, progress, pattern,
      items: []
    };
    projects.push(newProj);
    activeProjectId = newProj.id;
  }

  saveToLocalStorage();
  renderProjects();
  selectProject(activeProjectId);
  closeProjectModal();
}

function deleteProject(id) {
  if (confirm('Are you sure you want to delete this project and all its saved links?')) {
    projects = projects.filter(p => p.id !== id);
    activeProjectId = projects.length > 0 ? projects[0].id : null;
    saveToLocalStorage();
    renderProjects();
    if (activeProjectId) {
      selectProject(activeProjectId);
    } else {
      showEmptyState();
    }
  }
}

// Add Item handlers
function openAddLinkModal() {
  itemForm.reset();
  photoFieldGroup.classList.add('hidden');
  urlFieldGroup.classList.remove('hidden');
  itemModal.classList.remove('hidden');
}

function closeItemModal() {
  itemModal.classList.add('hidden');
}

function handleItemSubmit(e) {
  e.preventDefault();
  const type = document.querySelector('input[name="itemType"]:checked').value;
  const title = document.getElementById('itemTitle').value;
  const url = document.getElementById('itemUrl').value;
  const notes = document.getElementById('itemNotes').value;
  let imgUrl = document.getElementById('itemImgUrl').value;

  // Fallback placeholder images if none provided
  if (!imgUrl) {
    if (type === 'youtube') imgUrl = 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=400';
    else if (type === 'pinterest') imgUrl = 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=400';
    else if (type === 'safari') imgUrl = 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&q=80&w=400';
    else imgUrl = 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=400';
  }

  const newItem = {
    id: 'item-' + Date.now(),
    type, title, url, imgUrl, notes
  };

  const project = projects.find(p => p.id === activeProjectId);
  if (project) {
    project.items.push(newItem);
    saveToLocalStorage();
    renderActiveProjectItems();
    renderProjects();
  }

  closeItemModal();
}

function deleteItem(itemId) {
  const project = projects.find(p => p.id === activeProjectId);
  if (project) {
    project.items = project.items.filter(i => i.id !== itemId);
    saveToLocalStorage();
    renderActiveProjectItems();
    renderProjects();
  }
}

// Utility
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}
