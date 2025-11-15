from flask import Flask, request, jsonify
from flask_cors import CORS
from deadlock_logic import detect_deadlock, build_rag
from resolver import resolve_by_killing, resolve_by_preemption

app = Flask(__name__)
CORS(app)

@app.route('/api/detect', methods=['POST'])
def detect():
    """
    Detect deadlock in the system.
    Expected JSON:
    {
        "resources": [3, 2, 4],  # instances of each resource
        "processes": [
            {
                "id": 0,
                "allocated": [1, 0, 2],
                "requested": [2, 1, 3]
            },
            ...
        ]
    }
    """
    try:
        data = request.json
        resources = data.get('resources', [])
        processes = data.get('processes', [])
        
        if not resources or not processes:
            return jsonify({
                'deadlock': False,
                'deadlocked_processes': [],
                'message': 'No resources or processes provided'
            })
        
        # Calculate available resources
        total_resources = resources.copy()
        for process in processes:
            allocated = process.get('allocated', [])
            for i in range(len(total_resources)):
                total_resources[i] -= allocated[i]
        
        # Detect deadlock
        is_deadlock, deadlocked_pids = detect_deadlock(processes, total_resources, resources)
        
        return jsonify({
            'deadlock': is_deadlock,
            'deadlocked_processes': deadlocked_pids,
            'available_resources': total_resources
        })
    
    except Exception as e:
        return jsonify({
            'error': str(e),
            'deadlock': False,
            'deadlocked_processes': []
        }), 500


@app.route('/api/resolve', methods=['POST'])
def resolve():
    """
    Resolve deadlock using specified method.
    Expected JSON:
    {
        "method": "kill" | "preempt",
        "resources": [3, 2, 4],
        "processes": [...],
        "deadlocked_processes": [0, 2]
    }
    """
    try:
        data = request.json
        method = data.get('method', 'kill')
        resources = data.get('resources', [])
        processes = data.get('processes', [])
        deadlocked_pids = data.get('deadlocked_processes', [])
        
        if method == 'kill':
            result = resolve_by_killing(processes, deadlocked_pids, resources)
        elif method == 'preempt':
            result = resolve_by_preemption(processes, deadlocked_pids, resources)
        else:
            return jsonify({'error': 'Invalid resolution method'}), 400
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({
            'error': str(e),
            'success': False
        }), 500


@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'running'})


if __name__ == '__main__':
    print("=" * 50)
    print("Deadlock Visualizer Backend Starting...")
    print("Server running on http://localhost:5000")
    print("=" * 50)
    app.run(debug=True, port=5000)