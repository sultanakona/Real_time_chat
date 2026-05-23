console.log("Sanity check from room.js.");

const roomName = JSON.parse(
    document.getElementById('roomName').textContent
);

let chatLog = document.querySelector("#chatLog");
let chatMessageInput = document.querySelector("#chatMessageInput");
let chatMessageSend = document.querySelector("#chatMessageSend");
let onlineUsersSelector = document.querySelector("#onlineUsersSelector");


// Add online user
function onlineUsersSelectorAdd(value) {

    if (document.querySelector(
        "option[value='" + value + "']"
    )) return;

    let newOption = document.createElement("option");

    newOption.value = value;
    newOption.innerHTML = value;

    onlineUsersSelector.appendChild(newOption);
}


// Remove online user
function onlineUsersSelectorRemove(value) {

    let oldOption = document.querySelector(
        "option[value='" + value + "']"
    );

    if (oldOption !== null) {
        oldOption.remove();
    }
}


// Focus input on page load
chatMessageInput.focus();


// Press Enter → Send
chatMessageSend.onclick = function() {

    console.log("Button clicked");

    if (chatMessageInput.value.length === 0){
        return;
    }

    console.log("Socket state:", chatSocket.readyState);

    if (chatSocket.readyState === WebSocket.OPEN){

        console.log("Sending message");

        chatSocket.send(
            JSON.stringify({
                "message": chatMessageInput.value
            })
        );

        chatMessageInput.value="";
    }

};

let chatSocket = null;


function connect() {

    const wsProtocol =
        window.location.protocol === "https:"
        ? "wss://"
        : "ws://";


    chatSocket = new WebSocket(
        wsProtocol +
        window.location.host +
        "/ws/chat/" +
        roomName +
        "/"
    );


    chatSocket.onopen = function(e) {

        console.log(
            "Successfully connected to WebSocket."
        );

    };


    chatSocket.onclose = function(e) {

        console.log(
            "WebSocket closed. Reconnecting in 2s..."
        );

        setTimeout(function() {

            console.log("Reconnecting...");
            connect();

        }, 2000);

    };


    chatSocket.onerror = function(err) {

        console.log(
            "WebSocket error: ",
            err
        );

        chatSocket.close();

    };


    chatSocket.onmessage = function(e) {

        const data = JSON.parse(e.data);

        console.log(data);

        switch(data.type) {

            // Public chat
            case "chat_message":

                chatLog.value +=
                    data.user +
                    ": " +
                    data.message +
                    "\n";

                break;


            // User list
            case "user_list":

                for (
                    let i = 0;
                    i < data.users.length;
                    i++
                ) {

                    onlineUsersSelectorAdd(
                        data.users[i]
                    );

                }

                break;


            // User joined
            case "user_join":

                chatLog.value +=
                    data.user +
                    " joined the room.\n";

                onlineUsersSelectorAdd(
                    data.user
                );

                break;


            // User left
            case "user_leave":

                chatLog.value +=
                    data.user +
                    " left the room.\n";

                onlineUsersSelectorRemove(
                    data.user
                );

                break;


            // Private message receive
            case "private_message":

                chatLog.value +=
                    "PM from " +
                    data.user +
                    ": " +
                    data.message +
                    "\n";

                break;


            // Private message sent
            case "private_message_delivered":

                chatLog.value +=
                    "PM to " +
                    data.target +
                    ": " +
                    data.message +
                    "\n";

                break;


            default:

                console.error(
                    "Unknown message type:",
                    data.type
                );

        }

        // Auto scroll
        chatLog.scrollTop =
            chatLog.scrollHeight;

    };

}

connect();


// Send message button
chatMessageSend.onclick = function() {

    if (
        chatMessageInput.value.length === 0
    ) return;


    if (
        chatSocket.readyState === WebSocket.OPEN
    ) {

        chatSocket.send(
            JSON.stringify({
                "message":
                chatMessageInput.value
            })
        );

    }

    chatMessageInput.value = "";
};


// Private message shortcut
onlineUsersSelector.onchange = function() {

    chatMessageInput.value =
        "/pm " +
        onlineUsersSelector.value +
        " ";

    onlineUsersSelector.selectedIndex = 0;

    chatMessageInput.focus();

};