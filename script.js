// Global variables
let currentPatient = null;
let patients = [];
let medications = [];
let medicationAlarms = [];
let currentDate = new Date().toISOString().split('T')[0];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadPatients();
    updateCurrentDate();
    startMedicationAlarmChecker();
});

// Initialize application
function initializeApp() {
    // Load data from localStorage
    loadFromStorage();
    
    // Setup current date
    document.getElementById('currentDate').textContent = formatDate(new Date());
    
    // Show default tab
    showTab('overview');
}

// Setup event listeners
function setupEventListeners() {
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            showTab(e.target.dataset.tab);
        });
    });
    
    // Patient management
    document.getElementById('addPatientBtn').addEventListener('click', () => openPatientModal());
    document.getElementById('editPatientBtn').addEventListener('click', () => editCurrentPatient());
    document.getElementById('deletePatientBtn').addEventListener('click', () => deleteCurrentPatient());
    document.getElementById('patientSelect').addEventListener('change', handlePatientChange);
    document.getElementById('patientForm').addEventListener('submit', savePatient);
    
    // Modal close
    document.querySelector('.close').addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === document.getElementById('patientModal')) {
            closeModal();
        }
    });
    
    // Daily tasks
    document.getElementById('addTaskBtn').addEventListener('click', addTask);
    document.getElementById('newTask').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    
    // Meals
    document.getElementById('addMealBtn').addEventListener('click', addMeal);
    
    // Bowel movements
    document.getElementById('addBowelBtn').addEventListener('click', addBowelMovement);
    
    // Sleep
    document.getElementById('addSleepBtn').addEventListener('click', addSleepEntry);
    
    // Medication
    document.getElementById('addMedBtn').addEventListener('click', addMedication);
    
    // Activities
    document.getElementById('saveActivitiesBtn').addEventListener('click', saveActivities);
    document.querySelectorAll('.assistance-level').forEach(select => {
        select.addEventListener('change', updateActivitySummary);
    });
    
    // Appointments
    document.getElementById('addAppointmentBtn').addEventListener('click', addAppointment);
    
    // Notes
    document.getElementById('saveNotesBtn').addEventListener('click', saveNotes);
    
    // Review
    document.getElementById('generateReportBtn').addEventListener('click', generateReport);
    document.getElementById('shareReportBtn').addEventListener('click', shareReport);
    
    // Medication notifications
    document.getElementById('takenBtn').addEventListener('click', markMedicationTaken);
    document.getElementById('dismissBtn').addEventListener('click', dismissMedicationNotification);
    
    // Auto-save caregiver info and observations
    document.getElementById('caregiverName').addEventListener('change', saveCaregiverInfo);
    document.getElementById('generalObservations').addEventListener('change', saveCaregiverInfo);
}

// Tab navigation
function showTab(tabId) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabId).classList.add('active');
    
    // Add active class to button
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    
    // Load tab-specific data
    loadTabData(tabId);
}

// Load tab-specific data
function loadTabData(tabId) {
    switch(tabId) {
        case 'overview':
            loadOverviewData();
            break;
        case 'medication':
            loadMedicationData();
            break;
        case 'activities':
            loadActivitiesData();
            break;
        case 'health':
            loadHealthData();
            break;
        case 'appointments':
            loadAppointmentsData();
            break;
        case 'notes':
            loadNotesData();
            break;
        case 'review':
            loadReviewData();
            break;
    }
}

// Patient Management
function openPatientModal(patient = null) {
    const modal = document.getElementById('patientModal');
    const title = document.getElementById('patientModalTitle');
    const form = document.getElementById('patientForm');
    
    form.reset();
    
    if (patient) {
        title.textContent = 'Edit Patient';
        document.getElementById('patientName').value = patient.name;
        document.getElementById('patientAge').value = patient.age;
        document.getElementById('patientGender').value = patient.gender;
        document.getElementById('emergencyContact').value = patient.emergencyContact;
        document.getElementById('medicalHistory').value = patient.medicalHistory;
        form.dataset.patientId = patient.id;
    } else {
        title.textContent = 'Add Patient';
        delete form.dataset.patientId;
    }
    
    modal.style.display = 'block';
}

function closeModal() {
    document.getElementById('patientModal').style.display = 'none';
}

function savePatient(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    
    const patient = {
        id: form.dataset.patientId || Date.now().toString(),
        name: formData.get('patientName') || document.getElementById('patientName').value,
        age: formData.get('patientAge') || document.getElementById('patientAge').value,
        gender: formData.get('patientGender') || document.getElementById('patientGender').value,
        emergencyContact: formData.get('emergencyContact') || document.getElementById('emergencyContact').value,
        medicalHistory: formData.get('medicalHistory') || document.getElementById('medicalHistory').value,
        createdAt: form.dataset.patientId ? patients.find(p => p.id === form.dataset.patientId).createdAt : new Date().toISOString()
    };
    
    // Handle photo upload
    const photoFile = document.getElementById('patientPhoto').files[0];
    if (photoFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            patient.photo = e.target.result;
            savePatientData(patient);
        };
        reader.readAsDataURL(photoFile);
    } else {
        savePatientData(patient);
    }
}

