// Resource Allocation Graph Visualization

const canvas = document.getElementById('ragCanvas');
const ctx = canvas.getContext('2d');

const COLORS = {
    process: '#4CAF50',
    processDeadlock: '#f44336',
    resource: '#2196F3',
    allocation: '#FF9800',
    request: '#9C27B0',
    text: '#000'
};

function updateGraph() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (state.resources.length === 0) {
        ctx.font = '20px Arial';
        ctx.fillStyle = '#999';
        ctx.textAlign = 'center';
        ctx.fillText('Initialize resources to see graph', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    // Calculate positions
    const processPositions = calculateProcessPositions();
    const resourcePositions = calculateResourcePositions();
    
    // Draw edges first (so they appear behind nodes)
    drawAllocationEdges(processPositions, resourcePositions);
    drawRequestEdges(processPositions, resourcePositions);
    
    // Draw nodes
    drawProcessNodes(processPositions);
    drawResourceNodes(resourcePositions);
}

function calculateProcessPositions() {
    const positions = [];
    const numProcesses = state.processes.length;
    
    if (numProcesses === 0) return positions;
    
    const centerX = canvas.width * 0.25;
    const centerY = canvas.height / 2;
    const radius = Math.min(200, canvas.height * 0.35);
    
    state.processes.forEach((process, i) => {
        const angle = (i / numProcesses) * 2 * Math.PI - Math.PI / 2;
        positions.push({
            id: process.id,
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        });
    });
    
    return positions;
}

function calculateResourcePositions() {
    const positions = [];
    const numResources = state.resources.length;
    
    const centerX = canvas.width * 0.75;
    const centerY = canvas.height / 2;
    const radius = Math.min(200, canvas.height * 0.35);
    
    state.resources.forEach((resource, i) => {
        const angle = (i / numResources) * 2 * Math.PI - Math.PI / 2;
        positions.push({
            id: resource.id,
            instances: resource.instances,
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        });
    });
    
    return positions;
}

function drawProcessNodes(positions) {
    positions.forEach(pos => {
        const process = state.processes.find(p => p.id === pos.id);
        const isDeadlocked = state.deadlockedProcesses.includes(pos.id);
        
        // Draw rectangle
        ctx.fillStyle = isDeadlocked ? COLORS.processDeadlock : COLORS.process;
        ctx.fillRect(pos.x - 30, pos.y - 20, 60, 40);
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(pos.x - 30, pos.y - 20, 60, 40);
        
        // Draw label
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`P${pos.id}`, pos.x, pos.y);
    });
}

function drawResourceNodes(positions) {
    positions.forEach(pos => {
        // Draw circle
        ctx.fillStyle = COLORS.resource;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 30, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw label
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`R${pos.id}`, pos.x, pos.y - 5);
        ctx.font = '12px Arial';
        ctx.fillText(`(${pos.instances})`, pos.x, pos.y + 10);
    });
}

function drawAllocationEdges(processPos, resourcePos) {
    state.processes.forEach(process => {
        const pPos = processPos.find(p => p.id === process.id);
        if (!pPos) return;
        
        process.allocated.forEach((count, rIndex) => {
            if (count > 0) {
                const rPos = resourcePos.find(r => r.id === rIndex);
                if (rPos) {
                    drawArrow(rPos.x, rPos.y, pPos.x, pPos.y, count, COLORS.allocation, 30, 30);
                }
            }
        });
    });
}

function drawRequestEdges(processPos, resourcePos) {
    state.processes.forEach(process => {
        const pPos = processPos.find(p => p.id === process.id);
        if (!pPos) return;
        
        const remaining = getRemainingRequest(process);
        remaining.forEach((count, rIndex) => {
            if (count > 0) {
                const rPos = resourcePos.find(r => r.id === rIndex);
                if (rPos) {
                    drawArrow(pPos.x, pPos.y, rPos.x, rPos.y, count, COLORS.request, 30, 30);
                }
            }
        });
    });
}

function drawArrow(x1, y1, x2, y2, count, color, offset1, offset2) {
    // Calculate direction
    const dx = x2 - x1;
    const dy = y2 - y1;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return;
    
    // Normalize
    const ndx = dx / distance;
    const ndy = dy / distance;
    
    // Apply offsets
    const startX = x1 + ndx * offset1;
    const startY = y1 + ndy * offset1;
    const endX = x2 - ndx * offset2;
    const endY = y2 - ndy * offset2;
    
    // Draw line
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    
    // Draw arrowhead
    const headlen = 10;
    const angle = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(
        endX - headlen * Math.cos(angle - Math.PI / 6),
        endY - headlen * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(endX, endY);
    ctx.lineTo(
        endX - headlen * Math.cos(angle + Math.PI / 6),
        endY - headlen * Math.sin(angle + Math.PI / 6)
    );
    ctx.stroke();
    
    // Draw count label
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    
    ctx.fillStyle = '#fff';
    ctx.fillRect(midX - 10, midY - 10, 20, 20);
    
    ctx.fillStyle = color;
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(count, midX, midY);
}