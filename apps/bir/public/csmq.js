// Shared Worker (websocket_worker.js)
self.addEventListener("connect", (event) => {
  const port = event.ports[0];
  port.addEventListener("message", (message) => {
    console.log("Message from client:", message.data);
    if (message.data.type === "connect") {
      // Establish the WebSocket connection
      socket = new WebSocket(message.data.url);

      socket.addEventListener("open", () => {
        console.log("WebSocket connected");
        // Send initial messages or subscribe to data streams
        port.postMessage({ type: "connected" });
      });

      socket.addEventListener("message", (event) => {
        port.postMessage({ type: "data", data: event.data });
      });

      socket.addEventListener("close", () => {
        console.log("WebSocket closed");
        port.postMessage({ type: "disconnected" });
        socket = null; // Reset socket
      });

      socket.addEventListener("error", (error) => {
        console.error("WebSocket error:", error);
        port.postMessage({ type: "error", error: error.message });
        socket.close(); // Close on error
      });
    } else if (message.data.type === "send") {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(message.data.data);
      }
    }
  });
  port.start();
});
