
// Wait until the HTML document has loaded.
document.addEventListener("DOMContentLoaded", () => {

    // Get the HTML elements using their IDs.
    const statusText = document.getElementById("status-text");

    const demoButton = document.getElementById("demo-button");

    const message = document.getElementById("message");


    // Display JavaScript loading status.
    statusText.textContent =
        "JavaScript loaded successfully.";


    // Add click event listener to the button.
    demoButton.addEventListener("click", () => {

        // Update the message when the button is clicked.
        message.textContent =
            "Success! Your JavaScript interaction is working.";

    });

});