function savePatientData(patient) {
    const existingIndex = patients.findIndex(p => p.id === patient.id);
    
    if (existingIndex >= 0) {
        patients[existingIndex] = patient;
    } else {
        patients.push(patient);
    }
    
    saveToStorage();
    loadPatients();
    closeModal();
    
    // Select the patient if it's new
    if (existingIndex < 0) {
        document.getElementById('patientSelect').value = patient.id;
        handlePatientChange();
    }
}

function loadPatients() {
    const select = document.getElementById('patientSelect');
    select.innerHTML = '<option value="">Select Patient</option>';
    
    patients.forEach(patient => {
        const option = document.createElement('option');
        option.value = patient.id;
        option.textContent = patient.name;
        select.appendChild(option);
    });
}

function handlePatientChange() {
    const patientId = document.getElementById('patientSelect').value;
    currentPatient = patients.find(p => p.id === patientId);
    
    if (currentPatient) {
        document.getElementById('patientSelect').style.background = '#e8f5e8';
        loadAllPatientData();
    } else {
        document.getElementById('patientSelect').style.background = '';
    }
}

function editCurrentPatient() {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    openPatientModal(currentPatient);
}

function deleteCurrentPatient() {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    if (confirm(`Are you sure you want to delete ${currentPatient.name}? This will remove all associated data.`)) {
        patients = patients.filter(p => p.id !== currentPatient.id);
        saveToStorage();
        loadPatients();
        currentPatient = null;
        document.getElementById('patientSelect').value = '';
        clearAllData();
    }
}

