document.addEventListener('DOMContentLoaded', () => {
  const loginButton = document.querySelector('.login-btn');
  const getStartedButton = document.querySelector('.primary-btn');
  const learnMoreButton = document.querySelector('.secondary-btn');
  const startNowButton = document.querySelector('#contact .primary-btn');
  const authModal = document.getElementById('authModal');
  const modalCard = authModal.querySelector('.modal-card');
  const closeModal = document.getElementById('closeModal');
  const tabButtons = document.querySelectorAll('.tab-button');
  const modalPanels = document.querySelectorAll('.modal-panel');
  const taskForm = document.getElementById('taskForm');
  const taskInput = document.getElementById('taskInput');
  const taskList = document.getElementById('taskList');
  const clearCompletedButton = document.getElementById('clearCompleted');
  const STORAGE_KEY = 'studyhubTasks';
  const defaultTasks = [
    { text: 'Math Homework', completed: false },
    { text: 'English Essay', completed: false },
    { text: 'Science Revision', completed: false }
  ];
  const focusableSelector = 'button:not([disabled]), input:not([disabled]), [href], select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let lastFocusedElement = null;

  const getFocusableElements = () => Array.from(authModal.querySelectorAll(focusableSelector));

  const openModal = () => {
    lastFocusedElement = document.activeElement;
    authModal.classList.remove('hidden');
    authModal.setAttribute('aria-hidden', 'false');
    modalCard.focus();
    document.addEventListener('keydown', handleKeyDown);
    setTimeout(() => {
      const firstInput = authModal.querySelector('.modal-panel.active input');
      if (firstInput) firstInput.focus();
    }, 0);
  };

  const closeModalHandler = () => {
    authModal.classList.add('hidden');
    authModal.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', handleKeyDown);
    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      closeModalHandler();
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const focusableElements = getFocusableElements();
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (!firstElement || !lastElement) {
      return;
    }

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  };

  const loadTasks = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return [...defaultTasks];
      }
      const tasks = JSON.parse(saved);
      if (!Array.isArray(tasks) || !tasks.length) {
        return [...defaultTasks];
      }
      return tasks.map((task) => {
        if (typeof task === 'string') {
          return { text: task, completed: false };
        }
        return {
          text: typeof task.text === 'string' ? task.text : '',
          completed: Boolean(task.completed)
        };
      });
    } catch {
      return [...defaultTasks];
    }
  };

  const saveTasks = (tasks) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  };

  const renderTasks = (tasks) => {
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
      const item = document.createElement('li');
      item.className = 'dashboard-item';
      if (task.completed) {
        item.classList.add('completed');
      }
      item.innerHTML = `
        <label class="task-checkbox">
          <input type="checkbox" data-index="${index}" ${task.completed ? 'checked' : ''}>
          <span>${task.text}</span>
        </label>
        <button type="button" class="task-remove" data-index="${index}" aria-label="Remove ${task.text}">×</button>
      `;
      taskList.appendChild(item);
    });
  };

  const refreshTasks = () => {
    renderTasks(loadTasks());
  };

  clearCompletedButton.addEventListener('click', () => {
    const tasks = loadTasks().filter((task) => !task.completed);
    saveTasks(tasks);
    renderTasks(tasks);
  });

  taskForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = taskInput.value.trim();
    if (!value) {
      return;
    }

    const tasks = [value, ...loadTasks()];
    saveTasks(tasks);
    renderTasks(tasks);
    taskInput.value = '';
    taskInput.focus();
  });

  taskList.addEventListener('click', (event) => {
    const button = event.target.closest('.task-remove');
    if (!button) {
      return;
    }

    const index = Number(button.dataset.index);
    const tasks = loadTasks();
    tasks.splice(index, 1);
    saveTasks(tasks);
    renderTasks(tasks);
  });

  taskList.addEventListener('change', (event) => {
    if (!event.target.matches('.task-checkbox input')) {
      return;
    }

    const index = Number(event.target.dataset.index);
    const tasks = loadTasks();
    if (tasks[index]) {
      tasks[index].completed = event.target.checked;
      saveTasks(tasks);
      renderTasks(tasks);
    }
  });

  const sortTasks = (tasks) => {
    return [...tasks].sort((a, b) => Number(a.completed) - Number(b.completed));
  };

  const renderTasks = (tasks) => {
    taskList.innerHTML = '';
    sortTasks(tasks).forEach((task, index) => {
      const item = document.createElement('li');
      item.className = 'dashboard-item';
      if (task.completed) {
        item.classList.add('completed');
      }
      item.innerHTML = `
        <label class="task-checkbox">
          <input type="checkbox" data-index="${index}" ${task.completed ? 'checked' : ''}>
          <span>${task.text}</span>
        </label>
        <button type="button" class="task-remove" data-index="${index}" aria-label="Remove ${task.text}">×</button>
      `;
      taskList.appendChild(item);
    });
  };

  loginButton.addEventListener('click', openModal);
  closeModal.addEventListener('click', closeModalHandler);

  authModal.addEventListener('click', (event) => {
    if (event.target === authModal) {
      closeModalHandler();
    }
  });

  tabButtons.forEach((button) => {
    button.addEventListener('click', () => {
      tabButtons.forEach((tab) => tab.classList.remove('active'));
      modalPanels.forEach((panel) => panel.classList.remove('active'));

      button.classList.add('active');
      const targetPanel = document.getElementById(button.dataset.target);
      targetPanel.classList.add('active');

      setTimeout(() => {
        const firstInput = targetPanel.querySelector('input');
        if (firstInput) firstInput.focus();
      }, 0);
    });
  });

  getStartedButton.addEventListener('click', () => {
    document.querySelector('#dashboard').scrollIntoView({ behavior: 'smooth' });
  });

  learnMoreButton.addEventListener('click', () => {
    document.querySelector('#about').scrollIntoView({ behavior: 'smooth' });
  });

  startNowButton.addEventListener('click', () => {
    document.querySelector('#dashboard').scrollIntoView({ behavior: 'smooth' });
  });

  refreshTasks();
});
