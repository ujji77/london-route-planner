# London Route Planner 🇬🇧 🚕

A smart, mobile-first route planning application designed specifically for navigating London. This app helps users plan journeys with multiple stops while being aware of the Congestion Charge zone.

![London Route Planner Demo](https://raw.githubusercontent.com/placeholder/demo.png)

## ✨ Features

-   **🗺️ Interactive Map**: Full-screen interactive map powered by Leaflet and OpenStreetMap.
-   **📍 Multi-stop Routing**: Plan complex journeys with a start point, multiple intermediate stops, and a destination.
-   **💷 Congestion Zone Awareness**: Visual overlay of the London Congestion Charge zone.
    -   Alerts you if your route passes through the zone during charging hours.
    -   Option to toggle zone avoidance.
-   **📝 Turn-by-Turn Directions**: Detailed, easy-to-follow instructions for your entire journey.
-   **🔍 Smart Search**: Address and point-of-interest search using OpenStreetMap's Nominatim service.
-   **📱 Mobile-First Design**: A sleek "Bottom Drawer" interface that mimics native mobile map applications for a premium feel.
-   **🎨 Polished UI**: Minimalistic design with smooth animations, glassmorphism effects, and Phosphor icons.

## 🛠️ Tech Stack

-   **Framework**: [React](https://reactjs.org/) (Vite)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **Map Library**: [Leaflet](https://leafletjs.com/) & [React-Leaflet](https://react-leaflet.js.org/)
-   **Routing**: [Leaflet Routing Machine](https://www.liedman.net/leaflet-routing-machine/) (OSRM)
-   **Icons**: [Phosphor Icons](https://phosphoricons.com/)
-   **Geocoding**: Nominatim API

## 🚀 Getting Started

### Prerequisites

-   Node.js (v16 or higher)
-   npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/london-route-planner.git
    cd london-route-planner
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Start the development server**
    ```bash
    npm run dev
    ```

4.  Open your browser and navigate to `http://localhost:5173` (or the port shown in your terminal).

## 📖 Usage

1.  **Enter Locations**: Type your start location in the "Start location" box.
2.  **Add Stops**: Click the "+ Add Stop" button to add intermediate waypoints (e.g., "Big Ben").
3.  **Set Destination**: Enter your final destination.
4.  **View Route**: The app will calculate the best route. You can see the distance and estimated time.
5.  **Check Directions**: Click "View Turn-by-Turn" to see detailed instructions.
6.  **Congestion Zone**: Toggle "Avoid Zone" to see how it affects your route, or change the departure time to check if the charge applies.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
