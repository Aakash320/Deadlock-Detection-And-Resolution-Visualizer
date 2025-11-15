# Deadlock Detection & Resolution Visualizer

A real-time visualization tool for understanding deadlock detection and resolution in operating systems.

## Features

- **Resource Configuration**: Define multiple resource types with custom instance counts
- **Process Creation**: Create processes manually or automatically with random allocations
- **Real-time Deadlock Detection**: Automatic detection using Banker's algorithm
- **Resolution Methods**:
  - Kill Process: Terminates a deadlocked process
  - Resource Preemption: Reallocates resources from one process to another
- **Live Process Table**: Shows allocation, requests, and remaining resources
- **Resource Allocation Graph**: Visual representation with process/resource nodes and directed edges

## Requirements

- Python 3.7+
- Modern web browser (Chrome, Firefox, Edge, Safari)

## Quick Start

### Windows:
```batch
run.bat
```

### Linux/Mac:
```bash
chmod +x run.sh
./run.sh
```

### Manual Setup:

1. **Install dependencies:**
```bash
pip install -r requirements.txt
```

2. **Start backend server:**
```bash
cd backend
python app.py
```

3. **Open frontend:**
   - Open `frontend/index.html` in your web browser

## Usage

1. **Configure Resources**: Set the number of resource types and instances
2. **Create Processes**: Use manual input or automatic generation
3. **Monitor Status**: Watch for real-time deadlock detection
4. **Resolve Deadlocks**: Choose a resolution method and click Resolve

## Project Structure
```
deadlock-visualizer/
├── backend/
│   ├── app.py              # Flask API server
│   ├── deadlock_logic.py   # Detection algorithms
│   └── resolver.py         # Resolution strategies
├── frontend/
│   ├── index.html          # Main UI
│   ├── style.css           # Styling
│   └── js/
│       ├── main.js         # Core logic & API
│       ├── processes.js    # Process management
│       └── graph.js        # Graph visualization
├── requirements.txt
├── run.sh                  # Linux/Mac launcher
├── run.bat                 # Windows launcher
└── README.md
```

## API Endpoints

- `POST /api/detect` - Detect deadlock
- `POST /api/resolve` - Resolve deadlock
- `GET /api/health` - Health check

## Technologies

- **Backend**: Python, Flask
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Visualization**: Canvas API

## License

MIT License - Feel free to use for educational purposes!