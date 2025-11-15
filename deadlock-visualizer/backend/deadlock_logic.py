def detect_deadlock(processes, available, total_resources):
    """
    Detect deadlock using Banker's algorithm and cycle detection.
    
    Args:
        processes: List of process dicts with 'id', 'allocated', 'requested'
        available: List of available resource instances
        total_resources: Total instances of each resource type
    
    Returns:
        (is_deadlock: bool, deadlocked_process_ids: list)
    """
    if not processes:
        return False, []
    
    n_processes = len(processes)
    n_resources = len(available)
    
    # Build allocation and request matrices
    allocation = []
    request = []
    
    for p in processes:
        allocation.append(p.get('allocated', [0] * n_resources))
        req = p.get('requested', [0] * n_resources)
        alloc = p.get('allocated', [0] * n_resources)
        # Remaining request = total requested - allocated
        remaining = [req[i] - alloc[i] for i in range(n_resources)]
        request.append(remaining)
    
    # Banker's algorithm - try to find safe sequence
    work = available.copy()
    finish = [False] * n_processes
    safe_sequence = []
    
    # Try to find processes that can complete
    changed = True
    while changed:
        changed = False
        for i in range(n_processes):
            if not finish[i]:
                # Check if process can be satisfied
                can_proceed = all(request[i][j] <= work[j] for j in range(n_resources))
                
                if can_proceed:
                    # Process can complete, release its resources
                    for j in range(n_resources):
                        work[j] += allocation[i][j]
                    finish[i] = True
                    safe_sequence.append(processes[i]['id'])
                    changed = True
    
    # If any process couldn't finish, we have a deadlock
    deadlocked_pids = []
    for i in range(n_processes):
        if not finish[i]:
            deadlocked_pids.append(processes[i]['id'])
    
    is_deadlock = len(deadlocked_pids) > 0
    
    return is_deadlock, deadlocked_pids


def build_rag(processes, n_resources):
    """
    Build Resource Allocation Graph for cycle detection.
    
    Returns:
        edges: List of (from_node, to_node, count) tuples
    """
    edges = []
    
    for p in processes:
        pid = p['id']
        allocated = p.get('allocated', [])
        requested = p.get('requested', [])
        
        # Resource to Process edges (allocation)
        for rid, count in enumerate(allocated):
            if count > 0:
                edges.append(('R' + str(rid), 'P' + str(pid), count))
        
        # Process to Resource edges (request)
        for rid, total_req in enumerate(requested):
            alloc = allocated[rid] if rid < len(allocated) else 0
            remaining = total_req - alloc
            if remaining > 0:
                edges.append(('P' + str(pid), 'R' + str(rid), remaining))
    
    return edges


def has_cycle_dfs(graph, node, visited, rec_stack):
    """
    DFS-based cycle detection in directed graph.
    
    Args:
        graph: dict mapping node -> list of adjacent nodes
        node: current node
        visited: set of visited nodes
        rec_stack: set of nodes in current recursion stack
    
    Returns:
        True if cycle exists
    """
    visited.add(node)
    rec_stack.add(node)
    
    if node in graph:
        for neighbor in graph[node]:
            if neighbor not in visited:
                if has_cycle_dfs(graph, neighbor, visited, rec_stack):
                    return True
            elif neighbor in rec_stack:
                return True
    
    rec_stack.remove(node)
    return False