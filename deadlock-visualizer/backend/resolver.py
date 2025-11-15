def resolve_by_killing(processes, deadlocked_pids, total_resources):
    """
    Resolve deadlock by killing one process from the deadlock cycle.
    Choose the process with the most allocated resources (or first in list).
    
    Args:
        processes: List of all processes
        deadlocked_pids: List of process IDs in deadlock
        total_resources: Total resource instances
    
    Returns:
        dict with 'success', 'killed_process', 'message', 'updated_processes'
    """
    if not deadlocked_pids:
        return {
            'success': False,
            'message': 'No deadlocked processes to kill'
        }
    
    # Find the deadlocked process with most allocated resources
    victim_pid = None
    max_allocated = -1
    
    for p in processes:
        if p['id'] in deadlocked_pids:
            total_alloc = sum(p.get('allocated', []))
            if total_alloc > max_allocated:
                max_allocated = total_alloc
                victim_pid = p['id']
    
    # If still none, just pick first
    if victim_pid is None:
        victim_pid = deadlocked_pids[0]
    
    # Remove the victim process
    updated_processes = [p for p in processes if p['id'] != victim_pid]
    
    return {
        'success': True,
        'killed_process': victim_pid,
        'message': f'Process P{victim_pid} killed to resolve deadlock',
        'updated_processes': updated_processes
    }


def resolve_by_preemption(processes, deadlocked_pids, total_resources):
    """
    Resolve deadlock by preempting resources.
    Find process with least remaining request, satisfy it by preempting from others.
    
    Args:
        processes: List of all processes
        deadlocked_pids: List of process IDs in deadlock
        total_resources: Total resource instances
    
    Returns:
        dict with 'success', 'preempted_from', 'given_to', 'message', 'updated_processes'
    """
    if not deadlocked_pids:
        return {
            'success': False,
            'message': 'No deadlocked processes to preempt from'
        }
    
    # Find deadlocked process with minimum remaining request
    min_remaining = float('inf')
    target_pid = None
    target_needs = []
    
    for p in processes:
        if p['id'] in deadlocked_pids:
            allocated = p.get('allocated', [])
            requested = p.get('requested', [])
            remaining = [requested[i] - allocated[i] for i in range(len(requested))]
            total_remaining = sum(remaining)
            
            if total_remaining < min_remaining:
                min_remaining = total_remaining
                target_pid = p['id']
                target_needs = remaining
    
    if target_pid is None:
        return {
            'success': False,
            'message': 'Could not find suitable process for preemption'
        }
    
    # Try to preempt resources from other processes
    preempted_from = []
    updated_processes = []
    
    for p in processes:
        if p['id'] == target_pid:
            # Give this process what it needs
            new_allocated = [p['allocated'][i] + target_needs[i] for i in range(len(target_needs))]
            updated_processes.append({
                'id': p['id'],
                'allocated': new_allocated,
                'requested': p['requested']
            })
        else:
            # Try to preempt from this process
            current_alloc = p.get('allocated', [])
            new_alloc = current_alloc.copy()
            preempted = False
            
            for i in range(len(target_needs)):
                if target_needs[i] > 0 and current_alloc[i] > 0:
                    # Preempt up to what's needed
                    preempt_amount = min(target_needs[i], current_alloc[i])
                    new_alloc[i] -= preempt_amount
                    target_needs[i] -= preempt_amount
                    preempted = True
            
            if preempted:
                preempted_from.append(p['id'])
            
            updated_processes.append({
                'id': p['id'],
                'allocated': new_alloc,
                'requested': p['requested']
            })
    
    return {
        'success': True,
        'preempted_from': preempted_from,
        'given_to': target_pid,
        'message': f'Resources preempted from P{preempted_from} to P{target_pid}',
        'updated_processes': updated_processes
    }