
let status_observers = [];
// Appeles a chaque (re)connexion au panneau admin
let connection_observers = [];

let status_update = null;

function connect_status() {
    status_update = new EventSource('/abonnementSSE');

    status_update.onopen = function() {
        for (let observer of connection_observers) {
            observer();
        }
    };

    status_update.onmessage = function(event) {
        const message = event.data;
        for (let observer of status_observers) {
            observer(message);
        }
        console.log("Message from server:", message);
    };

    status_update.onerror = function(error) {
        console.error("SSE error:", error);
        // Le navigateur se reconnecte tout seul, sauf si la connexion est definitivement fermee
        if (status_update.readyState === EventSource.CLOSED) {
            setTimeout(connect_status, 1000);
        }
    };
}

connect_status();

// Fermer la connexion SSE lorsque la page est déchargée
window.addEventListener('beforeunload', function() {
    status_update.close();
});
