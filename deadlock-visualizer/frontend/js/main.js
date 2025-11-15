// Global State
const state = {
    resources: [],
    processes: [],
    nextProcessId: 0,
    deadlockDetected: false,
    deadlockedProcesses: [],
    detectionInterval: null
};

const API_BASE = 'http://localhost:5000/api';

// Initialize resources
function initializeResources() {
    const numResources = parseInt(document.getElementById('numResources').value);
    state.resources = [];
    
    const container = document.getElementById('resourceInputs');
    container.innerHTML = '';
    
    for (let i = 0; i < numResources; i++) {
        state.resources.push({ id: i, instances: 0 });
        
        const div = document.createElement('div');
        div.className = 'resource-input';
        div.innerHTML = `
            <label>R${i} Instances:</label>
            <input type="number" id="resource${i}" min="1" max="20" value="3" 
                   onchange="updateResourceInstances(${i}, this.value)">
        `;
        container.appendChild(div);
    }
    
    // Set default values
    state.resources.forEach((r, i) => {
        r.instances = 3;
    });
    
    startDeadlockDetection();
}

function updateResourceInstances(id, value) {
    state.resources[id].instances = parseInt(value);
    updateGraph();
}

// API Communication
async function detectDeadlock() {
    if (state.processes.length === 0) {
        updateDeadlockStatus(false, []);
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/detect`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                resources: state.resources.map(r => r.instances),
                processes: state.processes.map(p => ({
                    id: p.id,
                    allocated: p.allocated,
                    requested: p.requested
                }))
            })
        });
        
        const result = await response.json();
        updateDeadlockStatus(result.deadlock, result.deadlocked_processes);
    } catch (error) {
        console.error('Error detecting deadlock:', error);
    }
}

async function resolveDeadlock() {
    const method = document.getElementById('resolveMethod').value;
    
    try {
        const response = await fetch(`${API_BASE}/resolve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                method: method,
                resources: state.resources.map(r => r.instances),
                processes: state.processes.map(p => ({
                    id: p.id,
                    allocated: p.allocated,
                    requested: p.requested
                })),
                deadlocked_processes: state.deadlockedProcesses
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            if (method === 'kill') {
                // Remove killed process
                state.processes = state.processes.filter(p => p.id !== result.killed_process);
                alert(result.message);
            } else if (method === 'preempt') {
                // Update processes with new allocations
                state.processes = result.updated_processes.map(up => {
                    const existing = state.processes.find(p => p.id === up.id);
                    return {
                        id: up.id,
                        allocated: up.allocated,
                        requested: existing ? existing.requested : up.requested
                    };
                });
                alert(result.message);
            }
            
            updateTable();
            updateGraph();
            await detectDeadlock();
        }
    } catch (error) {
        console.error('Error resolving deadlock:', error);
        alert('Failed to resolve deadlock');
    }
}

// UI Updates
function updateDeadlockStatus(isDeadlock, deadlockedPids) {
    state.deadlockDetected = isDeadlock;
    state.deadlockedProcesses = deadlockedPids;
    
    const statusText = document.getElementById('statusText');
    const statusBox = document.getElementById('deadlockStatus');
    const resolveBtn = document.getElementById('resolveBtn');
    
    if (isDeadlock) {
        statusText.textContent = `Deadlock Detected! Processes: P${deadlockedPids.join(', P')}`;
        statusText.className = 'deadlock';
        statusBox.className = 'status-box deadlock';
        resolveBtn.disabled = false;
    } else {
        statusText.textContent = 'No Deadlock';
        statusText.className = '';
        statusBox.className = 'status-box';
        resolveBtn.disabled = true;
    }
    
    updateTable();
    updateGraph();
}

// Table Management
function updateTable() {
    const tbody = document.getElementById('processTableBody');
    
    if (state.processes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-table">No processes created yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = '';
    
    state.processes.forEach(process => {
        const row = document.createElement('tr');
        if (state.deadlockedProcesses.includes(process.id)) {
            row.className = 'deadlocked';
        }
        
        const remaining = process.requested.map((req, i) => req - process.allocated[i]);
        
        row.innerHTML = `
            <td>P${process.id}</td>
            <td>[${process.allocated.join(', ')}]</td>
            <td>[${process.requested.join(', ')}]</td>
            <td>[${remaining.join(', ')}]</td>
            <td><button class="kill-btn" onclick="killProcess(${process.id})">Kill</button></td>
        `;
        
        tbody.appendChild(row);
    });
}

function killProcess(pid) {
    if (confirm(`Are you sure you want to kill Process P${pid}?`)) {
        state.processes = state.processes.filter(p => p.id !== pid);
        updateTable();
        updateGraph();
        detectDeadlock();
    }
}

// Real-time Detection
function startDeadlockDetection() {
    if (state.detectionInterval) {
        clearInterval(state.detectionInterval);
    }
    
    state.detectionInterval = setInterval(() => {
        if (state.processes.length > 0) {
            detectDeadlock();
        }
    }, 2000);
}

// Initialize on load
window.addEventListener('load', () => {
    initializeResources();
});