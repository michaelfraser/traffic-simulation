# Traffic Simulation

A browser-based traffic light and vehicle movement simulation built with TypeScript. This project models real-time traffic flow, signal state transitions, and vehicle tracking across an interactive road network.

Live Demo: [View the Interactive Simulation](https://michaelfraser.github.io/traffic-simulation/)

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Usage](#usage)
- [Browser Console Debugging](#browser-console-debugging)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Real-Time Animation Loop:** Smooth, frame-by-frame vehicle movement and traffic signal transitions powered by `requestAnimationFrame`.
- **Dynamic State Management:** Centralized `state`, `mapState`, and `mapConfig` objects to track signal timers, road layouts, and active vehicles.
- **Street & Traffic Tracking:** Tracks individual vehicle positions and routes across specific street indices (`streetIndex`).
- **Interactive Console Controls:** Exposes helper menu options `Stop Animation` and `Restart Animation` and state objects to the browser console for live inspection, testing, and debugging.

## Prerequisites

Before running this project locally, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v26 or higher recommended)
- A modern web browser (Chrome, Firefox, Edge or Safari)

## Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/michaelfraser/traffic-simulation.git
   cd traffic-simulation
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server with Vite:**
    ```bash
    npm run dev
    ```

4. **Open the application in your browser:**

    Visit the local server address:
    ```
    http://localhost:3000/
    ```

## Usage

Once the application loads in your browser, the simulation loop starts automatically. Vehicles will navigate the configured map and respond to changing traffic light signals.

## Browser Console Debugging (during development)

During development you can inspect the simulation state and control the animation loop directly from your browser's Developer Tools console (`F12` or `Cmd + Option + I`):

- **Stop the animation loop:**
  ```javascript
  stopAnimation();
  ```

- **Inspect current simulation state:**
  ```javascript
  window.state;
  ```

- **Count vehicles on a specific street (e.g. 6th Street):**
  ```javascript
  window.state.cars.filter(c => c.streetIndex === 5 && c.angle === 0).length;
  ```


## Contributing

Contributions, issues, and feature requests are welcome!


## License

This project is open-source and available under the MIT License. See the [LICENSE](LICENSE) file for more details.

---

*Last reviewed: 30/11/2026*