// Daily Tasks
function addTask() {
    const taskInput = document.getElementById('newTask');
    const taskText = taskInput.value.trim();
    
    if (!taskText) return;
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    const task = {
        id: Date.now().toString(),
        text: taskText,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    saveTaskData(task);
    taskInput.value = '';
    loadTasks();
}

function saveTaskData(task) {
    const key = `tasks_${currentPatient.id}_${currentDate}`;
    let tasks = JSON.parse(localStorage.getItem(key) || '[]');
    tasks.push(task);
    localStorage.setItem(key, JSON.stringify(tasks));
}

function loadTasks() {
    if (!currentPatient) return;
    
    const key = `tasks_${currentPatient.id}_${currentDate}`;
    const tasks = JSON.parse(localStorage.getItem(key) || '[]');
    const taskList = document.getElementById('taskList');
    
    taskList.innerHTML = '';
    
    tasks.forEach(task => {
        const taskItem = document.createElement('div');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskItem.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask('${task.id}')">
            <span class="task-text">${task.text}</span>
            <button class="delete-task" onclick="deleteTask('${task.id}')">Delete</button>
        `;
        taskList.appendChild(taskItem);
    });
}

function toggleTask(taskId) {
    const key = `tasks_${currentPatient.id}_${currentDate}`;
    let tasks = JSON.parse(localStorage.getItem(key) || '[]');
    
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        localStorage.setItem(key, JSON.stringify(tasks));
        loadTasks();
    }
}

function deleteTask(taskId) {
    const key = `tasks_${currentPatient.id}_${currentDate}`;
    let tasks = JSON.parse(localStorage.getItem(key) || '[]');
    
    tasks = tasks.filter(t => t.id !== taskId);
    localStorage.setItem(key, JSON.stringify(tasks));
    loadTasks();
}

// Meals
function addMeal() {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    const meal = {
        id: Date.now().toString(),
        type: document.getElementById('mealType').value,
        time: document.getElementById('mealTime').value,
        description: document.getElementById('mealDescription').value,
        notes: document.getElementById('mealNotes').value,
        createdAt: new Date().toISOString()
    };
    
    if (!meal.type || !meal.time || !meal.description) {
        alert('Please fill in all required fields.');
        return;
    }
    
    saveMealData(meal);
    clearMealForm();
    loadMeals();
}

function saveMealData(meal) {
    const key = `meals_${currentPatient.id}_${currentDate}`;
    let meals = JSON.parse(localStorage.getItem(key) || '[]');
    meals.push(meal);
    localStorage.setItem(key, JSON.stringify(meals));
}

function loadMeals() {
    if (!currentPatient) return;
    
    const key = `meals_${currentPatient.id}_${currentDate}`;
    const meals = JSON.parse(localStorage.getItem(key) || '[]');
    const mealsList = document.getElementById('mealsList');
    
    mealsList.innerHTML = '';
    
    meals.forEach(meal => {
        const mealItem = document.createElement('div');
        mealItem.className = 'entry-item';
        mealItem.innerHTML = `
            <div class="entry-time">${meal.time} - ${meal.type}</div>
            <div class="entry-content">${meal.description}</div>
            ${meal.notes ? `<div class="entry-notes">${meal.notes}</div>` : ''}
            <button class="delete-entry" onclick="deleteMeal('${meal.id}')">×</button>
        `;
        mealsList.appendChild(mealItem);
    });
}

function deleteMeal(mealId) {
    const key = `meals_${currentPatient.id}_${currentDate}`;
    let meals = JSON.parse(localStorage.getItem(key) || '[]');
    
    meals = meals.filter(m => m.id !== mealId);
    localStorage.setItem(key, JSON.stringify(meals));
    loadMeals();
}

function clearMealForm() {
    document.getElementById('mealTime').value = '';
    document.getElementById('mealDescription').value = '';
    document.getElementById('mealNotes').value = '';
}

// Bowel Movements
function addBowelMovement() {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    const bowelMovement = {
        id: Date.now().toString(),
        bristolScale: document.getElementById('bristolScale').value,
        time: document.getElementById('bowelTime').value,
        color: document.getElementById('bowelColor').value,
        consistency: document.getElementById('bowelConsistency').value,
        notes: document.getElementById('bowelNotes').value,
        createdAt: new Date().toISOString()
    };
    
    if (!bowelMovement.bristolScale || !bowelMovement.time) {
        alert('Please fill in all required fields.');
        return;
    }
    
    saveBowelData(bowelMovement);
    clearBowelForm();
    loadBowelMovements();
}

function saveBowelData(bowelMovement) {
    const key = `bowel_${currentPatient.id}_${currentDate}`;
    let bowelMovements = JSON.parse(localStorage.getItem(key) || '[]');
    bowelMovements.push(bowelMovement);
    localStorage.setItem(key, JSON.stringify(bowelMovements));
}

function loadBowelMovements() {
    if (!currentPatient) return;
    
    const key = `bowel_${currentPatient.id}_${currentDate}`;
    const bowelMovements = JSON.parse(localStorage.getItem(key) || '[]');
    const bowelList = document.getElementById('bowelList');
    
    bowelList.innerHTML = '';
    
    bowelMovements.forEach(bowel => {
        const bowelItem = document.createElement('div');
        bowelItem.className = 'entry-item';
        bowelItem.innerHTML = `
            <div class="entry-time">${bowel.time} - Bristol Scale ${bowel.bristolScale}</div>
            <div class="entry-content">Color: ${bowel.color || 'Not specified'}, Consistency: ${bowel.consistency || 'Not specified'}</div>
            ${bowel.notes ? `<div class="entry-notes">${bowel.notes}</div>` : ''}
            <button class="delete-entry" onclick="deleteBowelMovement('${bowel.id}')">×</button>
        `;
        bowelList.appendChild(bowelItem);
    });
}

function deleteBowelMovement(bowelId) {
    const key = `bowel_${currentPatient.id}_${currentDate}`;
    let bowelMovements = JSON.parse(localStorage.getItem(key) || '[]');
    
    bowelMovements = bowelMovements.filter(b => b.id !== bowelId);
    localStorage.setItem(key, JSON.stringify(bowelMovements));
    loadBowelMovements();
}

function clearBowelForm() {
    document.getElementById('bowelTime').value = '';
    document.getElementById('bowelColor').value = '';
    document.getElementById('bowelConsistency').value = '';
    document.getElementById('bowelNotes').value = '';
}

// Sleep
function addSleepEntry() {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    const sleepEntry = {
        id: Date.now().toString(),
        startTime: document.getElementById('sleepStart').value,
        endTime: document.getElementById('sleepEnd').value,
        quality: document.getElementById('sleepQuality').value,
        notes: document.getElementById('sleepNotes').value,
        createdAt: new Date().toISOString()
    };
    
    if (!sleepEntry.startTime || !sleepEntry.endTime) {
        alert('Please fill in start and end times.');
        return;
    }
    
    saveSleepData(sleepEntry);
    clearSleepForm();
    loadSleepEntries();
}

function saveSleepData(sleepEntry) {
    const key = `sleep_${currentPatient.id}_${currentDate}`;
    let sleepEntries = JSON.parse(localStorage.getItem(key) || '[]');
    sleepEntries.push(sleepEntry);
    localStorage.setItem(key, JSON.stringify(sleepEntries));
}

function loadSleepEntries() {
    if (!currentPatient) return;
    
    const key = `sleep_${currentPatient.id}_${currentDate}`;
    const sleepEntries = JSON.parse(localStorage.getItem(key) || '[]');
    const sleepList = document.getElementById('sleepList');
    
    sleepList.innerHTML = '';
    
    sleepEntries.forEach(sleep => {
        const duration = calculateSleepDuration(sleep.startTime, sleep.endTime);
        const sleepItem = document.createElement('div');
        sleepItem.className = 'entry-item';
        sleepItem.innerHTML = `
            <div class="entry-time">${sleep.startTime} - ${sleep.endTime} (${duration})</div>
            <div class="entry-content">Quality: ${sleep.quality}</div>
            ${sleep.notes ? `<div class="entry-notes">${sleep.notes}</div>` : ''}
            <button class="delete-entry" onclick="deleteSleepEntry('${sleep.id}')">×</button>
        `;
        sleepList.appendChild(sleepItem);
    });
}

function deleteSleepEntry(sleepId) {
    const key = `sleep_${currentPatient.id}_${currentDate}`;
    let sleepEntries = JSON.parse(localStorage.getItem(key) || '[]');
    
    sleepEntries = sleepEntries.filter(s => s.id !== sleepId);
    localStorage.setItem(key, JSON.stringify(sleepEntries));
    loadSleepEntries();
}

function clearSleepForm() {
    document.getElementById('sleepStart').value = '';
    document.getElementById('sleepEnd').value = '';
    document.getElementById('sleepNotes').value = '';
}

function calculateSleepDuration(startTime, endTime) {
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    
    let diff = end - start;
    if (diff < 0) diff += 24 * 60 * 60 * 1000; // Handle overnight sleep
    
    const hours = Math.floor(diff / (60 * 60 * 1000));
    const minutes = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
    
    return `${hours}h ${minutes}m`;
}

// Medication Management
function addMedication() {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    const medication = {
        id: Date.now().toString(),
        patientId: currentPatient.id,
        name: document.getElementById('medName').value,
        dosage: document.getElementById('medDosage').value,
        time: document.getElementById('medTime').value,
        alarm: document.getElementById('medAlarm').checked,
        createdAt: new Date().toISOString()
    };
    
    if (!medication.name || !medication.dosage || !medication.time) {
        alert('Please fill in all required fields.');
        return;
    }
    
    medications.push(medication);
    
    if (medication.alarm) {
        setupMedicationAlarm(medication);
    }
    
    saveToStorage();
    clearMedicationForm();
    loadMedications();
}

function setupMedicationAlarm(medication) {
    const alarmTime = new Date();
    const [hours, minutes] = medication.time.split(':');
    alarmTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    // If time has passed today, set for tomorrow
    if (alarmTime < new Date()) {
        alarmTime.setDate(alarmTime.getDate() + 1);
    }
    
    const alarm = {
        id: medication.id,
        patientId: medication.patientId,
        medicationName: medication.name,
        dosage: medication.dosage,
        time: alarmTime.getTime(),
        active: true
    };
    
    medicationAlarms.push(alarm);
    saveToStorage();
}

function loadMedications() {
    const patientMeds = medications.filter(med => !currentPatient || med.patientId === currentPatient.id);
    const medicationsList = document.getElementById('medicationsList');
    
    medicationsList.innerHTML = '';
    
    patientMeds.forEach(med => {
        const medItem = document.createElement('div');
        medItem.className = 'medication-item';
        medItem.innerHTML = `
            <div class="medication-info">
                <div class="medication-name">${med.name}</div>
                <div class="medication-details">${med.dosage} at ${med.time} ${med.alarm ? '🔔' : ''}</div>
            </div>
            <div class="medication-actions">
                <button class="take-med-btn" onclick="takeMedication('${med.id}')">Take</button>
                <button class="edit-med-btn" onclick="editMedication('${med.id}')">Edit</button>
                <button class="delete-med-btn" onclick="deleteMedication('${med.id}')">Delete</button>
            </div>
        `;
        medicationsList.appendChild(medItem);
    });
}

function takeMedication(medicationId) {
    const medication = medications.find(med => med.id === medicationId);
    if (!medication) return;
    
    const logEntry = {
        id: Date.now().toString(),
        medicationId: medicationId,
        patientId: medication.patientId,
        medicationName: medication.name,
        dosage: medication.dosage,
        scheduledTime: medication.time,
        actualTime: new Date().toLocaleTimeString(),
        date: currentDate,
        status: 'taken',
        timestamp: new Date().toISOString()
    };
    
    saveMedicationLog(logEntry);
    loadMedicationLog();
    
    // Remove any active notifications for this medication
    dismissMedicationNotification();
}

function saveMedicationLog(logEntry) {
    const key = `medication_log_${logEntry.patientId}_${currentDate}`;
    let logs = JSON.parse(localStorage.getItem(key) || '[]');
    logs.push(logEntry);
    localStorage.setItem(key, JSON.stringify(logs));
}

function loadMedicationLog() {
    if (!currentPatient) return;
    
    const key = `medication_log_${currentPatient.id}_${currentDate}`;
    const logs = JSON.parse(localStorage.getItem(key) || '[]');
    const medicationLog = document.getElementById('medicationLog');
    
    medicationLog.innerHTML = '';
    
    logs.forEach(log => {
        const logItem = document.createElement('div');
        logItem.className = `medication-log-item ${log.status === 'taken' ? 'log-taken' : 'log-missed'}`;
        logItem.innerHTML = `
            <div>
                <strong>${log.medicationName}</strong> (${log.dosage})<br>
                Scheduled: ${log.scheduledTime} | Actual: ${log.actualTime}<br>
                Status: ${log.status}
            </div>
            <div>${log.status === 'taken' ? '✓' : '✗'}</div>
        `;
        medicationLog.appendChild(logItem);
    });
}

function deleteMedication(medicationId) {
    medications = medications.filter(med => med.id !== medicationId);
    medicationAlarms = medicationAlarms.filter(alarm => alarm.id !== medicationId);
    saveToStorage();
    loadMedications();
}

function clearMedicationForm() {
    document.getElementById('medName').value = '';
    document.getElementById('medDosage').value = '';
    document.getElementById('medTime').value = '';
    document.getElementById('medAlarm').checked = false;
}

// Medication Alarm System
function startMedicationAlarmChecker() {
    setInterval(checkMedicationAlarms, 60000); // Check every minute
}

function checkMedicationAlarms() {
    const now = new Date().getTime();
    
    medicationAlarms.forEach(alarm => {
        if (alarm.active && alarm.time <= now) {
            showMedicationNotification(alarm);
            alarm.active = false;
            
            // Set up next day's alarm
            alarm.time += 24 * 60 * 60 * 1000; // Add 24 hours
            alarm.active = true;
        }
    });
    
    saveToStorage();
}

function showMedicationNotification(alarm) {
    const notification = document.getElementById('medicationNotification');
    const medicationText = document.getElementById('medicationText');
    
    medicationText.textContent = `Time to take ${alarm.medicationName} (${alarm.dosage})`;
    notification.style.display = 'block';
    
    // Play audio alarm
    playAlarmSound();
    
    // Store current alarm for the "taken" action
    notification.dataset.currentAlarm = JSON.stringify(alarm);
}

function playAlarmSound() {
    // Create audio context and generate beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);
}

function markMedicationTaken() {
    const notification = document.getElementById('medicationNotification');
    const alarmData = JSON.parse(notification.dataset.currentAlarm);
    
    const logEntry = {
        id: Date.now().toString(),
        medicationId: alarmData.id,
        patientId: alarmData.patientId,
        medicationName: alarmData.medicationName,
        dosage: alarmData.dosage,
        scheduledTime: new Date(alarmData.time).toLocaleTimeString(),
        actualTime: new Date().toLocaleTimeString(),
        date: currentDate,
        status: 'taken',
        timestamp: new Date().toISOString()
    };
    
    saveMedicationLog(logEntry);
    dismissMedicationNotification();
    
    if (document.querySelector('.tab-content.active').id === 'medication') {
        loadMedicationLog();
    }
}

function dismissMedicationNotification() {
    document.getElementById('medicationNotification').style.display = 'none';
}

// Activities
function saveActivities() {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    const activities = {};
    
    document.querySelectorAll('.assistance-level').forEach(select => {
        const activity = select.dataset.activity;
        const level = select.value;
        if (level) {
            activities[activity] = level;
        }
    });
    
    const key = `activities_${currentPatient.id}_${currentDate}`;
    localStorage.setItem(key, JSON.stringify(activities));
    
    alert('Activities saved successfully!');
    updateActivitySummary();
}

function loadActivitiesData() {
    if (!currentPatient) return;
    
    const key = `activities_${currentPatient.id}_${currentDate}`;
    const activities = JSON.parse(localStorage.getItem(key) || '{}');
    
    document.querySelectorAll('.assistance-level').forEach(select => {
        const activity = select.dataset.activity;
        if (activities[activity]) {
            select.value = activities[activity];
        }
    });
    
    updateActivitySummary();
}

function updateActivitySummary() {
    const summary = document.getElementById('activitySummary');
    const activities = {};
    
    document.querySelectorAll('.assistance-level').forEach(select => {
        const activity = select.dataset.activity;
        const level = select.value;
        if (level) {
            activities[activity] = level;
        }
    });
    
    summary.innerHTML = '';
    
    Object.entries(activities).forEach(([activity, level]) => {
        const summaryItem = document.createElement('div');
        summaryItem.className = 'stat-item';
        summaryItem.innerHTML = `
            <span class="stat-label">${activity}</span>
            <span class="stat-value">${level}</span>
        `;
        summary.appendChild(summaryItem);
    });
}

// Health Tracking
function saveVital(vitalType) {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    const input = document.getElementById(vitalType);
    const value = input.value.trim();
    
    if (!value) {
        alert('Please enter a value.');
        return;
    }
    
    const vital = {
        id: Date.now().toString(),
        type: vitalType,
        value: value,
        time: new Date().toLocaleTimeString(),
        timestamp: new Date().toISOString()
    };
    
    saveVitalData(vital);
    input.value = '';
    displayVital(vitalType, vital);
}

function saveVitalData(vital) {
    const key = `vitals_${currentPatient.id}_${currentDate}`;
    let vitals = JSON.parse(localStorage.getItem(key) || '[]');
    vitals.push(vital);
    localStorage.setItem(key, JSON.stringify(vitals));
}

function loadHealthData() {
    if (!currentPatient) return;
    
    const key = `vitals_${currentPatient.id}_${currentDate}`;
    const vitals = JSON.parse(localStorage.getItem(key) || '[]');
    
    // Display latest vital for each type
    const vitalTypes = ['temperature', 'bloodPressure', 'heartRate', 'oxygenLevel', 'bloodSugarFasting', 'bloodSugarBreakfast', 'bloodSugarRandom'];
    
    vitalTypes.forEach(type => {
        const latestVital = vitals.filter(v => v.type === type).pop();
        if (latestVital) {
            displayVital(type, latestVital);
        }
    });
}

function displayVital(vitalType, vital) {
    const display = document.getElementById(`${vitalType}Display`);
    display.innerHTML = `
        <div class="vital-value">${vital.value}</div>
        <div class="vital-time">${vital.time}</div>
    `;
}

// Appointments
function addAppointment() {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    const appointment = {
        id: Date.now().toString(),
        patientId: currentPatient.id,
        type: document.getElementById('appointmentType').value,
        date: document.getElementById('appointmentDate').value,
        time: document.getElementById('appointmentTime').value,
        notes: document.getElementById('appointmentNotes').value,
        createdAt: new Date().toISOString()
    };
    
    if (!appointment.type || !appointment.date || !appointment.time) {
        alert('Please fill in all required fields.');
        return;
    }
    
    saveAppointmentData(appointment);
    clearAppointmentForm();
    loadAppointments();
}

function saveAppointmentData(appointment) {
    const key = `appointments_${currentPatient.id}`;
    let appointments = JSON.parse(localStorage.getItem(key) || '[]');
    appointments.push(appointment);
    localStorage.setItem(key, JSON.stringify(appointments));
}

function loadAppointments() {
    if (!currentPatient) return;
    
    const key = `appointments_${currentPatient.id}`;
    const appointments = JSON.parse(localStorage.getItem(key) || '[]');
    const appointmentsList = document.getElementById('appointmentsList');
    
    appointmentsList.innerHTML = '';
    
    // Sort appointments by date
    appointments.sort((a, b) => new Date(a.date + ' ' + a.time) - new Date(b.date + ' ' + b.time));
    
    appointments.forEach(appointment => {
        const appointmentItem = document.createElement('div');
        appointmentItem.className = 'appointment-item';
        
        const icon = getAppointmentIcon(appointment.type);
        
        appointmentItem.innerHTML = `
            <div class="appointment-icon">${icon}</div>
            <div class="appointment-info">
                <div class="appointment-title">${appointment.type}</div>
                <div class="appointment-datetime">${formatDate(new Date(appointment.date))} at ${appointment.time}</div>
                ${appointment.notes ? `<div class="appointment-notes">${appointment.notes}</div>` : ''}
            </div>
            <div class="appointment-actions">
                <button class="edit-med-btn" onclick="editAppointment('${appointment.id}')">Edit</button>
                <button class="delete-med-btn" onclick="deleteAppointment('${appointment.id}')">Delete</button>
            </div>
        `;
        appointmentsList.appendChild(appointmentItem);
    });
}

function getAppointmentIcon(type) {
    const icons = {
        'doctor': '👨‍⚕️',
        'dentist': '🦷',
        'therapy': '💆‍♀️',
        'specialist': '🔬',
        'lab': '🧪',
        'other': '📋'
    };
    return icons[type] || '📋';
}

function deleteAppointment(appointmentId) {
    const key = `appointments_${currentPatient.id}`;
    let appointments = JSON.parse(localStorage.getItem(key) || '[]');
    
    appointments = appointments.filter(app => app.id !== appointmentId);
    localStorage.setItem(key, JSON.stringify(appointments));
    loadAppointments();
}

function clearAppointmentForm() {
    document.getElementById('appointmentDate').value = '';
    document.getElementById('appointmentTime').value = '';
    document.getElementById('appointmentNotes').value = '';
}

// Notes
function saveNotes() {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    const notes = document.getElementById('dailyNotes').value.trim();
    
    if (!notes) {
        alert('Please enter some notes.');
        return;
    }
    
    const noteEntry = {
        id: Date.now().toString(),
        content: notes,
        date: currentDate,
        timestamp: new Date().toISOString()
    };
    
    saveNotesData(noteEntry);
    document.getElementById('dailyNotes').value = '';
    loadNotesHistory();
    
    alert('Notes saved successfully!');
}

function saveNotesData(noteEntry) {
    const key = `notes_${currentPatient.id}_${currentDate}`;
    localStorage.setItem(key, JSON.stringify(noteEntry));
}

function loadNotesData() {
    if (!currentPatient) return;
    
    const key = `notes_${currentPatient.id}_${currentDate}`;
    const notes = JSON.parse(localStorage.getItem(key) || 'null');
    
    if (notes) {
        document.getElementById('dailyNotes').value = notes.content;
    }
    
    loadNotesHistory();
}

function loadNotesHistory() {
    if (!currentPatient) return;
    
    const notesHistory = document.getElementById('notesHistory');
    notesHistory.innerHTML = '';
    
    // Load last 30 days of notes
    for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const key = `notes_${currentPatient.id}_${dateStr}`;
        const notes = JSON.parse(localStorage.getItem(key) || 'null');
        
        if (notes) {
            const noteItem = document.createElement('div');
            noteItem.className = 'note-item';
            noteItem.innerHTML = `
                <div class="note-date">${formatDate(new Date(dateStr))}</div>
                <div class="note-content">${notes.content}</div>
            `;
            notesHistory.appendChild(noteItem);
        }
    }
}

// Review and Statistics
function loadReviewData() {
    if (!currentPatient) return;
    
    loadMedicationStats();
    loadTaskStats();
    loadVitalStats();
    loadActivityStats();
}

function loadMedicationStats() {
    const medicationStats = document.getElementById('medicationStats');
    medicationStats.innerHTML = '';
    
    // Get last 7 days of medication logs
    let totalScheduled = 0;
    let totalTaken = 0;
    
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const key = `medication_log_${currentPatient.id}_${dateStr}`;
        const logs = JSON.parse(localStorage.getItem(key) || '[]');
        
        const patientMeds = medications.filter(med => med.patientId === currentPatient.id);
        totalScheduled += patientMeds.length;
        totalTaken += logs.filter(log => log.status === 'taken').length;
    }
    
    const compliance = totalScheduled > 0 ? Math.round((totalTaken / totalScheduled) * 100) : 0;
    
    medicationStats.innerHTML = `
        <div class="stat-item">
            <span class="stat-label">Compliance Rate (7 days)</span>
            <span class="stat-value">${compliance}%</span>
        </div>
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${compliance}%"></div>
        </div>
        <div class="stat-item">
            <span class="stat-label">Total Scheduled</span>
            <span class="stat-value">${totalScheduled}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Total Taken</span>
            <span class="stat-value">${totalTaken}</span>
        </div>
    `;
}

function loadTaskStats() {
    const taskStats = document.getElementById('taskStats');
    taskStats.innerHTML = '';
    
    // Get last 7 days of task completion
    let totalTasks = 0;
    let completedTasks = 0;
    
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const key = `tasks_${currentPatient.id}_${dateStr}`;
        const tasks = JSON.parse(localStorage.getItem(key) || '[]');
        
        totalTasks += tasks.length;
        completedTasks += tasks.filter(task => task.completed).length;
    }
    
    const completion = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    taskStats.innerHTML = `
        <div class="stat-item">
            <span class="stat-label">Completion Rate (7 days)</span>
            <span class="stat-value">${completion}%</span>
        </div>
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${completion}%"></div>
        </div>
        <div class="stat-item">
            <span class="stat-label">Total Tasks</span>
            <span class="stat-value">${totalTasks}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Completed Tasks</span>
            <span class="stat-value">${completedTasks}</span>
        </div>
    `;
}

function loadVitalStats() {
    const vitalStats = document.getElementById('vitalStats');
    vitalStats.innerHTML = '<div class="stat-item"><span class="stat-label">Vital signs tracking shows trends over time</span></div>';
    
    // Get last 7 days of vital signs
    const vitalCounts = {
        temperature: 0,
        bloodPressure: 0,
        heartRate: 0,
        oxygenLevel: 0,
        bloodSugarFasting: 0,
        bloodSugarBreakfast: 0,
        bloodSugarRandom: 0
    };
    
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const key = `vitals_${currentPatient.id}_${dateStr}`;
        const vitals = JSON.parse(localStorage.getItem(key) || '[]');
        
        vitals.forEach(vital => {
            if (vitalCounts.hasOwnProperty(vital.type)) {
                vitalCounts[vital.type]++;
            }
        });
    }
    
    Object.entries(vitalCounts).forEach(([type, count]) => {
        if (count > 0) {
            const statItem = document.createElement('div');
            statItem.className = 'stat-item';
            statItem.innerHTML = `
                <span class="stat-label">${type.replace(/([A-Z])/g, ' $1').trim()}</span>
                <span class="stat-value">${count} entries</span>
            `;
            vitalStats.appendChild(statItem);
        }
    });
}

function loadActivityStats() {
    const activityStats = document.getElementById('activityStats');
    activityStats.innerHTML = '';
    
    // Get today's activities
    const key = `activities_${currentPatient.id}_${currentDate}`;
    const activities = JSON.parse(localStorage.getItem(key) || '{}');
    
    const activityCount = Object.keys(activities).length;
    
    activityStats.innerHTML = `
        <div class="stat-item">
            <span class="stat-label">Activities Tracked Today</span>
            <span class="stat-value">${activityCount}</span>
        </div>
    `;
    
    Object.entries(activities).forEach(([activity, level]) => {
        const statItem = document.createElement('div');
        statItem.className = 'stat-item';
        statItem.innerHTML = `
            <span class="stat-label">${activity}</span>
            <span class="stat-value">${level}</span>
        `;
        activityStats.appendChild(statItem);
    });
}

// Report Generation
function generateReport() {
    if (!currentPatient) {
        alert('Please select a patient first.');
        return;
    }
    
    const report = {
        patient: currentPatient,
        date: currentDate,
        caregiver: document.getElementById('caregiverName').value,
        observations: document.getElementById('generalObservations').value,
        tasks: JSON.parse(localStorage.getItem(`tasks_${currentPatient.id}_${currentDate}`) || '[]'),
        meals: JSON.parse(localStorage.getItem(`meals_${currentPatient.id}_${currentDate}`) || '[]'),
        bowelMovements: JSON.parse(localStorage.getItem(`bowel_${currentPatient.id}_${currentDate}`) || '[]'),
        sleep: JSON.parse(localStorage.getItem(`sleep_${currentPatient.id}_${currentDate}`) || '[]'),
        medications: JSON.parse(localStorage.getItem(`medication_log_${currentPatient.id}_${currentDate}`) || '[]'),
        activities: JSON.parse(localStorage.getItem(`activities_${currentPatient.id}_${currentDate}`) || '{}'),
        vitals: JSON.parse(localStorage.getItem(`vitals_${currentPatient.id}_${currentDate}`) || '[]'),
        notes: JSON.parse(localStorage.getItem(`notes_${currentPatient.id}_${currentDate}`) || 'null')
    };
    
    const reportOutput = document.getElementById('reportOutput');
    reportOutput.innerHTML = `
        <div class="report-content">
            <h3>Daily Report - ${formatDate(new Date(currentDate))}</h3>
            <h4>Patient: ${report.patient.name}</h4>
            <h4>Caregiver: ${report.caregiver || 'Not specified'}</h4>
            
            <h5>General Observations:</h5>
            <p>${report.observations || 'None recorded'}</p>
            
            <h5>Tasks (${report.tasks.length}):</h5>
            <ul>
                ${report.tasks.map(task => `<li>${task.text} ${task.completed ? '✓' : '✗'}</li>`).join('')}
            </ul>
            
            <h5>Meals (${report.meals.length}):</h5>
            <ul>
                ${report.meals.map(meal => `<li>${meal.time} - ${meal.type}: ${meal.description}</li>`).join('')}
            </ul>
            
            <h5>Medications (${report.medications.length}):</h5>
            <ul>
                ${report.medications.map(med => `<li>${med.medicationName} (${med.dosage}) - ${med.status}</li>`).join('')}
            </ul>
            
            <h5>Activities:</h5>
            <ul>
                ${Object.entries(report.activities).map(([activity, level]) => `<li>${activity}: ${level}</li>`).join('')}
            </ul>
            
            <h5>Vital Signs (${report.vitals.length}):</h5>
            <ul>
                ${report.vitals.map(vital => `<li>${vital.type}: ${vital.value} (${vital.time})</li>`).join('')}
            </ul>
            
            <h5>Notes:</h5>
            <p>${report.notes ? report.notes.content : 'None recorded'}</p>
        </div>
    `;
}

function shareReport() {
    const reportContent = document.getElementById('reportOutput').innerHTML;
    
    if (!reportContent) {
        alert('Please generate a report first.');
        return;
    }
    
    // Use Web Share API if available
    if (navigator.share) {
        navigator.share({
            title: `Daily Report - ${currentPatient.name}`,
            text: reportContent.replace(/<[^>]*>/g, ''), // Strip HTML tags
            url: window.location.href
        });
    } else {
        // Fallback: copy to clipboard
        const textArea = document.createElement('textarea');
        textArea.value = reportContent.replace(/<[^>]*>/g, ''); // Strip HTML tags
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('Report copied to clipboard!');
    }
}

// Data Management
function saveCaregiverInfo() {
    if (!currentPatient) return;
    
    const caregiverData = {
        name: document.getElementById('caregiverName').value,
        observations: document.getElementById('generalObservations').value,
        date: currentDate
    };
    
    const key = `caregiver_${currentPatient.id}_${currentDate}`;
    localStorage.setItem(key, JSON.stringify(caregiverData));
}

function loadCaregiverInfo() {
    if (!currentPatient) return;
    
    const key = `caregiver_${currentPatient.id}_${currentDate}`;
    const caregiverData = JSON.parse(localStorage.getItem(key) || '{}');
    
    if (caregiverData.name) {
        document.getElementById('caregiverName').value = caregiverData.name;
    }
    if (caregiverData.observations) {
        document.getElementById('generalObservations').value = caregiverData.observations;
    }
}

function loadOverviewData() {
    if (!currentPatient) return;
    
    loadCaregiverInfo();
    loadTasks();
    loadMeals();
    loadBowelMovements();
    loadSleepEntries();
}

function loadAppointmentsData() {
    loadAppointments();
}

function loadAllPatientData() {
    loadOverviewData();
    loadMedicationData();
    loadActivitiesData();
    loadHealthData();
    loadAppointmentsData();
    loadNotesData();
    loadReviewData();
}

function loadMedicationData() {
    loadMedications();
    loadMedicationLog();
}

function clearAllData() {
    // Clear all forms
    document.getElementById('caregiverName').value = '';
    document.getElementById('generalObservations').value = '';
    document.getElementById('taskList').innerHTML = '';
    document.getElementById('mealsList').innerHTML = '';
    document.getElementById('bowelList').innerHTML = '';
    document.getElementById('sleepList').innerHTML = '';
    document.getElementById('medicationsList').innerHTML = '';
    document.getElementById('medicationLog').innerHTML = '';
    document.getElementById('appointmentsList').innerHTML = '';
    document.getElementById('dailyNotes').value = '';
    document.getElementById('notesHistory').innerHTML = '';
    
    // Clear vital displays
    document.querySelectorAll('.vital-display').forEach(display => {
        display.innerHTML = '';
    });
    
    // Clear stats
    document.getElementById('medicationStats').innerHTML = '';
    document.getElementById('taskStats').innerHTML = '';
    document.getElementById('vitalStats').innerHTML = '';
    document.getElementById('activityStats').innerHTML = '';
    document.getElementById('reportOutput').innerHTML = '';
}

// Storage functions
function saveToStorage() {
    localStorage.setItem('caregiverApp_patients', JSON.stringify(patients));
    localStorage.setItem('caregiverApp_medications', JSON.stringify(medications));
    localStorage.setItem('caregiverApp_medicationAlarms', JSON.stringify(medicationAlarms));
}

function loadFromStorage() {
    patients = JSON.parse(localStorage.getItem('caregiverApp_patients') || '[]');
    medications = JSON.parse(localStorage.getItem('caregiverApp_medications') || '[]');
    medicationAlarms = JSON.parse(localStorage.getItem('caregiverApp_medicationAlarms') || '[]');
}

// Utility functions
function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function updateCurrentDate() {
    const now = new Date();
    document.getElementById('currentDate').textContent = formatDate(now);
    currentDate = now.toISOString().split('T')[0];
}

// Update current date at midnight
setInterval(() => {
    const now = new Date();
    if (now.getHours() === 0 && now.getMinutes() === 0) {
        updateCurrentDate();
        if (currentPatient) {
            loadAllPatientData();
        }
    }
}, 60000); // Check every minute