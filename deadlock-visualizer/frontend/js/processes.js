// Process Creation and Management

function showManualForm() {
    const form = document.getElementById('manualForm');
    const container = document.getElementById('manualInputs');
    
    container.innerHTML = '';
    
    state.resources.forEach((r, i) => {
        const div = document.createElement('div');
        div.className = 'manual-input';
        div.innerHTML = `
            <strong>R${i} (Max: ${r.instances})</strong><br>
            <label>Allocated:</label>
            <input type="number" id="alloc${i}" min="0" max="${r.instances}" value="0"><br>
            <label>Requested:</label>
            <input type="number" id="req${i}" min="0" max="${r.instances}" value="0">
        `;
        container.appendChild(div);
    });
    
    form.style.display = 'block';
}

function hideManualForm() {
    document.getElementById('manualForm').style.display = 'none';
}

function createManualProcess() {
    const allocated = [];
    const requested = [];
    
    for (let i = 0; i < state.resources.length; i++) {
        const alloc = parseInt(document.getElementById(`alloc${i}`).value);
        const req = parseInt(document.getElementById(`req${i}`).value);
        
        allocated.push(alloc);
        requested.push(req);
    }
    
    // Validation
    if (!validateAllocation(allocated)) {
        alert('Invalid allocation! Total allocated resources exceed available instances.');
        return;
    }
    
    if (!validateRequest(allocated, requested)) {
        alert('Invalid request! Requested must be >= Allocated for each resource.');
        return;
    }
    
    addProcess(allocated, requested);
    hideManualForm();
}

function createAutomaticProcess() {
    const allocated = [];
    const requested = [];
    
    // Calculate currently available resources
    const available = state.resources.map(r => r.instances);
    state.processes.forEach(p => {
        p.allocated.forEach((alloc, i) => {
            available[i] -= alloc;
        });
    });
    
    // Generate random allocation within available resources
    state.resources.forEach((r, i) => {
        const maxAlloc = Math.min(r.instances, available[i], Math.floor(r.instances * 0.6));
        const alloc = Math.floor(Math.random() * (maxAlloc + 1));
        allocated.push(alloc);
        
        // Request should be >= allocated
        const minReq = alloc;
        const maxReq = r.instances;
        const req = minReq + Math.floor(Math.random() * (maxReq - minReq + 1));
        requested.push(req);
    });
    
    addProcess(allocated, requested);
}

function addProcess(allocated, requested) {
    const process = {
        id: state.nextProcessId++,
        allocated: allocated,
        requested: requested
    };
    
    state.processes.push(process);
    updateTable();
    updateGraph();
    detectDeadlock();
}

function validateAllocation(allocated) {
    // Check if total allocation doesn't exceed available resources
    const totalAllocated = [];
    
    state.resources.forEach((r, i) => {
        totalAllocated[i] = allocated[i];
    });
    
    state.processes.forEach(p => {
        p.allocated.forEach((alloc, i) => {
            totalAllocated[i] += alloc;
        });
    });
    
    for (let i = 0; i < state.resources.length; i++) {
        if (totalAllocated[i] > state.resources[i].instances) {
            return false;
        }
    }
    
    return true;
}

function validateRequest(allocated, requested) {
    // Requested must be >= allocated for each resource
    for (let i = 0; i < allocated.length; i++) {
        if (requested[i] < allocated[i]) {
            return false;
        }
    }
    return true;
}

// Calculate available resources
function getAvailableResources() {
    const available = state.resources.map(r => r.instances);
    
    state.processes.forEach(p => {
        p.allocated.forEach((alloc, i) => {
            available[i] -= alloc;
        });
    });
    
    return available;
}

// Get remaining request for a process
function getRemainingRequest(process) {
    return process.requested.map((req, i) => req - process.allocated[i]);
}